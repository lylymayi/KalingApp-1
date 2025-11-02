import React, { useRef, useState } from "react";
import { View, Text, Pressable, StyleSheet, Animated } from "react-native";

export default function HelpButton({ onSOS = () => {} }) {
  const timeoutRef = useRef<number | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);
  const anim = useRef(new Animated.Value(1)).current;

  const startPress = () => {
    let sec = 3;
    setCountdown(sec);
    timeoutRef.current = setInterval(() => {
      sec -= 1;
      setCountdown(sec > 0 ? sec : 0);
      if (sec <= 0) {
        if (timeoutRef.current !== null) clearInterval(timeoutRef.current);
        setCountdown(null);
        Animated.sequence([
          Animated.timing(anim, {
            toValue: 1.08,
            duration: 120,
            useNativeDriver: true,
          }),
          Animated.timing(anim, {
            toValue: 1,
            duration: 120,
            useNativeDriver: true,
          }),
        ]).start();
        onSOS();
      }
    }, 1000);
  };

  const endPress = () => {
    if (timeoutRef.current !== null) clearInterval(timeoutRef.current);
    setCountdown(null);
  };

  return (
    <View style={styles.center}>
      <Pressable
        onPressIn={startPress}
        onPressOut={endPress}
        accessible={true}
        accessibilityLabel="Hold for 3 seconds to send SOS alert to your emergency contact"
      >
        <Animated.View
          style={[styles.button, { transform: [{ scale: anim }] }]}
        >
          <Text style={styles.smallText}>Press for 3 seconds</Text>
          <Text style={styles.bigText}>HELP SOS</Text>
          {countdown !== null && (
            <View style={styles.countdownOverlay}>
              <Text style={styles.countdownText}>{countdown}</Text>
            </View>
          )}
        </Animated.View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: "center", marginVertical: 16 },
  button: {
    width: 210,
    height: 210,
    borderRadius: 105,
    backgroundColor: "#E53935",
    alignItems: "center",
    justifyContent: "center",
    elevation: 8,
    shadowColor: "#000",
    shadowOpacity: 0.24,
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 24,
    position: "relative",
  },
  smallText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
    marginBottom: 6,
    textAlign: "center",
    opacity: 0.85,
  },
  bigText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 34,
    textAlign: "center",
    letterSpacing: 1,
  },
  countdownOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.13)",
    borderRadius: 105,
  },
  countdownText: {
    color: "#fff",
    fontSize: 64,
    fontWeight: "bold",
    textShadowColor: "#000",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 8,
  },
});
