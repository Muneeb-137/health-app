import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import "react-native-reanimated";

import { AuthProvider } from "@/app/context/AuthContext";
import { useAuth } from "@/app/context/AuthContext";
import { IconSymbol } from "@/components/ui/IconSymbol";
import React from "react";

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootLayoutNav />
    </AuthProvider>
  );
}

function RootLayoutNav() {
  const { isAuthenticated } = useAuth();

  return (
    <>
      <Stack
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="home" options={{ headerShown: false }} />
        <Stack.Screen name="patients" options={{ headerShown: true }} />
        <Stack.Screen name="userSettings" options={{ headerShown: true, title: "User Settings" }} />
        <Stack.Screen name="appointments" options={{ headerShown: true, title: "Appointments" }} />
        <Stack.Screen name="newPatient" options={{ headerShown: true, title: "New Patient" }} />

        <Stack.Screen
          name="adminQuestionnaire"
          options={{ headerShown: true, title: "Manage Questionnaire" }}
        />
        <Stack.Screen
          name="appointmentQuestionnaire"
          options={{ headerShown: true, title: "Appointment Questionnaire" }}
        />
      
      </Stack>
    </>
  );
}
