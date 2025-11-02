import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Alert,
  StyleSheet,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import DateTimePicker from "@react-native-community/datetimepicker";
import firestore from "@react-native-firebase/firestore";
import auth from "@react-native-firebase/auth";

export default function MedicineScreen() {
  const user = auth().currentUser;
  const [medicineName, setMedicineName] = useState("");
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [reminders, setReminders] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    const unsub = firestore()
      .collection("users")
      .doc(user.uid)
      .collection("reminders")
      .orderBy("time", "asc")
      .onSnapshot((snap) => {
        const data = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
        setReminders(data);
      });
    return unsub;
  }, [user]);

  useEffect(() => () => setShowPicker(false), []);

  const addReminder = async () => {
    if (!medicineName.trim()) {
      Alert.alert("Enter medicine name");
      return;
    }
    try {
      await firestore()
        .collection("users")
        .doc(user?.uid)
        .collection("reminders")
        .add({
          name: medicineName.trim(),
          time: selectedDate,
          createdAt: firestore.FieldValue.serverTimestamp(),
        });
      setMedicineName("");
      Alert.alert("Reminder added!");
    } catch (e) {
      if (e instanceof Error) {
        Alert.alert("Error", e.message);
      } else {
        Alert.alert("Error", "Something went wrong.");
      }
    }
  };

  const renderItem = ({ item }: any) => (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{item.name}</Text>
      <Text style={styles.cardTime}>
        {new Date(item.time?.seconds * 1000).toLocaleString()}
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#F4F6F8" }}>
      <ScrollView
        contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>💊 My Medicine Reminders</Text>

        <View style={styles.inputCard}>
          <TextInput
            value={medicineName}
            onChangeText={setMedicineName}
            placeholder="Enter medicine name"
            style={styles.input}
          />

          <TouchableOpacity
            onPress={() => setShowPicker(true)}
            style={styles.dateBtn}
          >
            <Text style={styles.dateText}>{selectedDate.toLocaleString()}</Text>
          </TouchableOpacity>

          {showPicker && (
            <DateTimePicker
              value={selectedDate}
              mode="datetime"
              onChange={(_, date) => {
                setShowPicker(false);
                if (date) setSelectedDate(date);
              }}
            />
          )}

          <TouchableOpacity onPress={addReminder} style={styles.addBtn}>
            <Text style={styles.addText}>➕ Add Reminder</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Upcoming Reminders</Text>

        {reminders.length === 0 ? (
          <Text style={styles.emptyText}>No reminders yet</Text>
        ) : (
          <FlatList
            data={reminders}
            renderItem={renderItem}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#1565C0",
    marginBottom: 20,
    textAlign: "center",
  },
  inputCard: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 3,
  },
  input: {
    borderWidth: 1,
    borderColor: "#90CAF9",
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    fontSize: 16,
  },
  dateBtn: {
    borderWidth: 1,
    borderColor: "#1976D2",
    borderRadius: 12,
    padding: 12,
    backgroundColor: "#E3F2FD",
    marginBottom: 10,
  },
  dateText: {
    textAlign: "center",
    color: "#0D47A1",
    fontWeight: "600",
  },
  addBtn: {
    backgroundColor: "#1976D2",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  addText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1565C0",
    marginBottom: 10,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 3,
    elevation: 1,
  },
  cardTitle: { fontSize: 18, fontWeight: "600", color: "#333" },
  cardTime: { fontSize: 14, color: "#777", marginTop: 4 },
  emptyText: {
    textAlign: "center",
    fontSize: 16,
    color: "#888",
    marginTop: 20,
  },
});
