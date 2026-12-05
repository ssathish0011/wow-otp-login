import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Image,
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { SvgXml } from "react-native-svg";

import ScreenWrapper from "@/shared/components/ScreenWrapper";
import { resolveMediaUrl } from "@/shared/config/config";
import {
  ALL_BUSINESS_LISTINGS,
  BUSINESS_CATEGORIES,
  POPULAR_SEARCH_TERMS,
} from "@/features/business/data/businessListingData";
import type { BusinessCategory } from "@/features/business/types/business.types";
import { fetchBackendCategories } from "@/features/business/services/categoryService";
import { CATEGORY_SVGS } from "@/features/home/data/categoryIcons";

/* ================================================================ */
/* THEME                                                             */
/* ================================================================ */

const UI = {
  text: "#171717",
  secondary: "#77717A",
  muted: "#A49AA1",
  border: "#EEE7EA",
  idleBg: "#F7F5F6",
  softPink: "#FCE7EF",
  primary: "#E91166",
  white: "#FFFFFF",
};

/* ================================================================ */
/* CATEGORY IMAGE                                                    */
/* ================================================================ */

const SVG_RULES: [RegExp, keyof typeof CATEGORY_SVGS][] = [
  [/jewel|gold|silver|diamond|ornament/i, "jewellery"],
  [/makeup|cosmetic|mehendi|henna|nail/i, "makeup"],
  [/hair|salon|barber/i, "salon"],
  [/beauty|skin|facial|spa|wellness|parlou?r/i, "beauty"],
  [/tailor|textile|fabric|stitch|handloom|embroider/i, "textiles"],
  [/fashion|boutique|saree|sari|dress|cloth|apparel|garment/i, "fashion"],
  [/bakery|cake|sweet|dessert|chocolate/i, "bakery"],
  [/organic|farm|fruit|vegetable|grocer/i, "organic"],
  [/food|restaurant|catering|kitchen|snack|pickle|tiffin/i, "food"],
  [/gift|hamper/i, "gifting"],
  [/interior|furniture|home/i, "interior"],
  [/decor|plant|flower|florist|garden/i, "decor"],
  [/educat|school|tuition|training|course|coaching/i, "education"],
  [/photo|video|studio/i, "photography"],
  [/travel|tour|trip/i, "travel"],
  [/doctor|clinic|health|medical|pharma|hospital/i, "healthcare"],
  [/craft|art|handmade|paint/i, "crafts"],
  [/event|wedding|party|planner/i, "events"],
  [/women|entrepreneur|shg|self.?help/i, "women"],
];

const getCategorySvg = (name: string): string => {
  const match = SVG_RULES.find(([re]) => re.test(name));
  return CATEGORY_SVGS[match ? match[1] : "services"];
};

const isImageUri = (val?: string) =>
  typeof val === "string" &&
  (val.startsWith("http://") ||
    val.startsWith("https://") ||
    val.startsWith("data:image") ||
    val.startsWith("/"));

const CategoryImage = ({
  category,
  size,
}: {
  category: BusinessCategory;
  size: number;
}) => {
  if (isImageUri(category.image)) {
    return (
      <Image
        source={{ uri: resolveMediaUrl(category.image) }}
        style={{ width: size, height: size, borderRadius: size * 0.2 }}
        resizeMode="contain"
      />
    );
  }
  if (category.image && category.image.trim().startsWith("<svg")) {
    return <SvgXml xml={category.image} width={size} height={size} />;
  }
  return (
    <SvgXml xml={getCategorySvg(category.name)} width={size} height={size} />
  );
};

/* ================================================================ */
/* HIGHLIGHT MATCHED TEXT                                            */
/* ================================================================ */

const Highlight = ({
  text,
  query,
  style,
}: {
  text: string;
  query: string;
  style: any;
}) => {
  const i = query ? text.toLowerCase().indexOf(query) : -1;
  if (i < 0) {
    return (
      <Text style={style} numberOfLines={1}>
        {text}
      </Text>
    );
  }
  return (
    <Text style={style} numberOfLines={1}>
      {text.slice(0, i)}
      <Text style={styles.highlight}>{text.slice(i, i + query.length)}</Text>
      {text.slice(i + query.length)}
    </Text>
  );
};

/* ================================================================ */
/* CONSTANTS                                                         */
/* ================================================================ */

const PAD = 16;
const MAX_RECENT = 6;
const AVATAR = 48;

/* ================================================================ */
/* SCREEN                                                            */
/* ================================================================ */

export default function SearchScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ q?: string; voice?: string }>();
  const inputRef = useRef<TextInput>(null);

  const [query, setQuery] = useState(params.q || "");
  const [categoriesList, setCategoriesList] =
    useState<BusinessCategory[]>(BUSINESS_CATEGORIES);
  const [recentSearches, setRecentSearches] = useState<string[]>([
    "Bridal Makeup Studio",
    "Silk Sarees Mylapore",
    "Homemade Tiffin",
    "Aari Work Tailoring",
  ]);

  useEffect(() => {
    const timer = setTimeout(() => inputRef.current?.focus(), 200);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    let isMounted = true;
    fetchBackendCategories().then((cats) => {
      if (isMounted && cats.length > 0) setCategoriesList(cats);
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const normalizedQuery = query.trim().toLowerCase();
  const hasQuery = normalizedQuery.length > 0;

  /* ---------- actions ---------- */

  const handleBack = () => {
    Keyboard.dismiss();
    if (router.canGoBack()) router.back();
    else router.replace("/home" as any);
  };

  const handleSelectTerm = (term: string, category?: string) => {
    Keyboard.dismiss();
    const clean = term.trim();
    if (clean) {
      setRecentSearches((prev) =>
        [clean, ...prev.filter((t) => t !== clean)].slice(0, MAX_RECENT)
      );
    }
    router.push({
      pathname: "/businesses" as any,
      params: { query: term, category: category || "" },
    });
  };

  const handleCategoryPress = (category: BusinessCategory) => {
    Keyboard.dismiss();
    router.push({
      pathname: "/businesses",
      params: { category: category.name, sub: "" },
    });
  };

  /* ---------- live suggestions ---------- */

  const liveSuggestions = useMemo(() => {
    if (!hasQuery) return [];
    return ALL_BUSINESS_LISTINGS.filter(
      (b) =>
        b.name.toLowerCase().includes(normalizedQuery) ||
        b.category.toLowerCase().includes(normalizedQuery) ||
        b.subCategory.toLowerCase().includes(normalizedQuery) ||
        b.location.toLowerCase().includes(normalizedQuery) ||
        b.specialities.some((s) => s.toLowerCase().includes(normalizedQuery))
    ).slice(0, 8);
  }, [normalizedQuery, hasQuery]);

  const categorySuggestions = useMemo(() => {
    if (!hasQuery) return [];
    return categoriesList
      .filter(
        (c) =>
          c.name.toLowerCase().includes(normalizedQuery) ||
          (c.subcategories ?? []).some((sub) =>
            sub.toLowerCase().includes(normalizedQuery)
          )
      )
      .slice(0, 4);
  }, [normalizedQuery, hasQuery, categoriesList]);

  /* ============================================================ */
  /* RENDER                                                        */
  /* ============================================================ */

  return (
    <ScreenWrapper style={{ backgroundColor: UI.white }}>
      {/* HEADER: pill search bar */}
      <View style={styles.headerBar}>
        <Pressable
          onPress={handleBack}
          hitSlop={10}
          style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <Ionicons name="chevron-back" size={24} color={UI.text} />
        </Pressable>

        <View style={styles.searchPill}>
          <Ionicons name="search" size={19} color={UI.primary} />
          <TextInput
            ref={inputRef}
            style={styles.input}
            placeholder="Search salon, catering, tailoring..."
            placeholderTextColor={UI.muted}
            selectionColor={UI.primary}
            underlineColorAndroid="transparent"
            value={query}
            onChangeText={setQuery}
            returnKeyType="search"
            autoCorrect={false}
            onSubmitEditing={() => {
              if (hasQuery) handleSelectTerm(query.trim());
            }}
          />
          {hasQuery ? (
            <Pressable
              onPress={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Clear search"
            >
              <Ionicons name="close-circle" size={19} color={UI.muted} />
            </Pressable>
          ) : (
            <Ionicons name="mic" size={20} color={UI.primary} />
          )}
        </View>
      </View>

      {/* BODY */}
      {hasQuery ? (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* "Search for ..." quick action */}
          <Pressable
            style={({ pressed }) => [styles.searchForRow, pressed && styles.pressed]}
            onPress={() => handleSelectTerm(query.trim())}
          >
            <View style={styles.searchForIcon}>
              <Ionicons name="search" size={18} color={UI.white} />
            </View>
            <Text style={styles.searchForText} numberOfLines={1}>
              Search for “{query.trim()}”
            </Text>
            <Ionicons name="arrow-forward" size={18} color={UI.primary} />
          </Pressable>

          {/* Categories */}
          {categorySuggestions.length > 0 && (
            <View style={styles.block}>
              <Text style={styles.blockLabel}>Categories</Text>
              {categorySuggestions.map((cat) => (
                <Pressable
                  key={cat.id}
                  style={({ pressed }) => [styles.row, pressed && styles.pressed]}
                  onPress={() => handleCategoryPress(cat)}
                >
                  <View style={styles.rowCircle}>
                    <CategoryImage category={cat} size={28} />
                  </View>
                  <View style={styles.rowInfo}>
                    <Highlight
                      text={cat.name}
                      query={normalizedQuery}
                      style={styles.rowTitle}
                    />
                    {!!cat.subcategories?.length && (
                      <Text style={styles.rowMeta} numberOfLines={1}>
                        {cat.subcategories.length}{" "}
                        {cat.subcategories.length === 1 ? "service" : "services"}
                      </Text>
                    )}
                  </View>
                  <Ionicons name="chevron-forward" size={16} color={UI.muted} />
                </Pressable>
              ))}
            </View>
          )}

          {/* Businesses */}
          <View style={styles.block}>
            <Text style={styles.blockLabel}>Businesses</Text>
            {liveSuggestions.length > 0 ? (
              liveSuggestions.map((biz) => (
                <Pressable
                  key={biz.id}
                  style={({ pressed }) => [styles.row, pressed && styles.pressed]}
                  onPress={() => {
                    Keyboard.dismiss();
                    router.push(`/business/${biz.id}` as any);
                  }}
                >
                  <View style={styles.rowCircle}>
                    <Ionicons
                      name="storefront-outline"
                      size={20}
                      color={UI.secondary}
                    />
                  </View>
                  <View style={styles.rowInfo}>
                    <Highlight
                      text={biz.name}
                      query={normalizedQuery}
                      style={styles.rowTitle}
                    />
                    <Text style={styles.rowMeta} numberOfLines={1}>
                      {biz.category} • {biz.location}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color={UI.muted} />
                </Pressable>
              ))
            ) : (
              <Text style={styles.noMatchText}>
                No matching businesses. Tap “Search for” above to see all
                listings.
              </Text>
            )}
          </View>
        </ScrollView>
      ) : (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* RECENT: list rows */}
          {recentSearches.length > 0 && (
            <View style={styles.block}>
              <View style={styles.blockHeader}>
                <Text style={styles.blockTitle}>Recent</Text>
                <Pressable onPress={() => setRecentSearches([])} hitSlop={8}>
                  <Text style={styles.clearAllText}>Clear all</Text>
                </Pressable>
              </View>

              {recentSearches.map((term) => (
                <View key={term} style={styles.recentRow}>
                  <Pressable
                    style={({ pressed }) => [
                      styles.recentMain,
                      pressed && styles.pressed,
                    ]}
                    onPress={() => handleSelectTerm(term)}
                  >
                    <Ionicons name="time-outline" size={19} color={UI.muted} />
                    <Text style={styles.recentText} numberOfLines={1}>
                      {term}
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() =>
                      setRecentSearches((prev) => prev.filter((t) => t !== term))
                    }
                    hitSlop={10}
                    accessibilityLabel={`Remove ${term}`}
                  >
                    <Ionicons name="close" size={18} color={UI.muted} />
                  </Pressable>
                </View>
              ))}
            </View>
          )}

          {/* TRENDING: soft pink card */}
          <View style={styles.trendingCard}>
            <View style={styles.trendingHeader}>
              <Ionicons name="flame" size={19} color={UI.primary} />
              <Text style={styles.blockTitle}>Trending now</Text>
            </View>
            <View style={styles.chipsWrap}>
              {POPULAR_SEARCH_TERMS.map((term) => (
                <Pressable
                  key={term}
                  style={({ pressed }) => [styles.chip, pressed && styles.pressed]}
                  onPress={() => handleSelectTerm(term)}
                >
                  <Text style={styles.chipText}>{term}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* BROWSE: image + text pills */}
          <View style={styles.browseWrap}>
            <View style={styles.blockHeader}>
              <Text style={styles.blockTitle}>Browse by category</Text>
              <Pressable onPress={() => router.push("/categories")} hitSlop={8}>
                <Text style={styles.clearAllText}>See all</Text>
              </Pressable>
            </View>

            <View style={styles.pillWrap}>
              {categoriesList.map((cat) => (
                <Pressable
                  key={cat.id}
                  style={({ pressed }) => [styles.catPill, pressed && styles.pressed]}
                  onPress={() => handleCategoryPress(cat)}
                  accessibilityRole="button"
                  accessibilityLabel={`Open ${cat.name}`}
                >
                  <View style={styles.catPillIcon}>
                    <CategoryImage category={cat} size={26} />
                  </View>
                  <Text style={styles.catPillText} numberOfLines={1}>
                    {cat.name}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        </ScrollView>
      )}
    </ScreenWrapper>
  );
}

/* ================================================================ */
/* STYLES                                                            */
/* ================================================================ */

const styles = StyleSheet.create({
  pressed: { opacity: 0.6 },

  /* HEADER */
  headerBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: PAD,
    paddingVertical: 10,
    gap: 10,
    backgroundColor: UI.white,
  },
  backButton: {
    width: 32,
    height: 44,
    justifyContent: "center",
  },
  searchPill: {
    flex: 1,
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
    borderRadius: 26,
    borderWidth: 1.5,
    borderColor: UI.primary,
    backgroundColor: UI.white,
    shadowColor: UI.primary,
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  input: {
    flex: 1,
    height: "100%",
    paddingVertical: 0,
    fontSize: 15,
    fontWeight: "500",
    color: UI.text,
  },

  /* SCROLL */
  scroll: { flex: 1 },
  scrollContent: {
    paddingTop: 8,
    paddingBottom: 40,
  },

  /* BLOCKS */
  block: {
    paddingHorizontal: PAD,
    marginBottom: 22,
  },
  blockHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  blockTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: UI.text,
    letterSpacing: -0.2,
  },
  blockLabel: {
    fontSize: 12,
    fontWeight: "800",
    color: UI.muted,
    textTransform: "uppercase",
    letterSpacing: 0.7,
    marginBottom: 6,
  },
  clearAllText: {
    fontSize: 13,
    fontWeight: "700",
    color: UI.primary,
  },

  /* RECENT */
  recentRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: UI.border,
  },
  recentMain: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginRight: 12,
  },
  recentText: {
    flex: 1,
    fontSize: 14.5,
    fontWeight: "500",
    color: UI.text,
  },

  /* TRENDING */
  trendingCard: {
    marginHorizontal: PAD,
    marginBottom: 24,
    padding: 14,
    borderRadius: 18,
    backgroundColor: UI.softPink,
  },
  trendingHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 12,
  },
  chipsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    backgroundColor: UI.white,
    borderRadius: 20,
    paddingHorizontal: 13,
    paddingVertical: 8,
  },
  chipText: {
    fontSize: 13,
    fontWeight: "700",
    color: UI.primary,
  },
  /* SEARCH RESULTS */
  highlight: {
    color: UI.primary,
    fontWeight: "800",
  },
  searchForRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginHorizontal: PAD,
    marginBottom: 20,
    padding: 12,
    borderRadius: 16,
    backgroundColor: UI.softPink,
  },
  searchForIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: UI.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  searchForText: {
    flex: 1,
    fontSize: 14.5,
    fontWeight: "700",
    color: UI.text,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: UI.border,
  },
  rowCircle: {
    width: AVATAR,
    height: AVATAR,
    borderRadius: AVATAR / 2,
    backgroundColor: UI.idleBg,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  rowInfo: {
    flex: 1,
    gap: 3,
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: UI.text,
  },
  rowMeta: {
    fontSize: 12.5,
    color: UI.secondary,
  },
  noMatchText: {
    paddingVertical: 20,
    fontSize: 13.5,
    lineHeight: 20,
    textAlign: "center",
    color: UI.secondary,
  },

  /* BROWSE PILLS */
  browseWrap: {
    paddingHorizontal: PAD,
    marginBottom: 10,
  },
  pillWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  catPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    maxWidth: "100%",
    paddingLeft: 6,
    paddingRight: 14,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: UI.idleBg,
    borderWidth: 1,
    borderColor: UI.border,
  },
  catPillIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: UI.white,
    alignItems: "center",
    justifyContent: "center",
  },
  catPillText: {
    flexShrink: 1,
    fontSize: 13,
    fontWeight: "700",
    color: UI.text,
  },
});