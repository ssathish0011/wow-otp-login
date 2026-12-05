// src/features/home/components/FeaturedBusinessesSection.tsx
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
import { FeaturedBusinessItem } from "../types/home.types";

interface FeaturedBusinessesSectionProps {
  items?: FeaturedBusinessItem[];
  onSeeAll?: () => void;
  onSelectItem?: (item: FeaturedBusinessItem) => void;
}

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=600&q=80";

const SAMPLE_FEATURED: FeaturedBusinessItem[] = [
  {
    id: "fb1",
    name: "Aanya Bridal Studio",
    category: "Beauty & Wellness",
    rating: "4.9",
    city: "Chennai",
    imageUrl:
      "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=600&q=80",
  },
  {
    id: "fb2",
    name: "Kala Silk Boutique",
    category: "Fashion & Jewellery",
    rating: "4.8",
    city: "Coimbatore",
    imageUrl:
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600&q=80",
  },
  {
    id: "fb3",
    name: "Meera Home Bakers",
    category: "Food & Bakery",
    rating: "4.7",
    city: "Madurai",
    imageUrl:
      "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600&q=80",
  },
  {
    id: "fb4",
    name: "Lotus Yoga & Spa",
    category: "Health & Fitness",
    rating: "4.9",
    city: "Bengaluru",
    imageUrl:
      "https://images.unsplash.com/photo-1545205597-3d9d02c29597?w=600&q=80",
  },
];

const FeaturedCard = React.memo(function FeaturedCard({
  item,
  cardWidth,
  onPress,
}: {
  item: FeaturedBusinessItem;
  cardWidth: number;
  onPress: (item: FeaturedBusinessItem) => void;
}) {
  const [failed, setFailed] = useState(false);
  const imageHeight = Math.round((cardWidth * 3) / 4);

  return (
    <PressableCard
      onPress={() => onPress(item)}
      borderRadius={16}
      style={{ width: cardWidth }}
      accessibilityLabel={item.name}
    >
      <View style={[styles.imageBox, { width: cardWidth, height: imageHeight }]}>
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
      </View>

      <Text style={styles.name} numberOfLines={1} ellipsizeMode="tail">
        {item.name}
      </Text>
      <Text style={styles.category} numberOfLines={1} ellipsizeMode="tail">
        {item.category}
      </Text>
      <View style={styles.metaRow}>
        <Ionicons name="star" size={12} color="#F59E0B" />
        <Text style={styles.metaText} numberOfLines={1} ellipsizeMode="tail">
          {item.rating} · {item.city}
        </Text>
      </View>
    </PressableCard>
  );
});

export default function FeaturedBusinessesSection({
  items,
  onSeeAll,
  onSelectItem,
}: FeaturedBusinessesSectionProps) {
  const { width } = useWindowDimensions();
  const data = useMemo(
    () => (items && items.length > 0 ? items : SAMPLE_FEATURED),
    [items]
  );

  const cardWidth = Math.round(width * 0.37);

  const handleSelect = useCallback(
    (item: FeaturedBusinessItem) => {
      onSelectItem?.(item);
    },
    [onSelectItem]
  );

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.heading} numberOfLines={1}>
          Featured Businesses
        </Text>
        <PressableText
          onPress={onSeeAll}
          style={styles.seeMoreBtn}
          accessibilityLabel="See more featured businesses"
        >
          <Text style={styles.seeMoreText}>See more</Text>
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
          <FeaturedCard
            item={item}
            cardWidth={cardWidth}
            onPress={handleSelect}
          />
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
  name: {
    marginTop: 6,
    fontSize: 13,
    fontWeight: "600",
    color: "#211921",
  },
  category: {
    marginTop: 2,
    fontSize: 11,
    color: "#6D616E",
  },
  metaRow: {
    marginTop: 3,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  metaText: {
    flex: 1,
    fontSize: 11,
    fontWeight: "600",
    color: "#29232B",
  },
});
