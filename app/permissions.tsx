import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Location from "expo-location";
import * as Notifications from "expo-notifications";

export default function PermissionsScreen() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const verifyPermissions = async () => {
      try {
        const saved = await AsyncStorage.getItem("permissionsGranted");

        if (saved === "true") {
          const loc = await Location.getForegroundPermissionsAsync();
          const notif = await Notifications.getPermissionsAsync();

          if (loc.status === "granted" && notif.status === "granted") {
            router.replace("/(tabs)/home");
            return;
          }
        }
      } catch (error) {
        console.error("Permission check failed:", error);
      } finally {
        setChecking(false);
      }
    };

    verifyPermissions();
  }, []);

  const requestPermissions = async () => {
    try {
      const { status: locationStatus } =
        await Location.requestForegroundPermissionsAsync();
      if (locationStatus !== "granted") {
        Alert.alert("Permission required", "Location access is needed.");
        return;
      }

      const { status: notifStatus } =
        await Notifications.requestPermissionsAsync();
      if (notifStatus !== "granted") {
        Alert.alert("Permission required", "Notifications access is needed.");
        return;
      }

      await AsyncStorage.setItem("permissionsGranted", "true");
      Alert.alert("All permissions granted!");
      router.replace("/(tabs)/home");
    } catch (error: any) {
      Alert.alert("Error", error.message || "Permission request failed.");
    }
  };

  if (checking) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563EB" />
        <Text style={styles.loadingText}>Checking permissions...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Permissions Required</Text>
      <Text style={styles.subtitle}>
        Please grant access to your location and notifications so the app can
        work properly during emergencies.
      </Text>

      <TouchableOpacity style={styles.button} onPress={requestPermissions}>
        <Text style={styles.buttonText}>Grant Permissions</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    padding: 24,
    justifyContent: "center",
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#1E293B",
    marginBottom: 10,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 15,
    color: "#475569",
    marginBottom: 25,
    textAlign: "center",
  },
  button: {
    backgroundColor: "#2563EB",
    paddingVertical: 14,
    borderRadius: 12,
  },
  buttonText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "600",
    fontSize: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: "#64748B",
  },
});
