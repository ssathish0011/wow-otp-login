// Clean search row: tap the bar (or mic) to open the search page,
// plus plain heart / bell icons beside it.
// Used by: features/home/screens/HomeScreen.tsx

import React from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "@/shared/theme/colors";

interface SearchBarProps {
  value?: string;
  onChangeText?: (text: string) => void; // kept so existing usage still compiles
  placeholder?: string;
  onSubmit?: (text: string) => void; // kept so existing usage still compiles
  onSearchPress?: () => void; // tap on the bar opens the search page
  onVoicePress?: () => void; // mic tap (falls back to onSearchPress)
  onFavoritePress?: () => void;
  onNotificationPress?: () => void;
  showNotificationDot?: boolean;
  notificationCount?: number; // optional number badge instead of the dot
  onFilterPress?: () => void; // kept so existing usage still compiles
}

const UI = {
  text: "#171717",
  muted: "#77717A",
  placeholder: "#A49AA1",
  divider: "#EEE7EA",
  idleBg: "#F7F5F6",
  alert: "#E53935", // notification badge
  white: "#FFFFFF",
};

export default function SearchBar({
  value = "",
  placeholder = 'Search "Salon"',
  onSearchPress,
  onVoicePress,
  onFavoritePress,
  onNotificationPress,
  showNotificationDot = true,
  notificationCount,
}: SearchBarProps) {
  const hasCount = typeof notificationCount === "number" && notificationCount > 0;
  const countLabel = hasCount
    ? notificationCount! > 9
      ? "9+"
      : String(notificationCount)
    : "";

  return (
    <View style={styles.container}>
      {/* Search box: tap anywhere opens the search page */}
      <Pressable
        style={({ pressed }) => [styles.searchBox, pressed && styles.boxPressed]}
        onPress={onSearchPress}
        accessibilityRole="search"
        accessibilityLabel="Open search"
      >
        <Ionicons name="search" size={20} color={UI.muted} />

        {/* Read-only: the tap goes to the Pressable, so the keyboard never opens here */}
        <View style={styles.inputWrap} pointerEvents="none">
          <TextInput
            style={styles.input}
            placeholder={placeholder}
            placeholderTextColor={UI.placeholder}
            value={value}
            editable={false}
            underlineColorAndroid="transparent"
          />
        </View>

        {/* Mic: plain brand icon after a thin divider */}
        <View style={styles.divider} />
        <Pressable
          onPress={onVoicePress ?? onSearchPress}
          hitSlop={10}
          style={({ pressed }) => pressed && styles.pressed}
          accessibilityRole="button"
          accessibilityLabel="Voice search"
        >
          <Ionicons name="mic" size={22} color={COLORS.brand} />
        </Pressable>
      </Pressable>

      {/* Favourites */}
      <Pressable
        onPress={onFavoritePress}
        hitSlop={6}
        style={({ pressed }) => [styles.iconBtn, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel="Favourites"
      >
        <Ionicons name="heart-outline" size={25} color={UI.text} />
      </Pressable>

      {/* Notifications */}
      <Pressable
        onPress={onNotificationPress}
        hitSlop={6}
        style={({ pressed }) => [styles.iconBtn, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel={
          hasCount ? `Notifications, ${notificationCount} new` : "Notifications"
        }
      >
        <Ionicons name="notifications-outline" size={25} color={UI.text} />
        {hasCount ? (
          <View style={styles.countBadge}>
            <Text style={styles.countText}>{countLabel}</Text>
          </View>
        ) : showNotificationDot ? (
          <View style={styles.badgeDot} />
        ) : null}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    paddingLeft: 16,
    paddingRight: 8,
    paddingBottom: 10,
    marginTop: 15,
    backgroundColor: UI.white,
  },

  searchBox: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    height: 50,
    paddingHorizontal: 14,
    marginRight: 4,
    backgroundColor: UI.idleBg,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: UI.idleBg,
  },

  boxPressed: {
    opacity: 0.85,
  },

  inputWrap: {
    flex: 1,
    height: "100%",
    justifyContent: "center",
  },

  input: {
    height: "100%",
    minWidth: 0,
    fontSize: 15,
    fontWeight: "500",
    color: UI.text,
    paddingVertical: 0,
  },

  divider: {
    width: 1,
    height: 22,
    backgroundColor: UI.divider,
  },

  iconBtn: {
    width: 42,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },

  pressed: {
    opacity: 0.6,
  },

  badgeDot: {
    position: "absolute",
    top: 9,
    right: 10,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: UI.alert,
    borderWidth: 1.5,
    borderColor: UI.white,
  },

  countBadge: {
    position: "absolute",
    top: 4,
    right: 3,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: 9,
    backgroundColor: UI.alert,
    borderWidth: 1.5,
    borderColor: UI.white,
    alignItems: "center",
    justifyContent: "center",
  },

  countText: {
    fontSize: 9.5,
    fontWeight: "800",
    color: UI.white,
    lineHeight: 12,
  },
});