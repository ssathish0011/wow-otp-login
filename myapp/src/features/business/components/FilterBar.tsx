import React, { memo } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { WOW_COLORS } from "@/shared/theme/colors";
import { SortOption } from "../types/business.types";

interface FilterBarProps {
  sortBy: SortOption;
  onOpenSortSheet: () => void;
  minRating: number | null;
  onToggleMinRating: () => void;
  maxDistance: number | null;
  onToggleDistance: () => void;
  openNowOnly: boolean;
  onToggleOpenNow: () => void;
  verifiedOnly: boolean;
  onToggleVerified: () => void;
  womenOwnedOnly: boolean;
  onToggleWomenOwned: () => void;
  onOpenFullFilterSheet: () => void;
  activeFilterCount: number;
}

const SORT_SHORT: Record<SortOption, string> = {
  recommended: "Recommended",
  popular: "Popular",
  rating: "Top Rated",
  recent: "Recent",
  nearest: "Nearest",
};

// ======================================
// CHIP (one pill, same size always)
// Press effect: light tint only. No scale, no size change.
// ======================================

const Chip = memo(function Chip({
  active,
  outlined,
  onPress,
  accessibilityLabel,
  children,
}: {
  active: boolean;
  outlined?: boolean; // the "Filters" pill has a thicker pink border
  onPress: () => void;
  accessibilityLabel?: string;
  children: React.ReactNode;
}) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected: active }}
      style={({ pressed }) => [
        styles.chip,
        outlined && styles.chipOutlined,
        active && styles.chipActive,
        pressed && (active ? styles.chipActivePressed : styles.chipPressed),
      ]}
    >
      {children}
    </Pressable>
  );
});

// ======================================
// FILTER BAR
// ======================================

function FilterBar({
  sortBy,
  onOpenSortSheet,
  minRating,
  onToggleMinRating,
  maxDistance,
  onToggleDistance,
  openNowOnly,
  onToggleOpenNow,
  verifiedOnly,
  onToggleVerified,
  womenOwnedOnly,
  onToggleWomenOwned,
  onOpenFullFilterSheet,
  activeFilterCount,
}: FilterBarProps) {
  const filtersActive = activeFilterCount > 0;
  const sortActive = sortBy !== "recommended";
  const ratingActive = minRating !== null;
  const distanceActive = maxDistance !== null;

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        bounces={false}
        overScrollMode="never"
        contentContainerStyle={styles.scrollList}
      >
        {/* Full Filters Button */}
        <Chip
          outlined
          active={filtersActive}
          onPress={onOpenFullFilterSheet}
          accessibilityLabel="Open all filters"
        >
          <Ionicons
            name="options-outline"
            size={15}
            color={filtersActive ? WOW_COLORS.white : WOW_COLORS.primaryPink}
          />
          <Text
            style={[
              styles.filterPillText,
              filtersActive && styles.chipTextActive,
            ]}
          >
            {filtersActive ? `Filters (${activeFilterCount})` : "Filters"}
          </Text>
        </Chip>

        {/* Sort Pill */}
        <Chip
          active={sortActive}
          onPress={onOpenSortSheet}
          accessibilityLabel={`Sort by ${SORT_SHORT[sortBy]}`}
        >
          <Ionicons
            name="swap-vertical"
            size={14}
            color={sortActive ? WOW_COLORS.white : WOW_COLORS.secondaryText}
          />
          <Text style={[styles.chipText, sortActive && styles.chipTextActive]}>
            Sort: {SORT_SHORT[sortBy]}
          </Text>
          <Ionicons
            name="chevron-down"
            size={13}
            color={sortActive ? WOW_COLORS.white : WOW_COLORS.secondaryText}
          />
        </Chip>

        {/* Rating 4.0+ Pill */}
        <Chip active={ratingActive} onPress={onToggleMinRating}>
          <Ionicons
            name="star"
            size={13}
            color={ratingActive ? WOW_COLORS.white : WOW_COLORS.gold}
          />
          <Text style={[styles.chipText, ratingActive && styles.chipTextActive]}>
            4.0+ Star
          </Text>
        </Chip>

        {/* Distance < 3km Pill */}
        <Chip active={distanceActive} onPress={onToggleDistance}>
          <Ionicons
            name="navigate-outline"
            size={13}
            color={distanceActive ? WOW_COLORS.white : WOW_COLORS.secondaryText}
          />
          <Text
            style={[styles.chipText, distanceActive && styles.chipTextActive]}
          >
            {"< 3 km"}
          </Text>
        </Chip>

        {/* Open Now Pill */}
        <Chip active={openNowOnly} onPress={onToggleOpenNow}>
          <View
            style={[
              styles.dot,
              {
                backgroundColor: openNowOnly
                  ? WOW_COLORS.white
                  : WOW_COLORS.green,
              },
            ]}
          />
          <Text style={[styles.chipText, openNowOnly && styles.chipTextActive]}>
            Open Now
          </Text>
        </Chip>

        {/* Verified Pill */}
        <Chip active={verifiedOnly} onPress={onToggleVerified}>
          <Ionicons
            name="shield-checkmark"
            size={13}
            color={verifiedOnly ? WOW_COLORS.white : WOW_COLORS.blue}
          />
          <Text style={[styles.chipText, verifiedOnly && styles.chipTextActive]}>
            Verified
          </Text>
        </Chip>

        {/* Women-Owned Pill */}
        <Chip active={womenOwnedOnly} onPress={onToggleWomenOwned}>
          <Ionicons
            name="woman"
            size={13}
            color={womenOwnedOnly ? WOW_COLORS.white : WOW_COLORS.primaryPink}
          />
          <Text
            style={[styles.chipText, womenOwnedOnly && styles.chipTextActive]}
          >
            Women-Owned
          </Text>
        </Chip>
      </ScrollView>
    </View>
  );
}

export default memo(FilterBar);

// ======================================
// STYLES
// ======================================

const styles = StyleSheet.create({
  container: {
    backgroundColor: WOW_COLORS.background,
    paddingVertical: 10,
  },

  scrollList: {
    paddingHorizontal: 16,
    gap: 8,
    alignItems: "center",
  },

  // Every chip has the same height, so the row looks even
  chip: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    height: 36,
    paddingHorizontal: 13,
    borderRadius: 18,
    backgroundColor: WOW_COLORS.white,
    borderWidth: 1,
    borderColor: WOW_COLORS.border,
  },

  // "Filters" pill: thicker pink border
  chipOutlined: {
    borderWidth: 1.5,
    borderColor: WOW_COLORS.primaryPink,
  },

  chipActive: {
    backgroundColor: WOW_COLORS.primaryPink,
    borderColor: WOW_COLORS.primaryPink,
  },

  // Press feedback: color only, size never changes
  chipPressed: {
    backgroundColor: "#F6EEF2",
  },

  chipActivePressed: {
    opacity: 0.85,
  },

  chipText: {
    fontSize: 12.5,
    fontWeight: "600",
    color: WOW_COLORS.primaryText,
  },

  filterPillText: {
    fontSize: 12.5,
    fontWeight: "700",
    color: WOW_COLORS.primaryPink,
  },

  chipTextActive: {
    color: WOW_COLORS.white,
    fontWeight: "700",
  },

  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
});