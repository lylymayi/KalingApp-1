import React from "react";
import { View, Text, Image, TouchableOpacity, StyleSheet } from "react-native";
import { useRouter } from "expo-router";

export default function GetStartedScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Image
        source={require("../assets/images/logo.png")}
        style={styles.logo}
      />
      <Text style={styles.title}>
        Simplifying healthcare & connection for a better life
      </Text>
      <TouchableOpacity
        style={styles.button}
        onPress={() => router.push("/login")}
      >
        <Text style={styles.buttonText}>Get Started</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  logo: { width: 140, height: 140, marginBottom: 32 },
  title: {
    fontSize: 20,
    fontWeight: "500",
    textAlign: "center",
    color: "#222",
    marginBottom: 50,
  },
  button: {
    backgroundColor: "#007AFF",
    paddingVertical: 18,
    paddingHorizontal: 50,
    borderRadius: 12,
    marginTop: 20,
    elevation: 2,
  },
  buttonText: { color: "#fff", fontSize: 18, fontWeight: "bold" },
});
