import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Image,
  Alert,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
} from "react-native";
import firestore from "@react-native-firebase/firestore";
import { useUser } from "@clerk/clerk-expo";
import { useRouter } from "expo-router";

export default function NameScreen() {
  const router = useRouter();
  const { user } = useUser();
  const [firstName, setFirstName] = useState("");

  const handleContinue = async () => {
    if (firstName.trim() === "") {
      Alert.alert("Please enter your name.");
      return;
    }

    try {
      if (!user) {
        Alert.alert("No authenticated user found.");
        return;
      }

      // Get the Clerk user ID
      const userId = user.id;

      // Store the name in Firestore under Clerk's userId
      await firestore()
        .collection("users")
        .doc(userId)
        .set(
          {
            name: firstName.trim(),
            email: user.primaryEmailAddress?.emailAddress || "",
            updatedAt: new Date().toISOString(),
          },
          { merge: true }
        );

      router.replace("/emergency");
    } catch (err: any) {
      Alert.alert("Error", err.message || "Failed to save name");
    }
  };

  const handleMaybeLater = () => {
    router.replace("/emergency");
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.logo}>💙</Text>
      <Text style={styles.title}>What should we call you?</Text>
      <Text style={styles.subtitle}>
        This helps us personalize your experience.
      </Text>
      <TextInput
        placeholder="Your Name"
        value={firstName}
        onChangeText={setFirstName}
        style={styles.input}
        autoFocus
        returnKeyType="done"
      />
      <TouchableOpacity style={styles.button} onPress={handleContinue}>
        <Text style={styles.buttonText}>Continue</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.maybeBtn} onPress={handleMaybeLater}>
        <Text style={styles.maybeText}>Maybe Later</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    justifyContent: "center",
    padding: 24,
    alignItems: "center",
  },
  logo: {
    fontSize: 48,
    marginBottom: 14,
    marginTop: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 8,
    color: "#222",
  },
  subtitle: {
    fontSize: 15,
    textAlign: "center",
    color: "#888",
    marginBottom: 18,
  },
  input: {
    width: "100%",
    borderWidth: 1.5,
    borderColor: "#1976D2",
    backgroundColor: "#f8faff",
    padding: 16,
    borderRadius: 10,
    marginBottom: 20,
    fontSize: 18,
  },
  button: {
    backgroundColor: "#1976D2",
    paddingVertical: 16,
    paddingHorizontal: 60,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 10,
    elevation: 2,
  },
  buttonText: { color: "#fff", fontWeight: "bold", fontSize: 17 },
  maybeBtn: {
    padding: 8,
    alignItems: "center",
  },
  maybeText: {
    color: "#1976D2",
    fontWeight: "bold",
    fontSize: 15,
    textDecorationLine: "underline",
  },
});
