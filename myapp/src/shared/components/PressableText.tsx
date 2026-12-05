// src/shared/components/PressableText.tsx
import React from "react";
import {
  AccessibilityRole,
  Pressable,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from "react-native";
import { PRESS } from "@/shared/theme/pressFeedback";

interface PressableTextProps {
  onPress?: () => void;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  accessibilityRole?: AccessibilityRole;
  disabled?: boolean;
}

const PressableText = React.memo(function PressableText({
  onPress,
  children,
  style,
  accessibilityLabel,
  accessibilityRole = "button",
  disabled = false,
}: PressableTextProps) {
  return (
    <View style={styles.wrap}>
      <Pressable
        onPress={onPress}
        disabled={disabled}
        hitSlop={8}
        android_ripple={{ color: PRESS.ripple, borderless: false }}
        style={({ pressed }) => [
          styles.pill,
          style,
          pressed && !disabled && { backgroundColor: PRESS.textTint },
        ]}
        accessibilityRole={accessibilityRole}
        accessibilityLabel={accessibilityLabel}
      >
        {children}
      </Pressable>
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: {
    borderRadius: 14,
    overflow: "hidden",
  },
  pill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 14,
  },
});

export default PressableText;
