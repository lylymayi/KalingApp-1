import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  Alert,
  TouchableOpacity,
  Pressable,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import firestore from "@react-native-firebase/firestore";
import * as Location from "expo-location";
import * as SMS from "expo-sms";
import { useUser } from "@clerk/clerk-expo";

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useUser();
  const name = user?.firstName || "User";
  const userId = user?.id;

  const [nextMedicine, setNextMedicine] = useState<string | null>(null);
  const [nextAppointment, setNextAppointment] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) return;
    const unsubMed = firestore()
      .collection("users")
      .doc(userId)
      .collection("medicine_reminders")
      .orderBy("dateTime", "asc")
      .limit(1)
      .onSnapshot((snap) => {
        if (!snap.empty) {
          const rec = snap.docs[0].data();
          setNextMedicine(
            `${rec.medicineName} at ${new Date(
              rec.dateTime.toDate()
            ).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
          );
        } else setNextMedicine(null);
      });
    return unsubMed;
  }, [userId]);

  useEffect(() => {
    if (!userId) return;
    const unsubApp = firestore()
      .collection("users")
      .doc(userId)
      .collection("appointments")
      .orderBy("dateTime", "asc")
      .limit(1)
      .onSnapshot((snap) => {
        if (!snap.empty) {
          const rec = snap.docs[0].data();
          setNextAppointment(
            `${rec.title} at ${new Date(
              rec.dateTime.toDate()
            ).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
          );
        } else setNextAppointment(null);
      });
    return unsubApp;
  }, [userId]);

  const handleSOS = async () => {
    Alert.alert(
      "🚨 SOS Pressed",
      "This will send your location to your emergency contact (simulation)."
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.greeting}>Hello, {name}!</Text>

      {/* Reminder Section */}
      <View style={styles.reminderCard}>
        <Text style={styles.sectionTitle}>Today's Reminders</Text>
        <Text style={styles.label}>💊 Medicine:</Text>
        <Text style={styles.value}>{nextMedicine || "No reminders"}</Text>
        <Text style={styles.label}>📅 Appointment:</Text>
        <Text style={styles.value}>{nextAppointment || "No appointments"}</Text>
      </View>

      {/* SOS Button */}
      <View style={styles.sosContainer}>
        <Pressable
          onLongPress={handleSOS}
          delayLongPress={2000}
          style={styles.sosButton}
        >
          <Text style={styles.sosText}>HELP{"\n"}SOS</Text>
        </Pressable>
        <Text style={styles.sosHint}>Press for 3 seconds</Text>
      </View>

      {/* Navigation Tiles */}
      <View style={styles.tilesGrid}>
        <NavTile
          color="#1E88E5"
          icon="heart"
          title="My Health"
          onPress={() => router.push("/health")}
        />
        <NavTile
          color="#8E24AA"
          icon="medkit"
          title="My Medicine"
          onPress={() => router.push("/medicine")}
        />
        <NavTile
          color="#43A047"
          icon="leaf"
          title="Wellness"
          onPress={() => router.push("/wellness")}
        />
        <NavTile
          color="#FB8C00"
          icon="people"
          title="Contacts"
          onPress={() => router.push("/contacts")}
        />
      </View>
    </SafeAreaView>
  );
}

function NavTile({
  icon,
  title,
  onPress,
  color,
}: {
  icon: any;
  title: string;
  onPress: () => void;
  color: string;
}) {
  return (
    <TouchableOpacity
      style={[styles.tile, { backgroundColor: color }]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <Ionicons name={icon} size={32} color="#fff" />
      <Text style={styles.tileText}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FAFAFA",
    padding: 20,
  },
  greeting: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#0D47A1",
    textAlign: "center",
    marginBottom: 20,
  },
  reminderCard: {
    backgroundColor: "#E3F2FD",
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1565C0",
    marginBottom: 8,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  value: {
    fontSize: 16,
    color: "#1976D2",
    marginBottom: 6,
  },
  sosContainer: {
    alignItems: "center",
    marginVertical: 25,
  },
  sosButton: {
    width: 180,
    height: 180,
    backgroundColor: "#D32F2F",
    borderRadius: 90,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 6,
    borderColor: "#FFCDD2",
    shadowColor: "#000",
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 5,
  },
  sosText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 30,
    textAlign: "center",
    lineHeight: 38,
  },
  sosHint: {
    fontSize: 14,
    color: "#777",
    marginTop: 10,
  },
  tilesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-around",
    marginTop: 10,
  },
  tile: {
    width: "43%",
    height: 110,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 8,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 5,
    elevation: 3,
  },
  tileText: {
    marginTop: 8,
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
});
