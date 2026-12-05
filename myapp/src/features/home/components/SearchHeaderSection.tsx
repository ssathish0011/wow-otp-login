// src/features/home/components/SearchHeaderSection.tsx
import React, { useCallback, useMemo } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import PressableCard from "@/shared/components/PressableCard";
import { COLORS } from "@/shared/theme/colors";
import { QuickActionItem } from "../types/home.types";

interface SearchHeaderSectionProps {
  items?: QuickActionItem[];
  locationLabel?: string;
  searchQuery?: string;
  onChangeSearch?: (text: string) => void;
  onSubmitSearch?: () => void;
  onPressLocation?: () => void;
  onSelectItem?: (item: QuickActionItem) => void;
}

const SAMPLE_ACTIONS: QuickActionItem[] = [
  { id: "near-me", label: "Near Me", iconName: "location-outline" },
  { id: "top-rated", label: "Top Rated", iconName: "star-outline" },
  { id: "new", label: "New", iconName: "sparkles-outline" },
  { id: "offers", label: "Offers", iconName: "pricetag-outline" },
];

const QuickActionTile = React.memo(function QuickActionTile({
  item,
  onPress,
}: {
  item: QuickActionItem;
  onPress: (item: QuickActionItem) => void;
}) {
  return (
    <PressableCard
      onPress={() => onPress(item)}
      borderRadius={16}
      style={styles.actionBtn}
      accessibilityLabel={item.label}
    >
      <View style={styles.actionInner}>
        <View style={styles.actionIconBox}>
          <Ionicons
            name={item.iconName as any}
            size={20}
            color={COLORS.brand}
          />
        </View>
        <Text
          style={styles.actionLabel}
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          {item.label}
        </Text>
      </View>
    </PressableCard>
  );
});

export default function SearchHeaderSection({
  items,
  locationLabel = "Chennai",
  searchQuery = "",
  onChangeSearch,
  onSubmitSearch,
  onPressLocation,
  onSelectItem,
}: SearchHeaderSectionProps) {
  const actions = useMemo(
    () => (items && items.length > 0 ? items : SAMPLE_ACTIONS),
    [items]
  );

  const handlePressAction = useCallback(
    (item: QuickActionItem) => {
      onSelectItem?.(item);
    },
    [onSelectItem]
  );

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={18} color="#6D616E" />
          <TextInput
            value={searchQuery}
            onChangeText={onChangeSearch}
            onSubmitEditing={onSubmitSearch}
            placeholder="Search businesses, services..."
            placeholderTextColor="#8B7D8C"
            returnKeyType="search"
            style={styles.searchInput}
          />
        </View>

        <PressableCard
          onPress={onPressLocation}
          borderRadius={16}
          style={styles.locationChipWrap}
          accessibilityLabel={`Location ${locationLabel}`}
        >
          <View style={styles.locationChip}>
            <Ionicons name="location-sharp" size={14} color={COLORS.brand} />
            <Text
              style={styles.locationText}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {locationLabel}
            </Text>
          </View>
        </PressableCard>
      </View>

      <View style={styles.actionsRow}>
        {actions.map((item) => (
          <QuickActionTile
            key={item.id}
            item={item}
            onPress={handlePressAction}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 14,
    gap: 12,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  searchBox: {
    flex: 1,
    height: 44,
    borderRadius: 16,
    backgroundColor: "#FCE7EF",
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: "#211921",
    paddingVertical: 0,
  },
  locationChipWrap: {
    maxWidth: 112,
    backgroundColor: "#FCE7EF",
  },
  locationChip: {
    height: 44,
    paddingHorizontal: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  locationText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#211921",
  },
  actionsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
  },
  actionBtn: {
    flex: 1,
  },
  actionInner: {
    alignItems: "center",
    gap: 6,
    paddingVertical: 4,
  },
  actionIconBox: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: "#FCE7EF",
    alignItems: "center",
    justifyContent: "center",
  },
  actionLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#29232B",
  },
});
