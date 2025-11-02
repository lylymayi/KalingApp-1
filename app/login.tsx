import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useSignIn, useSignUp } from "@clerk/clerk-expo";
import { useRouter } from "expo-router";

export default function EmailPasswordAuth() {
  const router = useRouter();
  const {
    signIn,
    isLoaded: signInLoaded,
    setActive: setActiveSignIn,
  } = useSignIn();
  const {
    signUp,
    isLoaded: signUpLoaded,
    setActive: setActiveSignUp,
  } = useSignUp();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [pendingVerification, setPendingVerification] = useState(false);
  const [flow, setFlow] = useState<"signIn" | "signUp" | null>(null);

  // 🔹 Step 1 — handle Sign Up (create + send verification)
  const handleSignUp = async () => {
    if (!signUpLoaded) return;
    setLoading(true);
    try {
      await signUp.create({
        emailAddress: email,
        password,
      });
      await signUp.prepareEmailAddressVerification({ strategy: "email_code" });
      setPendingVerification(true);
      setFlow("signUp");
      Alert.alert("Verification Sent", "Check your email for the code.");
    } catch (err: any) {
      console.log("SignUp error:", err);
      Alert.alert("Error", err.errors?.[0]?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Step 2 — handle Verify Code (complete sign up)
  const handleVerifyCode = async () => {
    if (!signUpLoaded) return;
    setLoading(true);
    try {
      const completeSignUp = await signUp.attemptEmailAddressVerification({
        code,
      });

      if (completeSignUp.status === "complete") {
        await setActiveSignUp({ session: completeSignUp.createdSessionId });
        Alert.alert("Success", "Account created!");
        router.replace("/name"); // ✅ change to your route
      } else {
        Alert.alert("Error", "Verification failed. Try again.");
      }
    } catch (err: any) {
      Alert.alert("Error", err.errors?.[0]?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Step 3 — handle Sign In (email + password)
  const handleSignIn = async () => {
    if (!signInLoaded) return;
    setLoading(true);
    try {
      const result = await signIn.create({
        identifier: email,
        password,
      });

      if (result.status === "complete") {
        await setActiveSignIn({ session: result.createdSessionId });
        Alert.alert("Welcome back!");
        router.replace("/home"); // ✅ change to your route
      } else {
        Alert.alert("Error", "Sign-in incomplete. Try again.");
      }
    } catch (err: any) {
      console.log("SignIn error:", err);
      if (err.errors?.[0]?.code === "form_identifier_not_found") {
        Alert.alert("No account", "No user found. Please sign up first.");
      } else if (err.errors?.[0]?.code === "form_password_incorrect") {
        Alert.alert("Incorrect Password", "Please try again.");
      } else {
        Alert.alert("Error", err.errors?.[0]?.message || err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Welcome to KalingApp!</Text>
      <Text style={styles.info}>
        Your journey for better health starts here
      </Text>

      {!pendingVerification ? (
        <>
          <TextInput
            style={styles.input}
            placeholder="Email"
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />
          <TextInput
            style={styles.input}
            placeholder="Password"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />

          <TouchableOpacity
            style={[styles.button, loading && { opacity: 0.7 }]}
            onPress={handleSignIn}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Sign In</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.buttonOutline, loading && { opacity: 0.7 }]}
            onPress={handleSignUp}
            disabled={loading}
          >
            <Text style={styles.buttonOutlineText}>Sign Up</Text>
          </TouchableOpacity>
        </>
      ) : (
        <>
          <Text style={styles.info}>
            Enter the 6-digit code sent to your email.
          </Text>
          <TextInput
            style={styles.input}
            placeholder="Verification Code"
            keyboardType="number-pad"
            value={code}
            onChangeText={setCode}
            maxLength={6}
          />

          <TouchableOpacity
            style={[styles.button, loading && { opacity: 0.7 }]}
            onPress={handleVerifyCode}
            disabled={loading || code.length < 6}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Verify Code</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              setPendingVerification(false);
              setCode("");
              setFlow(null);
            }}
          >
            <Text style={styles.resendText}>← Back to Sign In</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
    backgroundColor: "#fff",
  },
  header: {
    fontSize: 26,
    textAlign: "center",
    fontWeight: "bold",
    color: "#222",
    marginBottom: 24,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    marginBottom: 16,
    backgroundColor: "#f8f8f8",
  },
  button: {
    backgroundColor: "#1976D2",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 10,
  },
  buttonText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  buttonOutline: {
    borderWidth: 1.5,
    borderColor: "#1976D2",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  buttonOutlineText: { color: "#1976D2", fontWeight: "bold", fontSize: 16 },
  info: { textAlign: "center", marginBottom: 10, color: "#444" },
  resendText: {
    textAlign: "center",
    color: "#1976D2",
    marginTop: 12,
    fontWeight: "500",
  },
});
