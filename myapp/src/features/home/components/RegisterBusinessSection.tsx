// src/features/home/components/RegisterBusinessSection.tsx
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import PressableCard from "@/shared/components/PressableCard";
import { COLORS } from "@/shared/theme/colors";

interface RegisterBusinessSectionProps {
  onPressRegister?: () => void;
}

export default function RegisterBusinessSection({
  onPressRegister,
}: RegisterBusinessSectionProps) {
  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <View style={styles.textWrap}>
          <Text style={styles.title} numberOfLines={2}>
            Own a business? Register for free
          </Text>
          <Text style={styles.subtitle} numberOfLines={2}>
            Reach thousands of local customers on WOW.
          </Text>
        </View>

        <PressableCard
          onPress={onPressRegister}
          borderRadius={14}
          style={styles.buttonWrap}
          accessibilityLabel="Register your business for free"
        >
          <View style={styles.button}>
            <Text style={styles.buttonText}>Get Started</Text>
            <Ionicons name="arrow-forward" size={15} color="#FFFFFF" />
          </View>
        </PressableCard>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 14,
  },
  card: {
    borderRadius: 18,
    backgroundColor: "#FCE7EF",
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  textWrap: {
    flex: 1,
    gap: 4,
  },
  title: {
    fontSize: 17,
    lineHeight: 22,
    fontWeight: "600",
    fontFamily: "Georgia",
    color: "#211921",
  },
  subtitle: {
    fontSize: 12,
    lineHeight: 16,
    color: "#6D616E",
  },
  buttonWrap: {
    backgroundColor: COLORS.brand,
  },
  button: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
});
