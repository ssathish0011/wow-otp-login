// src/features/home/components/MorahJ91ZuNL8Y2px8iYciYeHN8sfSh5eXH8.tsx
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import API from "@/_duplicates/api/api";
import { resolveMediaUrl } from "@/shared/config/config";
import PressableCard from "@/shared/components/PressableCard";
import { TrendingItem } from "../types/home.types";

interface MUXCECymcBNPFUbAvV9hpFfcfGReZUP8p4 {
  items?: TrendingItem[];
  sliderItems?: TrendingItem[];
  onSelectItem?: (item: TrendingItem) => void;
  onPressExplore?: (item: TrendingItem) => void;
}

const SIDE_PADDING = 12;
const GAP = 15;
const RADIUS = 18;
const SLIDER_INTERVAL = 3500;
const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1513885535751-8b9238bd345a?w=600&q=80";

const SAMPLE_GRID: TrendingItem[] = [
  {
    id: "mc1",
    title: "Corporate Gifting",
    imageUrl:
      "https://images.unsplash.com/photo-1513885535751-8b9238bd345a?w=600&q=80",
  },
  {
    id: "mc2",
    title: "PG & Hostels",
    imageUrl:
      "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=600&q=80",
  },
  {
    id: "mc3",
    title: "Pet Shops",
    imageUrl:
      "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=600&q=80",
  },
  {
    id: "mc4",
    title: "Candles & Soaps",
    imageUrl:
      "https://images.unsplash.com/photo-1602874801007-bd458bb1b8b6?w=600&q=80",
  },
];

const SAMPLE_SLIDER: TrendingItem[] = [
  {
    id: "ms1",
    title: "Explore",
    imageUrl:
      "https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=700&q=80",
  },
  {
    id: "ms2",
    title: "Explore",
    imageUrl:
      "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=700&q=80",
  },
];

const GridCard = React.memo(function GridCard({
  item,
  width,
  height,
  onPress,
}: {
  item: TrendingItem;
  width: number;
  height: number;
  onPress: (item: TrendingItem) => void;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <PressableCard
      onPress={() => onPress(item)}
      borderRadius={RADIUS}
      style={{ width, height, backgroundColor: "#FCE7EF" }}
      accessibilityLabel={item.title}
    >
      <View style={{ width, height }}>
        <Image
          source={{ uri: failed ? FALLBACK_IMAGE : item.imageUrl }}
          style={styles.fill}
          contentFit="cover"
          transition={200}
          cachePolicy="memory-disk"
          recyclingKey={item.id}
          placeholder={{ color: "#FCE7EF" }}
          onError={() => setFailed(true)}
        />
        <View style={styles.pill}>
          <Text style={styles.pillText} numberOfLines={1} ellipsizeMode="tail">
            {item.title}
          </Text>
          <Ionicons name="open-outline" size={12} color="#211921" />
        </View>
      </View>
    </PressableCard>
  );
});

const VerticalSlider = React.memo(function VerticalSlider({
  items,
  width,
  height,
  onPress,
}: {
  items: TrendingItem[];
  width: number;
  height: number;
  onPress: (item: TrendingItem) => void;
}) {
  const [active, setActive] = useState(0);
  const [failed, setFailed] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (items.length < 2) return;
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % items.length);
    }, SLIDER_INTERVAL);
    return () => clearInterval(timer);
  }, [items.length]);

  const current = items[active] || items[0];
  if (!current) return null;

  return (
    <PressableCard
      onPress={() => onPress(current)}
      borderRadius={RADIUS}
      style={{ width, height, backgroundColor: "#FCE7EF" }}
      accessibilityLabel={current.title || "Explore"}
    >
      <View style={{ width, height }}>
        <Image
          source={{
            uri: failed[current.id] ? FALLBACK_IMAGE : current.imageUrl,
          }}
          style={styles.fill}
          contentFit="cover"
          transition={200}
          cachePolicy="memory-disk"
          recyclingKey={current.id}
          placeholder={{ color: "#FCE7EF" }}
          onError={() => setFailed((p) => ({ ...p, [current.id]: true }))}
        />

        {/* ───── Explore caption + dots at bottom ───── */}
        <View style={styles.sliderFooter}>
          <View style={styles.explorePill}>
            <Text style={styles.explorePillText} numberOfLines={1}>
              Explore
            </Text>
            <Ionicons name="chevron-forward" size={12} color="#000000" />
          </View>

          {items.length > 1 && (
            <View style={styles.dots}>
              {items.map((s, i) => (
                <View
                  key={`${s.id}-${i}`}
                  style={[styles.dot, i === active && styles.dotActive]}
                />
              ))}
            </View>
          )}
        </View>
      </View>
    </PressableCard>
  );
});

export default function MorahJ91ZuNL8Y2px8iYciYeHN8sfSh5eXH8({
  items,
  sliderItems,
  onSelectItem,
  onPressExplore,
}: MUXCECymcBNPFUbAvV9hpFfcfGReZUP8p4) {
  const { width } = useWindowDimensions();
  const [fetchedPromo, setFetchedPromo] = useState<TrendingItem[]>([]);

  useEffect(() => {
    let isMounted = true;
    const loadPromo = async () => {
      try {
        const res = await API.get("/promo-banners");
        const rawPromo =
          res.data?.banners ||
          res.data?.promoBanners ||
          res.data?.data ||
          [];
        if (isMounted && Array.isArray(rawPromo) && rawPromo.length > 0) {
          const list = rawPromo.filter(
            (b: any) =>
              b.slot === "featured_vertical" ||
              b.bannerSlot === "featured_vertical" ||
              b.placement === "featured_vertical"
          );
          if (list.length > 0) {
            setFetchedPromo(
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
      } catch (err) {
        console.error("MoreCategoriesShowcaseSection promo fetch error:", err);
      }
    };
    loadPromo();
    return () => {
      isMounted = false;
    };
  }, []);

  const gridData = useMemo(
    () => (items && items.length > 0 ? items.slice(0, 4) : SAMPLE_GRID),
    [items]
  );

  const sliderData = useMemo(() => {
    if (sliderItems && sliderItems.length > 0) return sliderItems;
    if (fetchedPromo.length > 0) return fetchedPromo;
    return SAMPLE_SLIDER;
  }, [sliderItems, fetchedPromo]);

  const innerWidth = width - SIDE_PADDING * 2;
  const colWidth = Math.floor((innerWidth - GAP) / 2);
  const cardHeight = Math.round(colWidth * 0.72);

  const topLeftCards = gridData.slice(0, 2);
  const bottomCards = gridData.slice(2, 4);

  const sliderWidth = colWidth;
  const sliderHeight = cardHeight * 2 + GAP;

  const handleSelect = useCallback(
    (item: TrendingItem) => {
      onSelectItem?.(item);
    },
    [onSelectItem]
  );

  const handleExplore = useCallback(
    (item: TrendingItem) => {
      onPressExplore?.(item);
    },
    [onPressExplore]
  );

  return (
    <View style={styles.container}>
      <Text style={styles.heading} numberOfLines={1}>
        Trending Now
      </Text>

      <View style={styles.topRow}>
        <View style={[styles.stackedColumn, { width: colWidth }]}>
          {topLeftCards.map((item) => (
            <GridCard
              key={item.id}
              item={item}
              width={colWidth}
              height={cardHeight}
              onPress={handleSelect}
            />
          ))}
        </View>

        <VerticalSlider
          items={sliderData}
          width={sliderWidth}
          height={sliderHeight}
          onPress={handleExplore}
        />
      </View>

      <View style={styles.bottomRow}>
        {bottomCards.map((item) => (
          <GridCard
            key={item.id}
            item={item}
            width={colWidth}
            height={cardHeight}
            onPress={handleSelect}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: SIDE_PADDING,
    paddingTop: 0,
    paddingBottom: 16,
    gap: 12,
  },
  heading: {
    fontSize: 21,
    lineHeight: 27,
    fontWeight: "600",
    fontFamily: "Georgia",
    paddingBottom: 12,
    letterSpacing: -0.4,
    color: "#211921",
  },
  topRow: {
    flexDirection: "row",
    gap: GAP,
  },
  stackedColumn: {
    flexDirection: "column",
    gap: GAP,
  },
  bottomRow: {
    flexDirection: "row",
    gap: GAP,
  },
  fill: {
    width: "100%",
    height: "100%",
  },
  pill: {
    position: "absolute",
    left: 6,
    bottom: 6,
    maxWidth: "88%",
    backgroundColor: "#FFFFFF",
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 5,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  pillText: {
    flexShrink: 1,
    fontSize: 11,
    fontWeight: "600",
    color: "#211921",
  },

  /* ───────── slider bottom ───────── */
  sliderFooter: {
    position: "absolute",
    left: 10,
    right: 10,
    bottom: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  explorePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#FFFFFF",
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 6,
    maxWidth: "70%",
  },
  explorePillText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#000000",
  },
  dots: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "rgba(255,255,255,0.5)",
  },
  dotActive: {
    width: 15,
    backgroundColor: "#FFFFFF",
  },
});