import React, { memo } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { WOW_COLORS } from "@/shared/theme/colors";

export type QuickFilterId =
  | "all"
  | "verified"
  | "womenOwned"
  | "topRated"
  | "openNow"
  | "premium";

interface BusinessQuickFiltersProps {
  activeQuickFilter: QuickFilterId;
  onSelectQuickFilter: (id: QuickFilterId) => void;
  onOpenSortSheet: () => void;
  onOpenFilterSheet: () => void;
  activeFilterCount?: number;
  currentSortLabel?: string;
}

type IonName = React.ComponentProps<typeof Ionicons>["name"];

const PINK = WOW_COLORS?.primaryPink ?? "#D91B68";

const C = {
  primary: PINK,
  primaryLight: "#FDF0F5", // selected chip background
  primaryLightPressed: "#F9DDE9",
  primaryBorder: "#E58BB1", // selected chip border
  text: "#2B2F36",
  muted: "#6B7280",
  border: "#D9DCE1", // normal chip border
  white: "#FFFFFF",
  pressedGrey: "#F1F2F5",
  divider: "#E3E5EA",
  blue: "#2878CF",
  amber: "#D99416",
  green: "#21965C",
  purple: "#8252C7",
};

const CHIPS: {
  id: QuickFilterId;
  label: string;
  icon?: IonName;
  tint?: string;
}[] = [
    { id: "all", label: "All" },
    { id: "verified", label: "Verified", icon: "shield-checkmark", tint: C.blue },
    { id: "womenOwned", label: "Women Owned", icon: "woman", tint: C.primary },
    { id: "topRated", label: "Top Rated", icon: "star", tint: C.amber },
    { id: "openNow", label: "Open Now", icon: "time", tint: C.green },
    { id: "premium", label: "Premium", icon: "ribbon", tint: C.purple },
  ];

// ======================================
// QUICK CHIP  (Justdial style)
// normal   : white, thin grey border, dark text
// selected : light pink background, pink border, pink text + tick
// press    : only the background color changes (no scale / no size change)
// ======================================

const QuickChip = memo(function QuickChip({
  id,
  label,
  icon,
  tint,
  selected,
  onSelect,
}: {
  id: QuickFilterId;
  label: string;
  icon?: IonName;
  tint?: string;
  selected: boolean;
  onSelect: (id: QuickFilterId) => void;
}) {
  return (
    <Pressable
      onPress={() => onSelect(id)}
      hitSlop={4}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.chip,
        selected && styles.chipSelected,
        pressed && (selected ? styles.chipSelectedPressed : styles.chipPressed),
      ]}
    >
      {icon && (
        <Ionicons
          name={icon}
          size={15}
          color={selected ? C.primary : tint || C.primary}
        />
      )}

      <Text
        style={[styles.chipText, selected && styles.chipTextSelected]}
        numberOfLines={1}
      >
        {label}
      </Text>

      {selected && <Ionicons name="checkmark" size={14} color={C.primary} />}
    </Pressable>
  );
});

// ======================================
// MAIN
// ======================================

function BusinessQuickFilters({
  activeQuickFilter,
  onSelectQuickFilter,
  onOpenSortSheet,
  onOpenFilterSheet,
  activeFilterCount = 0,
  currentSortLabel = "Sort",
}: BusinessQuickFiltersProps) {
  const hasFilters = activeFilterCount > 0;

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        bounces={false}
        overScrollMode="never"
      >
        {/* FILTERS */}
        <Pressable
          onPress={onOpenFilterSheet}
          hitSlop={4}
          accessibilityRole="button"
          accessibilityLabel={
            hasFilters
              ? `Open all filters, ${activeFilterCount} applied`
              : "Open all filters"
          }
          style={({ pressed }) => [
            styles.chip,
            hasFilters && styles.chipSelected,
            pressed &&
            (hasFilters ? styles.chipSelectedPressed : styles.chipPressed),
          ]}
        >
          <Ionicons
            name="options-outline"
            size={16}
            color={hasFilters ? C.primary : C.text}
          />

          <Text
            style={[styles.chipText, hasFilters && styles.chipTextSelected]}
          >
            Filters
          </Text>

          {hasFilters && (
            <View style={styles.countBadge}>
              <Text style={styles.countText}>{activeFilterCount}</Text>
            </View>
          )}
        </Pressable>

        {/* SORT */}
        <Pressable
          onPress={onOpenSortSheet}
          hitSlop={4}
          accessibilityRole="button"
          accessibilityLabel={`Sort by ${currentSortLabel}`}
          style={({ pressed }) => [
            styles.chip,
            styles.sortChip,
            pressed && styles.chipPressed,
          ]}
        >
          <Text style={styles.chipText} numberOfLines={1} ellipsizeMode="tail">
            {currentSortLabel}
          </Text>

          <Ionicons name="chevron-down" size={15} color={C.muted} />
        </Pressable>

        <View style={styles.divider} />

        {/* QUICK FILTERS */}
        {CHIPS.map((chip) => (
          <QuickChip
            key={chip.id}
            id={chip.id}
            label={chip.label}
            icon={chip.icon}
            tint={chip.tint}
            selected={activeQuickFilter === chip.id}
            onSelect={onSelectQuickFilter}
          />
        ))}
      </ScrollView>
    </View>
  );
}

export default memo(BusinessQuickFilters);

const styles = StyleSheet.create({
  container: {
    backgroundColor: C.white,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#ECEEF2",
  },

  scrollContent: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    gap: 8,
  },

  // One chip style for every chip (Filters, Sort, quick filters)
  chip: {
    height: 34,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
  },

  // Selected: light pink background, pink border
  chipSelected: {
    backgroundColor: C.primaryLight,
    borderColor: C.primaryBorder,
  },

  // Press feedback: color only, size never changes
  chipPressed: {
    backgroundColor: C.pressedGrey,
  },

  chipSelectedPressed: {
    backgroundColor: C.primaryLightPressed,
  },

  chipText: {
    color: C.text,
    fontSize: 13,
    fontWeight: "500",
  },

  chipTextSelected: {
    color: C.primary,
    fontWeight: "600",
  },

  sortChip: {
    maxWidth: 150,
  },

  countBadge: {
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 5,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: C.primary,
  },

  countText: {
    color: C.white,
    fontSize: 10,
    fontWeight: "800",
  },

  divider: {
    width: 1,
    height: 22,
    backgroundColor: C.divider,
    marginHorizontal: 2,
  },
});