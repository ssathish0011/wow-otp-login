// src/shared/components/PressableButton.tsx
import React from "react";
import {
  AccessibilityRole,
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from "react-native";
import { PRESS } from "@/shared/theme/pressFeedback";

interface PressableButtonProps {
  onPress?: () => void;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  borderRadius?: number;
  accessibilityLabel?: string;
  accessibilityRole?: AccessibilityRole;
  disabled?: boolean;
  loading?: boolean;
}

const PressableButton = React.memo(function PressableButton({
  onPress,
  children,
  style,
  borderRadius = 14,
  accessibilityLabel,
  accessibilityRole = "button",
  disabled = false,
  loading = false,
}: PressableButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <View style={[{ borderRadius, overflow: "hidden" }, style]}>
      <Pressable
        onPress={onPress}
        disabled={isDisabled}
        android_ripple={{ color: PRESS.ripple }}
        style={({ pressed }) => [
          styles.inner,
          isDisabled && styles.disabled,
          pressed && !isDisabled && { opacity: PRESS.buttonDarken },
        ]}
        accessibilityRole={accessibilityRole}
        accessibilityLabel={accessibilityLabel}
      >
        {loading ? <ActivityIndicator color="#FFFFFF" size="small" /> : children}
      </Pressable>
    </View>
  );
});

const styles = StyleSheet.create({
  inner: {
    alignItems: "center",
    justifyContent: "center",
  },
  disabled: {
    opacity: 0.55,
  },
});

export default PressableButton;
