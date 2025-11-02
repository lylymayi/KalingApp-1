import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Alert,
  TextInput,
} from "react-native";
import * as Contacts from "expo-contacts";
import firestore from "@react-native-firebase/firestore";
import { useUser } from "@clerk/clerk-expo";

interface Contact {
  id: string;
  name: string;
  phone: string;
  isEmergency?: boolean;
}

export default function ContactsScreen() {
  const { user } = useUser(); // ✅ use Clerk user
  const userId = user?.id;

  const [contacts, setContacts] = useState<Contact[]>([]);
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [emergencyContact, setEmergencyContact] = useState<Contact | null>(
    null
  );

  useEffect(() => {
    if (!userId) return;
    const unsubscribe = firestore()
      .collection("users")
      .doc(userId)
      .collection("contacts")
      .onSnapshot((snapshot) => {
        const data = snapshot.docs.map(
          (doc) => ({ id: doc.id, ...doc.data() } as Contact)
        );
        setContacts(data);
      });
    return () => unsubscribe();
  }, [userId]);

  useEffect(() => {
    if (!userId) return;
    const unsubscribe = firestore()
      .collection("users")
      .doc(userId)
      .onSnapshot((doc) => {
        const data = doc.data();
        if (data?.emergencyContact) {
          setEmergencyContact({
            id: "emergency",
            name: data.emergencyContact.name,
            phone: data.emergencyContact.number,
            isEmergency: true,
          });
        } else {
          setEmergencyContact(null);
        }
      });
    return () => unsubscribe();
  }, [userId]);

  const addManualContact = async () => {
    if (!newName || !newPhone) {
      Alert.alert("Missing Info", "Please enter both name and phone number.");
      return;
    }
    if (!userId) return;

    await firestore()
      .collection("users")
      .doc(userId)
      .collection("contacts")
      .add({ name: newName, phone: newPhone });

    setNewName("");
    setNewPhone("");
  };

  const importFromPhone = async () => {
    const { status } = await Contacts.requestPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission Denied", "Cannot access contacts.");
      return;
    }
    const { data } = await Contacts.getContactsAsync({
      fields: [Contacts.Fields.PhoneNumbers],
    });
    if (data.length > 0 && userId) {
      const imported = data
        .filter((c) => c.phoneNumbers?.length)
        .map((c) => ({
          name: c.name,
          phone: c.phoneNumbers?.[0]?.number || "",
        }));
      for (const c of imported) {
        await firestore()
          .collection("users")
          .doc(userId)
          .collection("contacts")
          .add(c);
      }
    }
  };

  const setEmergency = async (contact: Contact) => {
    if (!userId) return;
    await firestore()
      .collection("users")
      .doc(userId)
      .update({
        emergencyContact: { name: contact.name, number: contact.phone },
      });
    Alert.alert(
      "Emergency Contact Set",
      "This person is now your emergency contact."
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>👥 My Contacts</Text>

      {emergencyContact && (
        <View style={[styles.contactItem, styles.emergencyItem]}>
          <Text style={styles.contactName}>{emergencyContact.name}</Text>
          <Text style={styles.contactPhone}>{emergencyContact.phone}</Text>
          <Text style={styles.emergencyLabel}>🚨 Emergency Contact</Text>
        </View>
      )}

      <View style={styles.section}>
        <Text style={styles.subtitle}>Add a Contact</Text>
        <TextInput
          style={styles.input}
          placeholder="Name"
          value={newName}
          onChangeText={setNewName}
        />
        <TextInput
          style={styles.input}
          placeholder="Phone Number"
          keyboardType="phone-pad"
          value={newPhone}
          onChangeText={setNewPhone}
        />
        <TouchableOpacity style={styles.addButton} onPress={addManualContact}>
          <Text style={styles.addText}>Add Contact</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.importButton} onPress={importFromPhone}>
          <Text style={styles.importText}>📲 Import from Phone</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={contacts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.contactItem}>
            <Text style={styles.contactName}>{item.name}</Text>
            <Text style={styles.contactPhone}>{item.phone}</Text>
            <TouchableOpacity onPress={() => setEmergency(item)}>
              <Text style={styles.emergencyButton}>Set as Emergency</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#E3F2FD", padding: 16 },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#0D47A1",
    textAlign: "center",
    marginBottom: 10,
  },
  section: {
    backgroundColor: "#BBDEFB",
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 10,
    color: "#1565C0",
  },
  input: {
    backgroundColor: "white",
    borderRadius: 8,
    padding: 12,
    marginVertical: 5,
    borderWidth: 1,
    borderColor: "#90CAF9",
  },
  addButton: {
    backgroundColor: "#1976D2",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginVertical: 6,
  },
  addText: { color: "white", fontWeight: "bold" },
  importButton: {
    borderColor: "#1976D2",
    borderWidth: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  importText: { color: "#1976D2", fontWeight: "bold" },
  contactItem: {
    backgroundColor: "#FFFFFF",
    padding: 12,
    borderRadius: 8,
    marginVertical: 5,
    borderWidth: 1,
    borderColor: "#BBDEFB",
  },
  contactName: { fontSize: 16, fontWeight: "bold" },
  contactPhone: { fontSize: 14, color: "#555" },
  emergencyItem: { borderColor: "#D32F2F", backgroundColor: "#FFEBEE" },
  emergencyButton: { color: "#D32F2F", marginTop: 5, fontWeight: "bold" },
  emergencyLabel: { color: "#B71C1C", fontWeight: "bold", marginTop: 5 },
});
