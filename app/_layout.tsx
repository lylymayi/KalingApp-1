import React from "react";
import { ClerkProvider } from "@clerk/clerk-expo";
import { expoTokenCache } from "../utils/expoTokenCache";
import UserProvider from "./_context/UserContext";
import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <ClerkProvider
      publishableKey="pk_test_ZXRoaWNhbC1tZWVya2F0LTMxLmNsZXJrLmFjY291bnRzLmRldiQ"
      tokenCache={expoTokenCache}
    >
      <UserProvider>
        <Stack screenOptions={{ headerShown: false }} />
      </UserProvider>
    </ClerkProvider>
  );
}
