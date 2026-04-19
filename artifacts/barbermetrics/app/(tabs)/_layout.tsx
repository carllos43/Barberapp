import { BlurView } from "expo-blur";
import { Tabs } from "expo-router";
import { SymbolView } from "expo-symbols";
import { BarChart3, Clock3, ReceiptText, Settings, TimerReset } from "lucide-react-native";
import React from "react";
import { Platform, StyleSheet, View, useColorScheme } from "react-native";

import { useColors } from "@/hooks/useColors";

export default function TabLayout() {
  const colors = useColors();
  const colorScheme = useColorScheme();
  const isDark = colorScheme !== "light";
  const isIOS = Platform.OS === "ios";
  const isWeb = Platform.OS === "web";

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.mutedForeground,
        headerShown: true,
        headerTitleAlign: "left",
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.foreground,
        headerShadowVisible: false,
        sceneStyle: { backgroundColor: colors.background },
        tabBarStyle: {
          position: "absolute",
          backgroundColor: isIOS ? "transparent" : "#121212",
          borderTopWidth: isWeb ? 1 : 0,
          borderTopColor: colors.border,
          elevation: 0,
          ...(isWeb ? { height: 84 } : {}),
        },
        tabBarBackground: () =>
          isIOS ? (
            <BlurView intensity={100} tint={isDark ? "dark" : "light"} style={StyleSheet.absoluteFill} />
          ) : isWeb ? (
            <View style={[StyleSheet.absoluteFill, { backgroundColor: "#121212" }]} />
          ) : null,
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Cronômetro", tabBarIcon: ({ color }) => (isIOS ? <SymbolView name="timer" tintColor={color} size={24} /> : <TimerReset size={22} color={color} />) }} />
      <Tabs.Screen name="hours" options={{ title: "Horas", tabBarIcon: ({ color }) => (isIOS ? <SymbolView name="clock" tintColor={color} size={24} /> : <Clock3 size={22} color={color} />) }} />
      <Tabs.Screen name="expenses" options={{ title: "Despesas", tabBarIcon: ({ color }) => (isIOS ? <SymbolView name="receipt" tintColor={color} size={24} /> : <ReceiptText size={22} color={color} />) }} />
      <Tabs.Screen name="reports" options={{ title: "Relatórios", tabBarIcon: ({ color }) => (isIOS ? <SymbolView name="chart.bar" tintColor={color} size={24} /> : <BarChart3 size={22} color={color} />) }} />
      <Tabs.Screen name="settings" options={{ title: "Configurações", tabBarIcon: ({ color }) => (isIOS ? <SymbolView name="gearshape" tintColor={color} size={24} /> : <Settings size={22} color={color} />) }} />
    </Tabs>
  );
}
