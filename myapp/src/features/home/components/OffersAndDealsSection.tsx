// src/features/home/components/OffersAndDealsSection.tsx
import React, { useCallback, useMemo, useState } from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import PressableCard from "@/shared/components/PressableCard";
import PressableText from "@/shared/components/PressableText";
import { COLORS } from "@/shared/theme/colors";
import { DealOfferItem } from "../types/home.types";

interface OffersAndDealsSectionProps {
  items?: DealOfferItem[];
  onSeeAll?: () => void;
  onSelectItem?: (item: DealOfferItem) => void;
}

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&q=80";

const SAMPLE_DEALS: DealOfferItem[] = [
  {
    id: "d1",
    discountBadge: "20% OFF",
    businessName: "Glow & Grace Salon",
    imageUrl:
      "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&q=80",
  },
  {
    id: "d2",
    discountBadge: "15% OFF",
    businessName: "Veda Handloom",
    imageUrl:
      "https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=600&q=80",
  },
  {
    id: "d3",
    discountBadge: "FREE GIFT",
    businessName: "Sweet Crumb Studio",
    imageUrl:
      "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=600&q=80",
  },
  {
    id: "d4",
    discountBadge: "30% OFF",
    businessName: "Nila Spa & Care",
    imageUrl:
      "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=600&q=80",
  },
];

const OfferCard = React.memo(function OfferCard({
  item,
  cardWidth,
  onPress,
}: {
  item: DealOfferItem;
  cardWidth: number;
  onPress: (item: DealOfferItem) => void;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <PressableCard
      onPress={() => onPress(item)}
      borderRadius={16}
      style={{ width: cardWidth }}
      accessibilityLabel={`${item.discountBadge} at ${item.businessName}`}
    >
      <View style={[styles.imageBox, { width: cardWidth, height: cardWidth }]}>
        <Image
          source={{ uri: failed ? FALLBACK_IMAGE : item.imageUrl }}
          style={styles.image}
          contentFit="cover"
          transition={200}
          cachePolicy="memory-disk"
          recyclingKey={item.id}
          placeholder={{ color: "#FCE7EF" }}
          onError={() => setFailed(true)}
        />
        <View style={styles.badge}>
          <Text style={styles.badgeText} numberOfLines={1}>
            {item.discountBadge}
          </Text>
        </View>
      </View>

      <Text style={styles.name} numberOfLines={1} ellipsizeMode="tail">
        {item.businessName}
      </Text>
      <Text style={styles.claimText} numberOfLines={1}>
        Claim
      </Text>
    </PressableCard>
  );
});

export default function OffersAndDealsSection({
  items,
  onSeeAll,
  onSelectItem,
}: OffersAndDealsSectionProps) {
  const { width } = useWindowDimensions();
  const data = useMemo(
    () => (items && items.length > 0 ? items : SAMPLE_DEALS),
    [items]
  );

  const cardWidth = Math.round(width * 0.34);

  const handleSelect = useCallback(
    (item: DealOfferItem) => {
      onSelectItem?.(item);
    },
    [onSelectItem]
  );

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.heading} numberOfLines={1}>
          Offers & Deals
        </Text>
        <PressableText
          onPress={onSeeAll}
          style={styles.seeMoreBtn}
          accessibilityLabel="View all offers"
        >
          <Text style={styles.seeMoreText}>View All</Text>
          <Ionicons name="chevron-forward" size={14} color={COLORS.brand} />
        </PressableText>
      </View>

      <FlatList
        data={data}
        keyExtractor={(item) => item.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        initialNumToRender={5}
        windowSize={5}
        removeClippedSubviews
        renderItem={({ item }) => (
          <OfferCard item={item} cardWidth={cardWidth} onPress={handleSelect} />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 10,
  },
  headerRow: {
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  heading: {
    flex: 1,
    fontSize: 20,
    lineHeight: 26,
    fontWeight: "600",
    fontFamily: "Georgia",
    letterSpacing: -0.4,
    color: "#211921",
  },
  seeMoreBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  seeMoreText: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.brand,
  },
  listContent: {
    paddingHorizontal: 14,
    gap: 12,
  },
  imageBox: {
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: "#FCE7EF",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  badge: {
    position: "absolute",
    top: 8,
    left: 8,
    backgroundColor: COLORS.brand,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  badgeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "700",
  },
  name: {
    marginTop: 6,
    fontSize: 13,
    fontWeight: "600",
    color: "#211921",
  },
  claimText: {
    marginTop: 2,
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.brand,
  },
});
