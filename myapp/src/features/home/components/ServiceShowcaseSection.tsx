import React, { useState } from "react";
import type { ComponentProps } from "react";
import {
  Image,
  ImageSourcePropType,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "@/shared/theme/colors";

type IoniconName = ComponentProps<typeof Ionicons>["name"];

// Beauty images retain local require
const IMG_BEAUTY = require("../../../../assets/service-card/1.png");
const IMG_HAIR = require("../../../../assets/service-card/2.png");
const IMG_SPA = require("../../../../assets/service-card/3.png");
const IMG_SALON = require("../../../../assets/service-card/4.png");
const IMG_SKIN = require("../../../../assets/service-card/5.png");
const IMG_YOGA = require("../../../../assets/service-card/1.png");

// ======================================
// TYPES
// ======================================

type ImageSource = string | ImageSourcePropType;

interface ServiceItem {
  id: string;
  title: string;
  imageUrl: ImageSource;
}

interface SectionConfig {
  key: string;
  iconName: IoniconName;
  title: string;
  subtitle: string;
  items: ServiceItem[];
}

// ======================================
// HOME SERVICES (6 items) — online images
// ======================================

const HOME_SERVICES_DATA: ServiceItem[] = [
  {
    id: "hs-1",
    title: "Home\nCleaning",
    imageUrl:
      "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=800&q=85",
  },
  {
    id: "hs-2",
    title: "Home\nDecor",
    imageUrl:
      "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=800&q=85",
  },
  {
    id: "hs-3",
    title: "Painting\nServices",
    imageUrl:
      "https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=800&q=85",
  },
  {
    id: "hs-4",
    title: "Interior\nDesign",
    imageUrl:
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=800&q=85",
  },
  {
    id: "hs-5",
    title: "Pest\nControl",
    imageUrl:
      "https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?auto=format&fit=crop&w=800&q=85",
  },
  {
    id: "hs-6",
    title: "Home\nRepair",
    imageUrl:
      "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=800&q=85",
  },
];

// ======================================
// BEAUTY & WELLNESS (6 items) — unchanged
// ======================================

const BEAUTY_WELLNESS_DATA: ServiceItem[] = [
  { id: "bw-1", title: "Makeup\nServices", imageUrl: IMG_BEAUTY },
  { id: "bw-2", title: "Hair Care\n& Styling", imageUrl: IMG_HAIR },
  { id: "bw-3", title: "Spa &\nWellness", imageUrl: IMG_SPA },
  { id: "bw-4", title: "Salon\nServices", imageUrl: IMG_SALON },
  { id: "bw-5", title: "Skin Care\nTreatments", imageUrl: IMG_SKIN },
  { id: "bw-6", title: "Yoga &\nFitness", imageUrl: IMG_YOGA },
];

// ======================================
// SECTIONS CONFIG
// ======================================

const SECTIONS: SectionConfig[] = [
  {
    key: "beauty",
    iconName: "flower-outline",
    title: "Beauty & Wellness",
    subtitle: "Personal care, grooming and wellness services",
    items: BEAUTY_WELLNESS_DATA,
  },
  {
    key: "home",
    iconName: "home-outline",
    title: "Home Services",
    subtitle: "Trusted home solutions by women entrepreneurs",
    items: HOME_SERVICES_DATA,
  },
];

// ======================================
// PROPS
// ======================================

interface Ser9yMnTm4NSzvG9rrwjM2ec8xZgh1cafXH8 {
  iconName?: string;
  title?: string;
  subtitle?: string;
  items?: any[];
  onSeeAll?: (sectionKey?: string) => void;
  onSelectItem?: (item: any) => void;
}

// ======================================
// SIZE CONFIG  (change these to resize)
// ======================================

const SIDE_PADDING = 15;
const CARD_GAP = 14;
const CARD_RADIUS = 18; // corner roundness of the 1:1 image box
const MIN_CARD = 120;
const MAX_CARD = 170;
const CARD_SCREEN_RATIO = 0.35; // card width as part of screen width

const ARROW_ICON_SIZE = 18; // header arrow icon size

// ======================================
// HELPERS
// ======================================

const getItemLabel = (item: any) =>
  (item.title || item.name || "").replace(/\n/g, " ").trim();

const getImageSource = (imageUrl: ImageSource): ImageSourcePropType =>
  typeof imageUrl === "string" ? { uri: imageUrl } : imageUrl;

// ======================================
// SERVICE CARD (1:1 image + name below)
// ======================================

function ServiceCard({
  item,
  width,
  onPress,
}: {
  item: any;
  width: number;
  onPress?: (item: any) => void;
}) {
  const [failed, setFailed] = useState(false);
  const label = getItemLabel(item);

  const source =
    failed || !item.imageUrl ? IMG_BEAUTY : getImageSource(item.imageUrl);

  return (
    <Pressable
      style={({ pressed }) => [{ width }, pressed && styles.cardPressed]}
      onPress={() => onPress?.(item)}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      {/* 1:1 square image */}
      <View style={[styles.imageShadow, { width, height: width }]}>
        <View style={styles.imageBox}>
          <Image
            source={source}
            style={styles.image}
            resizeMode="cover"
            onError={() => setFailed(true)}
          />

        </View>
      </View>

      {/* Name below */}
      <Text style={styles.name} numberOfLines={2}>
        {label}
      </Text>
    </Pressable>
  );
}

// ======================================
// MAIN COMPONENT
// ======================================

export default function ServiceShowcaseSection(
  props: Ser9yMnTm4NSzvG9rrwjM2ec8xZgh1cafXH8
) {
  const { onSeeAll, onSelectItem, iconName, title, subtitle, items } = props;
  const { width } = useWindowDimensions();

  // Same square size for every card; ~3.3 cards visible (hints at scrolling)
  const cardWidth = Math.round(
    Math.min(MAX_CARD, Math.max(MIN_CARD, width * CARD_SCREEN_RATIO))
  );

  const sectionsToRender =
    items && title
      ? [
        {
          key: title.toLowerCase().replace(/\s+/g, "-"),
          iconName: (iconName || "home-outline") as IoniconName,
          title,
          subtitle: subtitle || "",
          items,
        },
      ]
      : SECTIONS;

  return (
    <View style={styles.container}>
      {sectionsToRender.map((section) => (
        <View key={section.key} style={styles.sectionBlock}>
          {/* HEADER: heading + See more on the top right */}
          <View style={styles.headerRow}>
            <View style={styles.headerText}>
              <Text style={styles.title} numberOfLines={1}>
                {section.title}
              </Text>
            </View>

            <Pressable
              onPress={() => onSeeAll?.(section.key)}
              hitSlop={8}
              style={({ pressed }) => [
                styles.seeMoreButton,
                pressed && styles.seeMoreButtonPressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel={`See more ${section.title}`}
            >
              <Text style={styles.seeMoreText}>See more</Text>
              <Ionicons
                name="chevron-forward"
                size={ARROW_ICON_SIZE}
                color={COLORS.brand}
              />
            </Pressable>
          </View>

          {/* CARDS */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {section.items.map((item) => (
              <ServiceCard
                key={item.id}
                item={item}
                width={cardWidth}
                onPress={onSelectItem}
              />
            ))}
          </ScrollView>
        </View>
      ))}
    </View>
  );
}

// ======================================
// STYLES
// ======================================

const styles = StyleSheet.create({
  container: {
    marginTop: 4,
    marginBottom: 0,
  },
  sectionBlock: {
    marginBottom: 4,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: SIDE_PADDING,
    marginBottom: 12,
  },
  headerText: {
    flex: 1,
    marginRight: 10,
  },
  title: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: "600",
    fontFamily: "Georgia",
    color: "#211921",
    letterSpacing: -0.4,
  },

  // See more: text only, top right
  seeMoreButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    justifyContent: "center",
    paddingVertical: 4,
  },
  seeMoreButtonPressed: {
    opacity: 0.5,
  },
  seeMoreText: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.brand,
  },

  scrollContent: {
    paddingHorizontal: SIDE_PADDING,
    paddingTop: 2,
    paddingBottom: 0,
    gap: CARD_GAP,
  },

  cardPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.97 }],
  },

  // 1:1 image box
  imageShadow: {
    borderRadius: CARD_RADIUS,
    backgroundColor: "#FFFFFF",
    shadowColor: "#211921",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  imageBox: {
    flex: 1,
    borderRadius: CARD_RADIUS,
    overflow: "hidden",
    backgroundColor: "#FCE7EF",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  // Name below the image
  name: {
    marginTop: 10,
    height: 32,
    fontSize: 12.5,
    lineHeight: 16,
    fontWeight: "600",
    color: "#29232B",
    textAlign: "center",
  },
});