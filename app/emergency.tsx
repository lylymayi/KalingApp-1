import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  StyleSheet,
} from "react-native";
import { useUser } from "@clerk/clerk-expo";
import firestore from "@react-native-firebase/firestore";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";

export default function EmergencyContactScreen() {
  const [contactName, setContactName] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const { user } = useUser();
  const router = useRouter();

  const handleSave = async () => {
    if (!contactName.trim() || !contactNumber.trim()) {
      Alert.alert("Please fill in both fields.");
      return;
    }

    try {
      if (!user) {
        Alert.alert("No authenticated user found.");
        return;
      }

      const userId = user.id;

      await firestore()
        .collection("users")
        .doc(userId)
        .set(
          {
            emergencyContact: {
              name: contactName.trim(),
              number: contactNumber.trim(),
            },
            updatedAt: new Date().toISOString(),
          },
          { merge: true }
        );

      // ✅ Clear saved permission flag before going to PermissionsScreen
      await AsyncStorage.removeItem("permissionsGranted");

      Alert.alert("Success", "Emergency contact saved!");
      router.replace("/permissions");
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to save contact.");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Add Emergency Contact</Text>

      <TextInput
        style={styles.input}
        placeholder="Contact Name"
        value={contactName}
        onChangeText={setContactName}
      />

      <TextInput
        style={styles.input}
        placeholder="Contact Number"
        keyboardType="phone-pad"
        value={contactNumber}
        onChangeText={setContactNumber}
      />

      <TouchableOpacity style={styles.button} onPress={handleSave}>
        <Text style={styles.buttonText}>Save & Continue</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    padding: 20,
    justifyContent: "center",
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#1E293B",
    marginBottom: 20,
    textAlign: "center",
  },
  input: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    marginVertical: 8,
    borderWidth: 1,
    borderColor: "#CBD5E1",
  },
  button: {
    backgroundColor: "#2563EB",
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 20,
  },
  buttonText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "600",
    fontSize: 16,
  },
});
