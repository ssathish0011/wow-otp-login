import React, { useEffect, useState } from "react";

import {
  Image,
  ImageSourcePropType,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import API from "@/_duplicates/api/api";
import { resolveMediaUrl } from "@/shared/config/config";
import { COLORS } from "@/shared/theme/colors";
import { TrendingItem } from "../types/home.types";

// ======================================
// LOCAL IMAGES
// ======================================

import gift from "../../../../assets/trending/gift.jpg";
import saree from "../../../../assets/trending/saree.jpg";
import food from "../../../../assets/trending/home-food.jpg";
import cafe from "../../../../assets/trending/home-food.jpg";
import house from "../../../../assets/trending/home-food.jpg";
import repair from "../../../../assets/trending/home-food.jpg";

// ======================================
// PROPS
// ======================================

interface TrendingNowSectionProps {
  items?: TrendingItem[];
  onViewMore?: () => void;
  onSelectItem?: (item: TrendingItem) => void;
}

// ======================================
// CONSTANTS  (change these to resize)
// ======================================

const FORCE_LOCAL_IMAGES = false;

const SIDE_PADDING = 12;
const CARD_PADDING = 0;
const GAP = 15;
const ROW_GAP = 14;
const COLUMNS = 3; // grid columns
const SLIDER_COLUMNS = 2; // slider spans only 2 columns
const RADIUS = 18;

const TITLE_HEIGHT = 15;
const TITLE_MARGIN = 7;

const SLIDER_SLIDES = 3; // items 1-3 slide in the banner
const SMALL_BESIDE = 1; // 1 tile in the 3rd column beside the slider
const SMALL_BELOW = 6; // small tiles below (3 per row)
const TOTAL_NEEDED = SLIDER_SLIDES + SMALL_BESIDE + SMALL_BELOW; // 10
const SLIDER_INTERVAL = 3500;

const SAMPLE_ITEMS: TrendingItem[] = [
  { id: "t1", title: "Fashion & Jewellery", imageUrl: gift },
  { id: "t2", title: "Beauty & Wellness", imageUrl: saree },
  { id: "t3", title: "Food & Restaurants", imageUrl: food },
  { id: "t4", title: "Salon & Spa", imageUrl: saree },
  { id: "t5", title: "Gifts", imageUrl: gift },
  { id: "t6", title: "Groceries", imageUrl: food },
  { id: "t7", title: "Events & Venues", imageUrl: cafe },
  { id: "t8", title: "Real Estate", imageUrl: house },
  { id: "t9", title: "Repair Services", imageUrl: repair },
  { id: "t10", title: "Cafes", imageUrl: cafe },
];

// ======================================
// IMAGE HELPER
// ======================================

const getImageSource = (src?: any): ImageSourcePropType => {
  if (!src) return gift;

  if (typeof src === "string") {
    const resolved = resolveMediaUrl(src.trim());
    if (!resolved) return gift;

    if (!/^(https?:|file:|data:)/.test(resolved)) return gift;

    return { uri: resolved };
  }

  if (typeof src === "object" && !Array.isArray(src) && "uri" in src) {
    if (!src.uri) return gift;
  }

  return src as ImageSourcePropType;
};

const cleanTitle = (title: string) => title.replace(/\n/g, " ");

// ======================================
// SLIDER (horizontal banner, 2 columns wide)
// ======================================

function SliderTile({
  items,
  width,
  height,
  onPress,
  onExploreMore,
}: {
  items: TrendingItem[];
  width: number;
  height: number;
  onPress?: (item: TrendingItem) => void;
  onExploreMore?: () => void;
}) {
  const [active, setActive] = useState(0);
  const [failed, setFailed] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setActive(0);
  }, [items.length]);

  useEffect(() => {
    if (items.length < 2) return;
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % items.length);
    }, SLIDER_INTERVAL);
    return () => clearInterval(timer);
  }, [items.length]);

  const current = items[active];
  if (!current) return null;

  const source =
    FORCE_LOCAL_IMAGES || failed[current.id] || !current.imageUrl
      ? gift
      : getImageSource(current.imageUrl);

  return (
    <Pressable
      onPress={() => onPress?.(current)}
      style={({ pressed }) => [
        styles.tile,
        { width, height },
        pressed && styles.pressed,
      ]}
      accessibilityRole="button"
      accessibilityLabel={cleanTitle(current.title)}
    >
      <Image
        source={source}
        style={[styles.fill, { width, height }]}
        resizeMode="cover"
        onError={() => setFailed((p) => ({ ...p, [current.id]: true }))}
      />

      <View pointerEvents="none" style={styles.shade} />

      {/* Explore More button (bottom-left) */}
      <Pressable
        onPress={onExploreMore}
        style={({ pressed }) => [
          styles.exploreBtn,
          pressed && styles.exploreBtnPressed,
        ]}
        accessibilityRole="button"
        accessibilityLabel="Explore more categories"
        hitSlop={6}
      >
        <Text style={styles.exploreText}>Explore More</Text>
        <Ionicons name="chevron-forward" size={12} color="#FFFFFF" />
      </Pressable>

      {items.length > 1 && (
        <View style={styles.dots}>
          {items.map((s, i) => (
            <Pressable
              key={`${s.id}-${i}`}
              hitSlop={8}
              onPress={() => setActive(i)}
              accessibilityRole="button"
              accessibilityLabel={`Show slide ${i + 1}`}
            >
              <View style={[styles.dot, i === active && styles.dotActive]} />
            </Pressable>
          ))}
        </View>
      )}
    </Pressable>
  );
}

// ======================================
// SMALL TILE (same size everywhere)
// ======================================

function CategoryTile({
  item,
  size,
  onPress,
}: {
  item: TrendingItem;
  size: number;
  onPress?: (item: TrendingItem) => void;
}) {
  const [failed, setFailed] = useState(false);

  const source =
    FORCE_LOCAL_IMAGES || failed || !item.imageUrl
      ? gift
      : getImageSource(item.imageUrl);

  return (
    <Pressable
      onPress={() => onPress?.(item)}
      style={({ pressed }) => [{ width: size }, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={cleanTitle(item.title)}
    >
      <View style={[styles.tile, { width: size, height: size }]}>
        <Image
          source={source}
          style={{ width: size, height: size }}
          resizeMode="cover"
          onError={() => setFailed(true)}
        />
      </View>

      <Text style={styles.tileTitle} numberOfLines={2}>
        {cleanTitle(item.title)}
      </Text>
    </Pressable>
  );
}

// ======================================
// MAIN SECTION
// ======================================

export default function TrendingNowSection({
  items,
  onViewMore,
  onSelectItem,
}: TrendingNowSectionProps) {
  const { width } = useWindowDimensions();
  const [leftItems, setLeftItems] = useState<TrendingItem[]>([]);
  const [rightItems, setRightItems] = useState<TrendingItem[]>([]);

  useEffect(() => {
    let isMounted = true;
    const fetchMoreCategories = async () => {
      try {
        const [moreRes, promoRes] = await Promise.allSettled([
          API.get("/more-categories"),
          API.get("/promo-banners"),
        ]);

        const mapMoreItem = (c: any, idx: number): TrendingItem => ({
          id: c._id || String(idx),
          title: c.name || "",
          imageUrl: c._id
            ? resolveMediaUrl(`/api/more-categories/image/${c._id}`)
            : resolveMediaUrl(c.image),
        });

        if (isMounted) {
          if (promoRes.status === "fulfilled") {
            const rawPromo =
              promoRes.value.data?.banners ||
              promoRes.value.data?.promoBanners ||
              promoRes.value.data?.data ||
              [];
            if (Array.isArray(rawPromo) && rawPromo.length > 0) {
              const list = rawPromo.filter(
                (b: any) =>
                  b.placement === "explore_horizontal" ||
                  b.slot === "explore_horizontal" ||
                  b.bannerSlot === "explore_horizontal"
              );
              setLeftItems(
                list.map((b: any, idx: number) => ({
                  id: b._id || String(idx),
                  title: b.title || "Explore Categories",
                  imageUrl: b.image
                    ? resolveMediaUrl(b.image)
                    : b._id
                      ? resolveMediaUrl(`/api/promo-banners/image/${b._id}`)
                      : "",
                }))
              );
            }
          }

          if (moreRes.status === "fulfilled") {
            const rightList = moreRes.value.data?.right;
            if (Array.isArray(rightList) && rightList.length > 0) {
              setRightItems(rightList.map(mapMoreItem));
            }
          }
        }
      } catch (err) {
        console.error("TrendingNowSection fetch error:", err);
      }
    };
    fetchMoreCategories();
    return () => {
      isMounted = false;
    };
  }, []);

  const fallbackItems = items ?? [];
  const fallbackData: TrendingItem[] =
    fallbackItems.length >= TOTAL_NEEDED
      ? fallbackItems
      : [
        ...fallbackItems,
        ...SAMPLE_ITEMS.filter(
          (s) => !fallbackItems.some((a) => a.title === s.title)
        ),
      ].slice(0, TOTAL_NEEDED);

  // Sizes: every small tile is exactly the same
  const innerWidth = width - SIDE_PADDING * 2 - CARD_PADDING * 2;
  const tileSize = Math.floor((innerWidth - GAP * (COLUMNS - 1)) / COLUMNS);

  const rowHeight = tileSize + TITLE_MARGIN + TITLE_HEIGHT; // one small row
  const sliderWidth = tileSize * SLIDER_COLUMNS + GAP * (SLIDER_COLUMNS - 1); // 2 columns wide
  const sliderHeight = rowHeight; // 1 row tall -> horizontal shape

  // Data split
  const sliderItems =
    leftItems.length > 0 ? leftItems : fallbackData.slice(0, SLIDER_SLIDES);
  const besideItems =
    rightItems.length > 0
      ? rightItems.slice(0, SMALL_BESIDE)
      : fallbackData.slice(SLIDER_SLIDES, SLIDER_SLIDES + SMALL_BESIDE);
  const belowItems =
    rightItems.length > 0
      ? rightItems.slice(SMALL_BESIDE, SMALL_BESIDE + SMALL_BELOW)
      : fallbackData.slice(
        SLIDER_SLIDES + SMALL_BESIDE,
        SLIDER_SLIDES + SMALL_BESIDE + SMALL_BELOW
      );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.headerRow}>
        <Text style={styles.title} numberOfLines={1}>
          Explore Business Categories
        </Text>

        <Pressable
          style={({ pressed }) => [styles.viewAllBtn, pressed && styles.pressed]}
          onPress={onViewMore}
          accessibilityRole="button"
          accessibilityLabel="View all categories"
        >
          <Text style={styles.viewAllText}>View All</Text>
          <Ionicons name="chevron-forward" size={14} color={COLORS.brand} />
        </Pressable>
      </View>

      <View style={styles.card}>
        {/* Row 1: horizontal slider (2 cols) + 1 tile in the 3rd column */}
        <View style={styles.topRow}>
          <SliderTile
            items={sliderItems}
            width={sliderWidth}
            height={sliderHeight}
            onPress={onSelectItem}
            onExploreMore={onViewMore}
          />

          {besideItems.map((item, index) => (
            <CategoryTile
              key={`${item.id}-${index}`}
              item={item}
              size={tileSize}
              onPress={onSelectItem}
            />
          ))}
        </View>

        {/* Row 2+: small tiles, 3 per row */}
        <View style={styles.bottomRow}>
          {belowItems.map((item, index) => (
            <CategoryTile
              key={`${item.id}-${index}`}
              item={item}
              size={tileSize}
              onPress={onSelectItem}
            />
          ))}
        </View>
      </View>
    </View>
  );
}

// ======================================
// STYLES
// ======================================

const styles = StyleSheet.create({
  container: {
    marginVertical: 10,
  },

  pressed: {
    opacity: 0.92,
  },

  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: SIDE_PADDING,
    marginBottom: 15,
    gap: 15,
  },

  title: {
    flex: 1,
    fontSize: 20,
    lineHeight: 26,
    fontWeight: "600",
    fontFamily: "Georgia",
    color: "#211921",
    letterSpacing: -0.4,
  },

  viewAllBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 12,
    paddingRight: 8,
    height: 30,
    borderRadius: 15,
  },

  viewAllText: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.brand,
  },

  card: {
    marginHorizontal: SIDE_PADDING,
    padding: CARD_PADDING,
    paddingBottom: 15,
  },

  topRow: {
    flexDirection: "row",
    columnGap: GAP,
  },

  bottomRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    columnGap: GAP,
    rowGap: ROW_GAP,
    marginTop: ROW_GAP,
  },

  tile: {
    borderRadius: RADIUS,
    overflow: "hidden",
    backgroundColor: "#FCE7EF",
  },

  fill: {
    position: "absolute",
    top: 0,
    left: 0,
  },

  tileTitle: {
    marginTop: TITLE_MARGIN,
    height: TITLE_HEIGHT,
    fontSize: 13,
    lineHeight: 16,
    fontWeight: "600",
    color: "#29232B",
    textAlign: "center",
  },

  shade: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: "40%",
  },

  exploreBtn: {
    position: "absolute",
    left: 12,
    bottom: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(0,0,0,0.55)",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
  },

  exploreBtnPressed: {
    opacity: 0.8,
    backgroundColor: "rgba(0,0,0,0.7)",
  },

  exploreText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: 0.2,
  },

  dots: {
    position: "absolute",
    right: 20,
    bottom: 15,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 4,
  },

  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "rgba(255,255,255,0.6)",
  },

  dotActive: {
    width: 18,
    backgroundColor: "#FFFFFF",
  },
});