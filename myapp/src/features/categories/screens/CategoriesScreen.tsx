import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";

import {
  ActivityIndicator,
  Animated,
  Easing,
  Image,
  Keyboard,
  LayoutAnimation,
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  UIManager,
  useWindowDimensions,
  View,
} from "react-native";

import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SvgXml } from "react-native-svg";
import { Ionicons } from "@expo/vector-icons";

import { resolveMediaUrl } from "@/shared/config/config";
import type { BusinessCategory } from "@/features/business/types/business.types";
import { fetchBackendCategories } from "@/features/business/services/categoryService";

if (
  Platform.OS === "android" &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

/* ================================================================ */
/* THEME                                                             */
/* ================================================================ */

const COLORS = {
  primary: "#E91166",
  softPink: "#FCE7EF",
  background: "#F7F5F6",
  white: "#FFFFFF",
  text: "#171717",
  secondary: "#77717A",
  muted: "#A49AA1",
  border: "#EEE7EA",
  searchIdle: "#F3F0F2",
};

const isImageUri = (val?: string) =>
  typeof val === "string" &&
  (val.startsWith("http://") ||
    val.startsWith("https://") ||
    val.startsWith("data:image") ||
    val.startsWith("/"));

const renderCategoryIcon = (category: BusinessCategory, size: number) => {
  if (isImageUri(category.image)) {
    return (
      <Image
        source={{ uri: resolveMediaUrl(category.image) }}
        style={{ width: size, height: size, borderRadius: size * 0.15 }}
        resizeMode="cover"
      />
    );
  }
  if (category.image && category.image.trim().startsWith("<svg")) {
    return <SvgXml xml={category.image} width={size} height={size} />;
  }
  return (
    <Ionicons
      name={category.iconName || "grid-outline"}
      size={size * 0.65}
      color={COLORS.primary}
    />
  );
};

/* ================================================================ */
/* SMALL ANIMATED HELPERS                                            */
/* ================================================================ */

/* Springy press-scale wrapper (native driver => 60fps) */
const PressScale = ({
  children,
  onPress,
  style,
  to = 0.94,
  ...rest
}: {
  children: React.ReactNode;
  onPress: () => void;
  style?: any;
  to?: number;
  accessibilityRole?: "button";
  accessibilityLabel?: string;
}) => {
  const scale = useRef(new Animated.Value(1)).current;

  const animate = (value: number) =>
    Animated.spring(scale, {
      toValue: value,
      speed: 40,
      bounciness: 6,
      useNativeDriver: true,
    }).start();

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => animate(to)}
      onPressOut={() => animate(1)}
      {...rest}
    >
      <Animated.View style={[style, { transform: [{ scale }] }]}>
        {children}
      </Animated.View>
    </Pressable>
  );
};

/* Soft fade + rise when an item first appears */
const FadeIn = ({
  children,
  index = 0,
}:
  {
    children: React.ReactNode;
    index?: number;
  }) => {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: 1,
      duration: 320,
      delay: Math.min(index, 6) * 45,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [anim, index]);

  return (
    <Animated.View
      style={{
        opacity: anim,
        transform: [
          {
            translateY: anim.interpolate({
              inputRange: [0, 1],
              outputRange: [14, 0],
            }),
          },
        ],
      }}
    >
      {children}
    </Animated.View>
  );
};

/* ================================================================ */
/* CONSTANTS                                                         */
/* ================================================================ */

const MAX_CHIPS = 5;
const COLS = 5;
const PAD = 10;
const GAP = 10;

/* ================================================================ */
/* SCREEN                                                            */
/* ================================================================ */

export default function CategoriesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  const inputRef = useRef<TextInput>(null);

  const [categoriesList, setCategoriesList] = useState<BusinessCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [focused, setFocused] = useState(false);

  /* animation values */
  const scrollY = useRef(new Animated.Value(0)).current;
  const focusAnim = useRef(new Animated.Value(0)).current;
  const hintOpacity = useRef(new Animated.Value(1)).current;
  const hintShift = useRef(new Animated.Value(0)).current;
  const [hintIndex, setHintIndex] = useState(0);

  useEffect(() => {
    let isMounted = true;

    fetchBackendCategories()
      .then((cats) => {
        if (isMounted && cats.length > 0) {
          setCategoriesList(cats);
        }
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const isSearching = normalizedQuery.length > 0;

  /* smooth layout change when switching between browse <-> search */
  useEffect(() => {
    LayoutAnimation.configureNext(
      LayoutAnimation.create(220, "easeInEaseOut", "opacity")
    );
  }, [isSearching]);

  /* ---------- rotating placeholder ("Search for 'Boutique'") ---------- */

  const hints = useMemo(() => {
    const names = categoriesList.slice(0, 6).map((c) => c.name);
    return names.length > 0 ? names : ["Boutique", "Bakery", "Beauty"];
  }, [categoriesList]);

  useEffect(() => {
    if (isSearching) return;

    const timer = setInterval(() => {
      Animated.parallel([
        Animated.timing(hintOpacity, {
          toValue: 0,
          duration: 180,
          useNativeDriver: true,
        }),
        Animated.timing(hintShift, {
          toValue: -10,
          duration: 180,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setHintIndex((i) => (i + 1) % hints.length);
        hintShift.setValue(10);
        Animated.parallel([
          Animated.timing(hintOpacity, {
            toValue: 1,
            duration: 220,
            useNativeDriver: true,
          }),
          Animated.timing(hintShift, {
            toValue: 0,
            duration: 220,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
        ]).start();
      });
    }, 2600);

    return () => clearInterval(timer);
  }, [isSearching, hints.length, hintOpacity, hintShift]);

  /* ---------- focus animation ---------- */

  const animateFocus = useCallback(
    (to: 0 | 1) => {
      Animated.timing(focusAnim, {
        toValue: to,
        duration: 240,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false, // animates colour + width
      }).start();
    },
    [focusAnim]
  );

  const handleFocus = () => {
    setFocused(true);
    animateFocus(1);
  };

  const handleBlur = () => {
    setFocused(false);
    if (!searchQuery) animateFocus(0);
  };

  const handleCancel = () => {
    setSearchQuery("");
    setFocused(false);
    inputRef.current?.blur();
    Keyboard.dismiss();
    animateFocus(0);
  };

  const handleBack = () => {
    Keyboard.dismiss();
    if (router.canGoBack()) router.back();
  };

  const clearText = () => {
    setSearchQuery("");
    inputRef.current?.focus();
  };

  /* ---------- grid maths (5 compact columns) ---------- */

  const tileWidth = Math.floor((width - PAD * 2 - GAP * (COLS - 1)) / COLS);

  /* ---------- search ---------- */

  const filteredCategories = useMemo(() => {
    if (!normalizedQuery) return categoriesList;

    return categoriesList
      .map((category) => {
        if (category.name.toLowerCase().includes(normalizedQuery)) {
          return category;
        }

        const matchingSubcategories =
          category.subcategories?.filter((sub) =>
            sub.toLowerCase().includes(normalizedQuery)
          ) ?? [];

        if (matchingSubcategories.length > 0) {
          return { ...category, subcategories: matchingSubcategories };
        }

        return null;
      })
      .filter((category): category is BusinessCategory => category !== null);
  }, [normalizedQuery, categoriesList]);

  /* ---------- navigation ---------- */

  const handleCategoryPress = (category: BusinessCategory) => {
    Keyboard.dismiss();
    router.push({
      pathname: "/businesses",
      params: { category: category.name, sub: "" },
    });
  };

  const handleSubcategoryPress = (
    category: BusinessCategory,
    subcategory: string
  ) => {
    Keyboard.dismiss();
    router.push({
      pathname: "/businesses",
      params: { category: category.name, sub: subcategory },
    });
  };

  /* ---------- animated header interpolations ---------- */

  const headerShadow = scrollY.interpolate({
    inputRange: [0, 40],
    outputRange: [0, 0.1],
    extrapolate: "clamp",
  });

  const searchBorder = focusAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [COLORS.searchIdle, COLORS.primary],
  });

  const searchBg = focusAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [COLORS.searchIdle, COLORS.white],
  });

  const searchShadow = focusAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 0.16],
  });

  /* ============================================================ */
  /* CATEGORY GRID                                                 */
  /* ============================================================ */

  const renderGrid = () => (
    <View style={styles.gridSection}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Browse categories</Text>
        <Text style={styles.sectionMeta}>{categoriesList.length} total</Text>
      </View>

      <View style={styles.grid}>
        {categoriesList.map((category, index) => (
          <FadeIn key={category.id} index={index}>
            <PressScale
              style={[styles.tile, { width: tileWidth }]}
              onPress={() => handleCategoryPress(category)}
              accessibilityRole="button"
              accessibilityLabel={`Open ${category.name}`}
            >
              <View
                style={[
                  styles.tileIcon,
                  { width: tileWidth, height: tileWidth },
                ]}
              >
                {renderCategoryIcon(category, tileWidth * 0.75)}
              </View>

              <Text style={styles.tileLabel} numberOfLines={2}>
                {category.name}
              </Text>
            </PressScale>
          </FadeIn>
        ))}
      </View>
    </View>
  );

  /* ============================================================ */
  /* CATEGORY SECTION (services as chips)                          */
  /* ============================================================ */

  const renderCategorySection = (category: BusinessCategory, index: number) => {
    const subcategories = category.subcategories ?? [];
    const visible = isSearching
      ? subcategories
      : subcategories.slice(0, MAX_CHIPS);
    const hiddenCount = subcategories.length - visible.length;

    return (
      <FadeIn key={category.id} index={index}>
        <View style={styles.card}>
          <Pressable
            style={styles.cardHeader}
            onPress={() => handleCategoryPress(category)}
            accessibilityRole="button"
            accessibilityLabel={`View all in ${category.name}`}
          >
            <View style={styles.cardIcon}>
              {renderCategoryIcon(category, 40)}
            </View>

            <View style={styles.cardHeaderText}>
              <Text style={styles.cardTitle} numberOfLines={1}>
                {category.name}
              </Text>
              <Text style={styles.cardSubtitle}>
                {subcategories.length} services
              </Text>
            </View>

            <View style={styles.viewAll}>
              <Text style={styles.viewAllText}>View all</Text>
              <Ionicons
                name="chevron-forward"
                size={14}
                color={COLORS.primary}
              />
            </View>
          </Pressable>

          {visible.length > 0 && (
            <View style={styles.chipWrap}>
              {visible.map((subcategory, i) => (
                <PressScale
                  key={`${category.id}-${subcategory}-${i}`}
                  to={0.95}
                  style={styles.chip}
                  onPress={() => handleSubcategoryPress(category, subcategory)}
                >
                  <Text style={styles.chipText} numberOfLines={1}>
                    {subcategory}
                  </Text>
                </PressScale>
              ))}

              {hiddenCount > 0 && (
                <PressScale
                  to={0.95}
                  style={styles.moreChip}
                  onPress={() => handleCategoryPress(category)}
                >
                  <Text style={styles.moreChipText}>+{hiddenCount} more</Text>
                </PressScale>
              )}
            </View>
          )}
        </View>
      </FadeIn>
    );
  };

  /* ============================================================ */
  /* RENDER                                                        */
  /* ============================================================ */

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" />

      {/* HEADER */}
      <Animated.View
        style={[
          styles.header,
          {
            paddingTop: Math.max(insets.top, 10) + 8,
            shadowOpacity: headerShadow,
          },
        ]}
      >
        {/* SEARCH ROW */}
        <View style={styles.searchRow}>
          <PressScale
            onPress={handleBack}
            to={0.88}
            style={styles.backBtn}
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <Ionicons name="chevron-back" size={22} color={COLORS.text} />
          </PressScale>

          <Animated.View
            style={[
              styles.searchBox,
              {
                backgroundColor: searchBg,
                borderColor: searchBorder,
                shadowOpacity: searchShadow,
              },
            ]}
          >
            <Ionicons
              name="search"
              size={19}
              color={focused ? COLORS.primary : COLORS.secondary}
            />

            <View style={styles.inputWrap}>
              <TextInput
                ref={inputRef}
                style={styles.searchInput}
                value={searchQuery}
                onChangeText={setSearchQuery}
                onFocus={handleFocus}
                onBlur={handleBlur}
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="search"
                underlineColorAndroid="transparent"
                selectionColor={COLORS.primary}
              />

              {/* rotating hint, only while empty */}
              {searchQuery.length === 0 && (
                <Animated.View
                  pointerEvents="none"
                  style={[
                    styles.hintWrap,
                    {
                      opacity: hintOpacity,
                      transform: [{ translateY: hintShift }],
                    },
                  ]}
                >
                  <Text style={styles.hintText} numberOfLines={1}>
                    Search for “{hints[hintIndex % hints.length]}”
                  </Text>
                </Animated.View>
              )}
            </View>

            {searchQuery.length > 0 && (
              <Pressable
                onPress={clearText}
                hitSlop={10}
                accessibilityLabel="Clear search text"
              >
                <Ionicons name="close-circle" size={18} color={COLORS.muted} />
              </Pressable>
            )}
          </Animated.View>

        </View>
      </Animated.View>

      {/* CONTENT */}
      <Animated.ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: 28 + insets.bottom },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        scrollEventThrottle={16}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false }
        )}
      >
        {loading ? (
          <View style={{ paddingVertical: 60, alignItems: "center" }}>
            <ActivityIndicator size="large" color={COLORS.primary} />
          </View>
        ) : (
          <>
            {!isSearching && renderGrid()}

            {filteredCategories.length > 0 ? (
              <>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>
                    {isSearching
                      ? `${filteredCategories.length} result${filteredCategories.length === 1 ? "" : "s"
                      } found`
                      : "Popular services"}
                  </Text>
                </View>

                {filteredCategories.map(renderCategorySection)}
              </>
            ) : (
              <FadeIn>
                <View style={styles.emptyState}>
                  <View style={styles.emptyIcon}>
                    <Ionicons
                      name="search-outline"
                      size={32}
                      color={COLORS.primary}
                    />
                  </View>

                  <Text style={styles.emptyTitle}>No categories found</Text>

                  <Text style={styles.emptyDescription}>
                    Nothing matches "{searchQuery.trim()}". Check the spelling or
                    try a shorter word.
                  </Text>

                  <Pressable style={styles.clearButton} onPress={handleCancel}>
                    <Text style={styles.clearButtonText}>Clear search</Text>
                  </Pressable>
                </View>
              </FadeIn>
            )}
          </>
        )}
      </Animated.ScrollView>
    </View>
  );
}
/* ================================================================ */
/* STYLES                                                            */
/* ================================================================ */

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  /* HEADER */

  header: {
    backgroundColor: COLORS.white,
    paddingHorizontal: PAD,
    paddingBottom: 14,
    zIndex: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
    elevation: 4,
  },

  /* SEARCH */

  searchRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  backBtn: {
    width: 42,
    height: 42,
    marginRight: 8,
    borderRadius: 21,
    backgroundColor: COLORS.background,
    alignItems: "center",
    justifyContent: "center",
  },

  searchBox: {
    flex: 1,
    height: 50,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
    elevation: 0,
  },

  inputWrap: {
    flex: 1,
    height: 48,
    justifyContent: "center",
  },

  searchInput: {
    height: 48,
    paddingVertical: 0,
    fontSize: 15,
    fontWeight: "500",
    color: COLORS.text,
    ...(Platform.OS === "web" ? ({ outlineStyle: "none" } as any) : {}),
  },

  hintWrap: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    justifyContent: "center",
  },

  hintText: {
    fontSize: 15,
    color: COLORS.muted,
    fontWeight: "500",
  },

  /* SCROLL */

  scrollView: {
    flex: 1,
  },

  scrollContent: {
    paddingHorizontal: PAD,
    paddingTop: 13,
  },

  /* SECTION HEADINGS */

  sectionHeader: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    marginBottom: 14,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: COLORS.text,
    letterSpacing: -0.2,
  },

  sectionMeta: {
    fontSize: 13,
    color: COLORS.secondary,
  },

  /* GRID */

  gridSection: {
    marginBottom: 22,
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    columnGap: GAP,
    rowGap: 16,
  },

  tile: {
    alignItems: "center",
  },

  tileIcon: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.white,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 0,
    overflow: "hidden",
  },

  tileLabel: {
    marginTop: 7,
    fontSize: 11.5,
    lineHeight: 14,
    minHeight: 28, // keeps 1-line and 2-line labels aligned across rows
    fontWeight: "600",
    color: COLORS.text,
    textAlign: "center",
  },

  /* CATEGORY CARD */

  card: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    marginBottom: 12,
  },

  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  cardIcon: {
    width: 55,
    height: 55,
    borderRadius: 10,
    backgroundColor: COLORS.background,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },

  cardHeaderText: {
    flex: 1,
  },

  cardTitle: {
    fontSize: 15.5,
    fontWeight: "800",
    color: COLORS.text,
  },

  cardSubtitle: {
    fontSize: 12.5,
    color: COLORS.secondary,
    marginTop: 3,
  },

  viewAll: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    paddingVertical: 6,
    paddingLeft: 6,
  },

  viewAllText: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.primary,
  },

  /* CHIPS */

  chipWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },

  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    maxWidth: "100%",
  },

  chipText: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.text,
  },

  moreChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.softPink,
  },

  moreChipText: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.primary,
  },

  /* EMPTY */

  emptyState: {
    alignItems: "center",
    paddingVertical: 60,
    paddingHorizontal: 25,
  },

  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 24,
    backgroundColor: COLORS.softPink,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 15,
  },

  emptyTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: COLORS.text,
  },

  emptyDescription: {
    fontSize: 14,
    lineHeight: 21,
    color: COLORS.secondary,
    marginTop: 8,
    textAlign: "center",
  },

  clearButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 24,
    paddingHorizontal: 24,
    paddingVertical: 12,
    marginTop: 18,
  },

  clearButtonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "700",
  },
});