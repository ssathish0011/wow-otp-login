// src/features/home/components/BannerSliderSection.tsx
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import { Image } from "expo-image";
import PressableCard from "@/shared/components/PressableCard";
import { COLORS } from "@/shared/theme/colors";
import { OfferBannerItem } from "../types/home.types";

interface BannerSliderSectionProps {
  items?: OfferBannerItem[];
  onSeeAll?: () => void;
  onSelectItem?: (item: OfferBannerItem) => void;
}

const SIDE_PADDING = 14;
const SLIDE_INTERVAL = 3500;
const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=900&q=80";

const SAMPLE_BANNERS: OfferBannerItem[] = [
  {
    id: "b1",
    title: "Festive Beauty Offers",
    imageUrl:
      "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=900&q=80",
  },
  {
    id: "b2",
    title: "Handcrafted Jewellery",
    imageUrl:
      "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=900&q=80",
  },
  {
    id: "b3",
    title: "Home Bakery Specials",
    imageUrl:
      "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=900&q=80",
  },
];

const BannerSlide = React.memo(function BannerSlide({
  item,
  width,
  height,
  onPress,
}: {
  item: OfferBannerItem;
  width: number;
  height: number;
  onPress: (item: OfferBannerItem) => void;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <PressableCard
      onPress={() => onPress(item)}
      borderRadius={18}
      style={[styles.slide, { width, height }]}
      accessibilityLabel={item.title || "Offer banner"}
    >
      <Image
        source={{ uri: failed ? FALLBACK_IMAGE : item.imageUrl }}
        style={{ width, height }}
        contentFit="cover"
        transition={200}
        cachePolicy="memory-disk"
        recyclingKey={item.id}
        placeholder={{ color: "#FCE7EF" }}
        onError={() => setFailed(true)}
      />
    </PressableCard>
  );
});

export default function BannerSliderSection({
  items,
  onSelectItem,
}: BannerSliderSectionProps) {
  const { width } = useWindowDimensions();
  const listRef = useRef<FlatList<OfferBannerItem>>(null);
  const [active, setActive] = useState(0);

  const data = useMemo(
    () => (items && items.length > 0 ? items : SAMPLE_BANNERS),
    [items]
  );

  const slideWidth = width - SIDE_PADDING * 2;
  const slideHeight = Math.round((slideWidth * 7) / 16);

  useEffect(() => {
    if (data.length < 2) return;
    const timer = setInterval(() => {
      setActive((prev) => {
        const next = (prev + 1) % data.length;
        listRef.current?.scrollToIndex({ index: next, animated: true });
        return next;
      });
    }, SLIDE_INTERVAL);
    return () => clearInterval(timer);
  }, [data.length]);

  const handleSelect = useCallback(
    (item: OfferBannerItem) => {
      onSelectItem?.(item);
    },
    [onSelectItem]
  );

  const handleMomentumEnd = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const idx = Math.round(e.nativeEvent.contentOffset.x / slideWidth);
      if (!Number.isNaN(idx)) setActive(idx);
    },
    [slideWidth]
  );

  return (
    <View style={styles.container}>
      <FlatList
        ref={listRef}
        data={data}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleMomentumEnd}
        getItemLayout={(_, index) => ({
          length: slideWidth,
          offset: slideWidth * index,
          index,
        })}
        renderItem={({ item }) => (
          <BannerSlide
            item={item}
            width={slideWidth}
            height={slideHeight}
            onPress={handleSelect}
          />
        )}
      />

      {data.length > 1 && (
        <View style={styles.dotsRow}>
          {data.map((b, idx) => (
            <View
              key={b.id}
              style={[styles.dot, idx === active && styles.dotActive]}
            />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: SIDE_PADDING,
    gap: 8,
  },
  slide: {
    backgroundColor: "#FCE7EF",
  },
  dotsRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#E5D3DC",
  },
  dotActive: {
    width: 18,
    backgroundColor: COLORS.brand,
  },
});
