import React from "react";
import { Stack } from "expo-router";

export default function UserLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right",
        animationDuration: 260,
        gestureEnabled: true,
      }}
    >
      <Stack.Screen name="(tabs)" options={{ animation: "fade" }} />
      <Stack.Screen name="search" options={{ animation: "fade_from_bottom" }} />
      <Stack.Screen name="notifications" options={{ animation: "slide_from_right" }} />
      <Stack.Screen name="category/[slug]" options={{ animation: "slide_from_right" }} />
      <Stack.Screen name="business/[id]" options={{ animation: "slide_from_right" }} />
      <Stack.Screen name="add-business" options={{ animation: "slide_from_bottom" }} />
    </Stack>
  );
}
