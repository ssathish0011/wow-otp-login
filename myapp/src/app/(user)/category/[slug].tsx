import React, { useMemo, useState } from "react";

import {
  FlatList,
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";

import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import ScreenWrapper from "@/shared/components/ScreenWrapper";

import {
  ALL_BUSINESS_LISTINGS,
  BUSINESS_CATEGORIES,
} from "@/features/business/data/businessListingData";

/* ================================================================ */
/* THEME                                                             */
/* ================================================================ */

const COLORS = {
  pink: "#E91166",
  pinkDark: "#C70B55",
  softPink: "#FCE7EF",
  background: "#F6F6F8",
  white: "#FFFFFF",
  black: "#171717",
  secondary: "#6B6B6B",
  border: "#ECECF0",
  muted: "#A1A1AA",
};

/* Soft tints cycled across the grid so it feels lively, like Justdial */
const TINTS = [
  { bg: "#FFE9F1", fg: "#E91166" },
  { bg: "#FFF1E0", fg: "#F08A00" },
  { bg: "#EAF3FF", fg: "#2F7BE5" },
  { bg: "#E8F8EF", fg: "#168B52" },
  { bg: "#F3EAFE", fg: "#8A4DE0" },
  { bg: "#FFF8D9", fg: "#C99A00" },
];

type IconName = keyof typeof Ionicons.glyphMap;

/* Pick a more meaningful icon from the subcategory name */
const ICON_RULES: [RegExp, IconName][] = [
  [/salon|hair|beauty|parlou?r|makeup|mehendi|spa/i, "cut-outline"],
  [/food|restaurant|catering|cook|kitchen|bakery|sweet|snack/i, "restaurant-outline"],
  [/cafe|tea|coffee|juice/i, "cafe-outline"],
  [/doctor|clinic|health|medical|pharmacy|hospital|dental/i, "medkit-outline"],
  [/school|tuition|coaching|class|education|training|course/i, "school-outline"],
  [/cloth|boutique|tailor|saree|fashion|garment|textile|stitch/i, "shirt-outline"],
  [/home|furniture|interior|decor|house/i, "home-outline"],
  [/car|auto|bike|vehicle|taxi|travel/i, "car-outline"],
  [/fitness|gym|yoga|sport|dance/i, "fitness-outline"],
  [/photo|video|studio|camera/i, "camera-outline"],
  [/repair|service|plumb|electric|construct/i, "construct-outline"],
  [/flower|garden|plant|nursery/i, "flower-outline"],
  [/gift|event|wedding|party|decorat/i, "gift-outline"],
  [/office|consult|legal|account|finance|business/i, "briefcase-outline"],
  [/book|stationery|print/i, "book-outline"],
  [/pet|animal/i, "paw-outline"],
  [/hotel|stay|hostel|room/i, "bed-outline"],
  [/music|art|craft|design/i, "color-palette-outline"],
];

const pickIcon = (title: string, fallback: IconName): IconName => {
  const rule = ICON_RULES.find(([re]) => re.test(title));
  return rule ? rule[1] : fallback;
};

type SubItem = {
  id: string;
  title: string;
  count: number;
  icon: IconName;
  tint: { bg: string; fg: string };
};

/* ================================================================ */
/* MAIN SCREEN                                                       */
/* ================================================================ */

export default function SubcategoriesScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { slug } = useLocalSearchParams<{ slug: string }>();

  const [searchQuery, setSearchQuery] = useState("");

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const isSearching = normalizedQuery.length > 0;

  /* Grid maths: 3 columns */
  const PAD = 16;
  const GAP = 10;
  const tileWidth = Math.floor((width - PAD * 2 - GAP * 2) / 3);

  /* ============================================================ */
  /* FIND CATEGORY                                                 */
  /* ============================================================ */

  const category = useMemo(() => {
    if (!slug) return null;

    let clean = slug;
    try {
      clean = decodeURIComponent(slug);
    } catch {
      clean = slug;
    }

    const normalizedSlug = clean.toLowerCase().replace(/[^a-z0-9]/g, "");

    return (
      BUSINESS_CATEGORIES.find((item) => {
        const normalizedId = item.id.toLowerCase();
        const normalizedName = item.name.toLowerCase().replace(/[^a-z0-9]/g, "");
        return (
          normalizedId === clean.toLowerCase() ||
          normalizedName === normalizedSlug
        );
      }) || null
    );
  }, [slug]);

  /* ============================================================ */
  /* BUSINESSES IN CATEGORY                                        */
  /* ============================================================ */

  const categoryBusinesses = useMemo(() => {
    if (!category) return [];

    return ALL_BUSINESS_LISTINGS.filter(
      (business) =>
        business.category?.toLowerCase().trim() ===
        category.name.toLowerCase().trim()
    );
  }, [category]);

  const totalBusinessesCount = categoryBusinesses.length;

  /* ============================================================ */
  /* SUBCATEGORIES                                                 */
  /* ============================================================ */

  const allItems: SubItem[] = useMemo(() => {
    if (!category) return [];

    const fallbackIcon = (category.iconName || "grid-outline") as IconName;

    return (category.subcategories ?? []).map((subcategory, index) => ({
      id: subcategory,
      title: subcategory,
      count: categoryBusinesses.filter(
        (business) =>
          business.subCategory?.toLowerCase().trim() ===
          subcategory.toLowerCase().trim()
      ).length,
      icon: pickIcon(subcategory, fallbackIcon),
      tint: TINTS[index % TINTS.length],
    }));
  }, [category, categoryBusinesses]);

  const visibleItems = useMemo(
    () =>
      isSearching
        ? allItems.filter((item) =>
          item.title.toLowerCase().includes(normalizedQuery)
        )
        : allItems,
    [allItems, isSearching, normalizedQuery]
  );

  /* Popular = subcategories that actually have businesses */
  const popularItems = useMemo(
    () =>
      [...allItems]
        .filter((item) => item.count > 0)
        .sort((a, b) => b.count - a.count)
        .slice(0, 8),
    [allItems]
  );

  /* ============================================================ */
  /* NAVIGATION                                                    */
  /* ============================================================ */

  const handleBack = () => {
    Keyboard.dismiss();
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/categories");
    }
  };

  const handleSelectSubcategory = (subcategory?: string) => {
    if (!category) return;

    Keyboard.dismiss();

    router.push({
      pathname: "/businesses",
      params: {
        category: category.name,
        sub: subcategory || "",
      },
    });
  };

  const clearSearch = () => {
    setSearchQuery("");
    Keyboard.dismiss();
  };

  /* ============================================================ */
  /* CATEGORY NOT FOUND                                            */
  /* ============================================================ */

  if (!category) {
    return (
      <ScreenWrapper style={{ backgroundColor: COLORS.background }}>
        <View style={styles.header}>
          <View style={styles.headerRow}>
            <Pressable style={styles.backBtn} onPress={handleBack}>
              <Ionicons name="arrow-back" size={22} color={COLORS.white} />
            </Pressable>
            <View style={styles.headerTitleWrap}>
              <Text style={styles.headerTitle}>Category not found</Text>
            </View>
          </View>
        </View>

        <View style={styles.notFoundWrap}>
          <View style={styles.notFoundIcon}>
            <Ionicons name="grid-outline" size={40} color={COLORS.pink} />
          </View>

          <Text style={styles.notFoundTitle}>Category unavailable</Text>
          <Text style={styles.notFoundText}>
            This category is not available right now.
          </Text>

          <Pressable
            style={styles.primaryBtn}
            onPress={() => router.replace("/categories")}
          >
            <Text style={styles.primaryBtnText}>Browse all categories</Text>
          </Pressable>
        </View>
      </ScreenWrapper>
    );
  }

  /* ============================================================ */
  /* HIGHLIGHTED TITLE (search mode)                               */
  /* ============================================================ */

  const renderHighlighted = (title: string) => {
    const start = title.toLowerCase().indexOf(normalizedQuery);
    if (start < 0) return <Text style={styles.rowTitle}>{title}</Text>;

    const end = start + normalizedQuery.length;

    return (
      <Text style={styles.rowTitle} numberOfLines={2}>
        {title.slice(0, start)}
        <Text style={styles.rowTitleMatch}>{title.slice(start, end)}</Text>
        {title.slice(end)}
      </Text>
    );
  };

  /* ============================================================ */
  /* GRID TILE                                                     */
  /* ============================================================ */

  const renderTile = ({ item }: { item: SubItem }) => (
    <Pressable
      style={({ pressed }) => [
        styles.tile,
        { width: tileWidth },
        pressed && styles.pressed,
      ]}
      onPress={() => handleSelectSubcategory(item.title)}
      accessibilityRole="button"
      accessibilityLabel={`Explore ${item.title}`}
    >
      <View style={[styles.tileIcon, { backgroundColor: item.tint.bg }]}>
        <Ionicons name={item.icon} size={28} color={item.tint.fg} />
      </View>

      <Text style={styles.tileTitle} numberOfLines={2}>
        {item.title}
      </Text>

      {item.count > 0 && (
        <Text style={styles.tileCount}>{item.count} listed</Text>
      )}
    </Pressable>
  );

  /* ============================================================ */
  /* LIST ROW (search mode)                                        */
  /* ============================================================ */

  const renderRow = ({ item }: { item: SubItem }) => (
    <Pressable
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      onPress={() => handleSelectSubcategory(item.title)}
      accessibilityRole="button"
      accessibilityLabel={`Explore ${item.title}`}
    >
      <View style={[styles.rowIcon, { backgroundColor: item.tint.bg }]}>
        <Ionicons name={item.icon} size={22} color={item.tint.fg} />
      </View>

      <View style={styles.rowContent}>
        {renderHighlighted(item.title)}
        <Text style={styles.rowSub}>
          {item.count > 0
            ? `${item.count} businesses in ${category.name}`
            : `in ${category.name}`}
        </Text>
      </View>

      <Ionicons name="chevron-forward" size={18} color={COLORS.muted} />
    </Pressable>
  );

  /* ============================================================ */
  /* LIST HEADER                                                   */
  /* ============================================================ */

  const listHeader = (
    <View>
      {/* POPULAR CHIPS */}
      {!isSearching && popularItems.length >= 3 && (
        <View style={styles.popularWrap}>
          <Text style={styles.sectionTitle}>Popular in {category.name}</Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.chipRow}
          >
            {popularItems.map((item) => (
              <Pressable
                key={item.id}
                style={({ pressed }) => [styles.chip, pressed && styles.pressed]}
                onPress={() => handleSelectSubcategory(item.title)}
              >
                <Ionicons name={item.icon} size={15} color={COLORS.pink} />
                <Text style={styles.chipText}>{item.title}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      )}

      {/* VIEW ALL BANNER */}
      {!isSearching && (
        <Pressable
          style={({ pressed }) => [styles.allBanner, pressed && styles.pressed]}
          onPress={() => handleSelectSubcategory(undefined)}
          accessibilityRole="button"
          accessibilityLabel={`View all businesses in ${category.name}`}
        >
          <View style={styles.allIcon}>
            <Ionicons name="layers-outline" size={24} color={COLORS.white} />
          </View>

          <View style={styles.allContent}>
            <Text style={styles.allTitle}>All in {category.name}</Text>
            <Text style={styles.allSub}>
              {totalBusinessesCount.toLocaleString("en-IN")} businesses
            </Text>
          </View>

          <View style={styles.allCta}>
            <Text style={styles.allCtaText}>View all</Text>
          </View>
        </Pressable>
      )}

      {/* SECTION TITLE */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>
          {isSearching
            ? `${visibleItems.length} result${visibleItems.length === 1 ? "" : "s"} for "${searchQuery.trim()}"`
            : "Browse by service"}
        </Text>
      </View>
    </View>
  );

  /* ============================================================ */
  /* EMPTY STATE                                                   */
  /* ============================================================ */

  const emptyComponent = (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIcon}>
        <Ionicons name="search-outline" size={34} color={COLORS.muted} />
      </View>

      <Text style={styles.emptyTitle}>
        {isSearching ? "No services found" : "No services listed yet"}
      </Text>

      <Text style={styles.emptyDescription}>
        {isSearching
          ? `Nothing in ${category.name} matches "${searchQuery.trim()}". Check the spelling or try a shorter word.`
          : "Check back soon, or view all businesses in this category."}
      </Text>

      <Pressable
        style={styles.primaryBtn}
        onPress={isSearching ? clearSearch : () => handleSelectSubcategory(undefined)}
      >
        <Text style={styles.primaryBtnText}>
          {isSearching ? "Clear search" : `View all in ${category.name}`}
        </Text>
      </Pressable>
    </View>
  );

  /* ============================================================ */
  /* MAIN RENDER                                                   */
  /* ============================================================ */

  return (
    <ScreenWrapper style={{ backgroundColor: COLORS.pink }}>
      {/* BRANDED HEADER + SEARCH */}
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <Pressable
            style={styles.backBtn}
            onPress={handleBack}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <Ionicons name="arrow-back" size={22} color={COLORS.white} />
          </Pressable>

          <View style={styles.headerTitleWrap}>
            <Text style={styles.headerTitle} numberOfLines={1}>
              {category.name}
            </Text>
            <Text style={styles.headerSub}>
              {allItems.length} services ·{" "}
              {totalBusinessesCount.toLocaleString("en-IN")} businesses
            </Text>
          </View>
        </View>

        <View style={styles.searchBox}>
          <Ionicons name="search" size={20} color={COLORS.pink} />

          <TextInput
            style={styles.searchInput}
            placeholder={`Search in ${category.name}`}
            placeholderTextColor={COLORS.muted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoCorrect={false}
            autoCapitalize="none"
            returnKeyType="search"
            clearButtonMode="never"
            underlineColorAndroid="transparent"
          />

          {searchQuery.length > 0 && (
            <Pressable
              onPress={clearSearch}
              hitSlop={8}
              style={styles.clearIcon}
              accessibilityLabel="Clear search"
            >
              <Ionicons name="close-circle" size={20} color={COLORS.muted} />
            </Pressable>
          )}
        </View>
      </View>

      {/* CONTENT: 3-col grid normally, list while searching */}
      <View style={styles.body}>
        <FlatList
          key={isSearching ? "list" : "grid"}
          data={visibleItems}
          keyExtractor={(item) => item.id}
          renderItem={isSearching ? renderRow : renderTile}
          numColumns={isSearching ? 1 : 3}
          columnWrapperStyle={isSearching ? undefined : styles.gridRow}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={listHeader}
          ListEmptyComponent={emptyComponent}
          ListFooterComponent={<View style={{ height: 30 }} />}
        />
      </View>
    </ScreenWrapper>
  );
}

/* ================================================================ */
/* STYLES                                                            */
/* ================================================================ */

const styles = StyleSheet.create({
  /* HEADER */

  header: {
    backgroundColor: COLORS.pink,
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 16,
  },

  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
  },

  backBtn: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.18)",
  },

  headerTitleWrap: {
    flex: 1,
    marginLeft: 12,
  },

  headerTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: COLORS.white,
  },

  headerSub: {
    fontSize: 12,
    color: "rgba(255,255,255,0.85)",
    marginTop: 2,
  },

  /* SEARCH */

  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    height: 48,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: COLORS.white,
    gap: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 4,
  },

  searchInput: {
    flex: 1,
    height: 48,
    fontSize: 14,
    fontWeight: "500",
    color: COLORS.black,
    paddingVertical: 0,
    outlineStyle: "none" as any,
  },

  clearIcon: {
    width: 28,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },

  /* BODY */

  body: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  listContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    flexGrow: 1,
  },

  gridRow: {
    gap: 10,
    marginBottom: 10,
  },

  pressed: {
    opacity: 0.7,
  },

  /* POPULAR CHIPS */

  popularWrap: {
    marginBottom: 16,
  },

  chipRow: {
    gap: 8,
    paddingTop: 10,
    paddingRight: 16,
  },

  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  chipText: {
    fontSize: 12.5,
    fontWeight: "600",
    color: COLORS.black,
  },

  /* VIEW ALL BANNER */

  allBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.pink,
    marginBottom: 20,
  },

  allIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: COLORS.pink,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },

  allContent: {
    flex: 1,
  },

  allTitle: {
    fontSize: 14.5,
    fontWeight: "800",
    color: COLORS.black,
  },

  allSub: {
    fontSize: 12,
    color: COLORS.secondary,
    marginTop: 2,
  },

  allCta: {
    backgroundColor: COLORS.pink,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 18,
  },

  allCtaText: {
    color: COLORS.white,
    fontSize: 12.5,
    fontWeight: "700",
  },

  /* SECTION */

  sectionHeader: {
    marginBottom: 14,
  },

  sectionTitle: {
    fontSize: 15.5,
    fontWeight: "800",
    color: COLORS.black,
  },

  /* GRID TILE */

  tile: {
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  tileIcon: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },

  tileTitle: {
    fontSize: 12.5,
    fontWeight: "700",
    color: COLORS.black,
    textAlign: "center",
    lineHeight: 16,
    minHeight: 32,
  },

  tileCount: {
    fontSize: 10.5,
    color: COLORS.secondary,
    marginTop: 3,
  },

  /* SEARCH ROW */

  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  rowIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },

  rowContent: {
    flex: 1,
  },

  rowTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.black,
  },

  rowTitleMatch: {
    fontWeight: "800",
    color: COLORS.pink,
  },

  rowSub: {
    fontSize: 11.5,
    color: COLORS.secondary,
    marginTop: 3,
  },

  /* EMPTY */

  emptyContainer: {
    alignItems: "center",
    paddingHorizontal: 25,
    paddingVertical: 40,
  },

  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "#EDEDF0",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },

  emptyTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: COLORS.black,
  },

  emptyDescription: {
    fontSize: 12.5,
    color: COLORS.secondary,
    textAlign: "center",
    lineHeight: 19,
    marginTop: 7,
  },

  primaryBtn: {
    backgroundColor: COLORS.pink,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 24,
    marginTop: 18,
  },

  primaryBtnText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: "700",
  },

  /* NOT FOUND */

  notFoundWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    gap: 10,
    backgroundColor: COLORS.background,
  },

  notFoundIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.softPink,
    alignItems: "center",
    justifyContent: "center",
  },

  notFoundTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: COLORS.black,
    marginTop: 5,
  },

  notFoundText: {
    fontSize: 13,
    color: COLORS.secondary,
    textAlign: "center",
  },
});