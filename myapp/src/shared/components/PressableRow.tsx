// src/shared/components/PressableRow.tsx
import React from "react";
import {
  AccessibilityRole,
  Pressable,
  StyleProp,
  View,
  ViewStyle,
} from "react-native";
import { PRESS } from "@/shared/theme/pressFeedback";

interface PressableRowProps {
  onPress?: () => void;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  borderRadius?: number;
  accessibilityLabel?: string;
  accessibilityRole?: AccessibilityRole;
  disabled?: boolean;
}

const PressableRow = React.memo(function PressableRow({
  onPress,
  children,
  style,
  borderRadius = 12,
  accessibilityLabel,
  accessibilityRole = "button",
  disabled = false,
}: PressableRowProps) {
  return (
    <View style={[{ borderRadius, overflow: "hidden" }, style]}>
      <Pressable
        onPress={onPress}
        disabled={disabled}
        android_ripple={{ color: PRESS.ripple }}
        style={({ pressed }) => [
          pressed && !disabled && { backgroundColor: PRESS.rowTint },
        ]}
        accessibilityRole={accessibilityRole}
        accessibilityLabel={accessibilityLabel}
      >
        {children}
      </Pressable>
    </View>
  );
});

export default PressableRow;
