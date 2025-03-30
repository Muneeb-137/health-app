import { Tabs } from "expo-router";
import React from "react";
import { Platform } from "react-native";

import { HapticTab } from "@/components/HapticTab";
import { IconSymbol } from "@/components/ui/IconSymbol";
import TabBarBackground from "@/components/ui/TabBarBackground";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { useAuth } from "@/app/context/AuthContext";

export default function TabLayout() {
  const colorScheme = useColorScheme();

  // if (loading) return null; // or a loading spinner

  return (
    <Tabs
    screenOptions={{
      tabBarActiveTintColor: Colors[colorScheme ?? "light"].tint,
      headerShown: false,
      tabBarButton: HapticTab,
      tabBarBackground: TabBarBackground,
      tabBarStyle: Platform.select({
        ios: {
          position: "absolute",
        },
        default: {},
      }),
    }}
  >
    <Tabs.Screen name="home" options={{ title: "Home" }} />
    <Tabs.Screen name="profile" options={{ title: "Profile" }} />
  
    <Tabs.Screen
      name="allAppointments"
      options={{
        title: "All Appointments",
        tabBarIcon: ({ color, size }) => (
          <IconSymbol name="calendar" color={color} size={size} />
        ),
      }}
    />
  
    {/* Show dashboard tab only for admin users */}
    {useAuth().role === "admin" && (
      <Tabs.Screen name="dashboard" options={{ title: "Dashboard" }} />
    )}
  </Tabs>
  );
}
