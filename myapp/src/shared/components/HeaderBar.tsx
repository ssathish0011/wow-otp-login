import React from "react";
import { Image, Pressable, StatusBar, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "@/shared/theme/colors";

import icon from "../../../assets/logo.png";

interface HeaderBarProps {
  location?: string;
  userName?: string;
  onLocationPress?: () => void;
  onMenuPress?: () => void;
  onBrandPress?: () => void;
  safeTop?: boolean;
}

// Logo sizing
const LOGO_HEIGHT = 35;
const LOGO_WIDTH = 140;
const LOGO_OFFSET_LEFT = -20; // trims empty space inside the logo image

const TEXT_COLOR = "#171717";

export default function HeaderBar({
  location = "Chennai, Tamil Nadu",
  onLocationPress,
  onBrandPress,
  safeTop = false,
}: HeaderBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.container,
        { paddingTop: (safeTop ? insets.top : 0) + 6 },
      ]}
    >
      {/* White header = dark status bar icons (time, wifi, battery) */}
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {/* LEFT: Brand */}
      <Pressable
        style={({ pressed }) => [styles.logoButton, pressed && styles.pressed]}
        onPress={onBrandPress}
        accessibilityRole="button"
        accessibilityLabel="Go to home"
      >
        <Image source={icon} style={styles.logo} resizeMode="contain" />
      </Pressable>

      {/* RIGHT: Location selector */}
      <Pressable
        style={({ pressed }) => [
          styles.locationButton,
          pressed && styles.pressed,
        ]}
        onPress={onLocationPress}
        accessibilityRole="button"
        accessibilityLabel={`Change location, current ${location}`}
        hitSlop={8}
      >
        <Ionicons name="location" size={16} color={COLORS.brand} />

        <Text style={styles.locationText} numberOfLines={1} ellipsizeMode="tail">
          {location}
        </Text>

        <Ionicons name="chevron-down" size={15} color={TEXT_COLOR} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingLeft: 16,
    paddingRight: 16,
    paddingBottom: 0,
    backgroundColor: "#FFFFFF",
    zIndex: 10,
  },

  logoButton: {
    height: LOGO_HEIGHT,
    justifyContent: "center",
    alignItems: "flex-start",
    overflow: "hidden",
  },

  logo: {
    width: LOGO_WIDTH,
    height: LOGO_HEIGHT,
    marginLeft: LOGO_OFFSET_LEFT,
  },

  // Soft pill so the location looks tappable
  locationButton: {
    flexShrink: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginLeft: 10,
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: "#F7F5F6",
    borderWidth: 1,
    borderColor: "#EEE7EA",
  },

  locationText: {
    flexShrink: 1,
    fontSize: 13,
    fontWeight: "600",
    color: TEXT_COLOR,
  },

  pressed: {
    opacity: 0.65,
  },
});