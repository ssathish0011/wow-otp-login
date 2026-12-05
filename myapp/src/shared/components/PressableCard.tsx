// src/shared/components/PressableCard.tsx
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

interface PressableCardProps {
  onPress?: () => void;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  borderRadius?: number;
  accessibilityLabel?: string;
  accessibilityRole?: AccessibilityRole;
  disabled?: boolean;
}

const PressableCard = React.memo(function PressableCard({
  onPress,
  children,
  style,
  borderRadius = 0,
  accessibilityLabel,
  accessibilityRole = "button",
  disabled = false,
}: PressableCardProps) {
  return (
    <View style={[{ borderRadius, overflow: "hidden" }, style]}>
      <Pressable
        onPress={onPress}
        disabled={disabled}
        android_ripple={{ color: PRESS.ripple }}
        accessibilityRole={accessibilityRole}
        accessibilityLabel={accessibilityLabel}
      >
        {({ pressed }) => (
          <>
            {children}
            {pressed && !disabled && (
              <View pointerEvents="none" style={styles.tintOverlay} />
            )}
          </>
        )}
      </Pressable>
    </View>
  );
});

const styles = StyleSheet.create({
  tintOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: PRESS.cardTint,
  },
});

export default PressableCard;
