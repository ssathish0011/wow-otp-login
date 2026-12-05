import React, { useEffect, useMemo, useState } from "react";
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { SvgXml } from "react-native-svg";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import API from "@/_duplicates/api/api";
import { resolveMediaUrl } from "@/shared/config/config";
import { COLORS } from "@/shared/theme/colors";

// ======================================
// DESIGN NOTES
// - Categories are fetched dynamically from the backend (`GET /api/categories`).
// - Icons sit on a clean light tile so their own colors stand out.
// ======================================

interface CategoryItem {
  id: string;
  name: string;
  image?: string;
  path?: string;
}

interface ExploreCategoriesProps {
  categories?: any[];
  onSelectCategory?: (category: any) => void;
  onViewAll?: () => void;
}

const isImageUri = (val?: string) =>
  typeof val === "string" &&
  (val.startsWith("http://") ||
    val.startsWith("https://") ||
    val.startsWith("data:image") ||
    val.startsWith("/"));

// ======================================
// SIZE CONFIGURATION
// ======================================

const COLUMNS = 4;
const SIDE_PADDING = 15;
const GAP = 10;

const VISIBLE_TILES = 12; // 11 categories + 1 "See more"
const VISIBLE_CATEGORIES = VISIBLE_TILES - 1;

const ARROW_BUTTON_SIZE = 34;
const ARROW_ICON_SIZE = 22;
const ICON_BOX_SIZE = 60;
const ICON_SIZE = 50;

const mapCategory = (category: any, index: number): CategoryItem => ({
  id: String(category._id || category.id || index),
  name: category.name || "Category",
  image:
    category.image ||
    (category._id ? `/api/categories/image/${category._id}` : undefined),
  path: category.path,
});

export default function Categories({
  categories: propCategories,
  onSelectCategory,
  onViewAll,
}: ExploreCategoriesProps) {
  const { width } = useWindowDimensions();
  const [fetchedCategories, setFetchedCategories] = useState<CategoryItem[]>(
    []
  );

  const categories = useMemo(
    () =>
      Array.isArray(propCategories)
        ? propCategories.map(mapCategory)
        : fetchedCategories,
    [propCategories, fetchedCategories]
  );

  useEffect(() => {
    if (Array.isArray(propCategories)) return;

    let isMounted = true;
    async function loadCategories() {
      try {
        const res = await API.get("/categories");
        const raw = res.data?.categories;
        if (isMounted && Array.isArray(raw)) {
          setFetchedCategories(raw.map(mapCategory));
        }
      } catch (err) {
        console.warn("Failed to fetch home categories:", err);
      }
    }
    loadCategories();
    return () => {
      isMounted = false;
    };
  }, [propCategories]);

  const itemWidth =
    (width - SIDE_PADDING * 2 - GAP * (COLUMNS - 1)) / COLUMNS;

  const visibleCategories = categories.slice(0, VISIBLE_CATEGORIES);

  return (
    <View style={styles.container}>
      {/* HEADER */}
      {/* <View style={styles.headerRow}>
        <Text style={styles.title}>Categories</Text>

        <Pressable
          onPress={() => onViewAll?.()}
          hitSlop={8}
          style={({ pressed }) => [
            styles.arrowButton,
            pressed && styles.arrowButtonPressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel="View all categories"
        >
          <MaterialCommunityIcons
            name="chevron-right"
            size={ARROW_ICON_SIZE}
            color={COLORS.brand}
          />
        </Pressable>
      </View> */}

      {/* CATEGORY GRID */}
      <View style={styles.grid}>
        {visibleCategories.map((cat) => (
          <Pressable
            key={cat.id}
            style={({ pressed }) => [
              styles.itemWrap,
              { width: itemWidth },
              pressed && styles.itemPressed,
            ]}
            onPress={() => onSelectCategory?.(cat)}
            accessibilityRole="button"
            accessibilityLabel={cat.name}
          >
            <View style={[styles.iconBox, styles.tile]}>
              {isImageUri(cat.image) ? (
                <Image
                  source={{ uri: resolveMediaUrl(cat.image) }}
                  style={{ width: ICON_SIZE, height: ICON_SIZE, borderRadius: ICON_SIZE / 4 }}
                  resizeMode="contain"
                />
              ) : cat.image && cat.image.trim().startsWith("<svg") ? (
                <SvgXml xml={cat.image} width={ICON_SIZE} height={ICON_SIZE} />
              ) : (
                <MaterialCommunityIcons
                  name="shape-outline"
                  size={28}
                  color={COLORS.brand}
                />
              )}
            </View>

            <Text style={styles.label} numberOfLines={2}>
              {cat.name}
            </Text>
          </Pressable>
        ))}

        {/* SEE MORE TILE */}

        <Pressable
          style={({ pressed }) => [
            styles.itemWrap,
            { width: itemWidth },
            pressed && styles.itemPressed,
          ]}
          onPress={() => onViewAll?.()}
          accessibilityRole="button"
          accessibilityLabel="See more categories"
        >
          <View style={[styles.iconBox, styles.tile]}>
            <MaterialCommunityIcons
              name="dots-horizontal"
              size={28}
              color={COLORS.brand}
            />
          </View>

          <Text style={[styles.label, styles.seeMoreLabel]} numberOfLines={2}>
            See more
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

// ======================================
// STYLES
// ======================================

const styles = StyleSheet.create({
  container: {
    marginTop: 10,
    marginBottom: 10,
  },

  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: SIDE_PADDING,
    marginBottom: 14,
    minHeight: ARROW_BUTTON_SIZE,
  },

  title: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: "600",
    fontFamily: "Georgia",
    color: "#211921",
    letterSpacing: -0.4,
  },

  arrowButton: {
    width: ARROW_BUTTON_SIZE,
    height: ARROW_BUTTON_SIZE,
    borderRadius: ARROW_BUTTON_SIZE / 2,
    alignItems: "center",
    justifyContent: "center",
  },

  arrowButtonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.94 }],
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: SIDE_PADDING,
    columnGap: GAP,
    rowGap: 10,
  },

  itemWrap: {
    alignItems: "center",
  },

  itemPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.95 }],
  },

  iconBox: {
    width: ICON_BOX_SIZE,
    height: ICON_BOX_SIZE,
    borderRadius: ICON_BOX_SIZE / 4,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 7,
  },

  // Clean light tile so the multicolor icons stand out
  tile: {
    backgroundColor: "#F7F8FA",
    borderWidth: 1,
    borderColor: "#ECEEF2",
  },

  // "See more" tile (solid brand color)
  seeMoreBox: {
    backgroundColor: COLORS.brand,
    shadowColor: COLORS.brand,
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },

  seeMoreLabel: {
    color: COLORS.brand,
  },

  label: {
    fontSize: 12.5,
    fontWeight: "600",
    color: "#29232B",
    textAlign: "center",
    lineHeight: 15,
    minHeight: 30,
  },
});