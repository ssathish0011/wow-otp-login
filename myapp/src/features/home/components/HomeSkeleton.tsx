import React, { useEffect, useMemo } from "react";
import {
  Animated,
  Easing,
  Platform,
  StyleProp,
  StyleSheet,
  useWindowDimensions,
  View,
  ViewStyle,
} from "react-native";

const SIDE_PADDING = 15;
const CARD_GAP = 12;
const HERO_ASPECT_RATIO = 2.7;
const PLACEHOLDER_COLOR = "#EDEFF2";

type SkeletonBlockProps = {
  opacity: Animated.Value;
  style?: StyleProp<ViewStyle>;
};

function SkeletonBlock({ opacity, style }: SkeletonBlockProps) {
  return <Animated.View style={[styles.block, { opacity }, style]} />;
}

export default function HomeSkeleton() {
  const { width } = useWindowDimensions();
  const opacity = useMemo(() => new Animated.Value(1), []);

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.45,
          duration: 650,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: Platform.OS !== "web",
          isInteraction: false,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 650,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: Platform.OS !== "web",
          isInteraction: false,
        }),
      ])
    );

    animation.start();
    return () => animation.stop();
  }, [opacity]);

  const cardWidth = Math.min(160, Math.max(128, width * 0.38));
  const categoryTileWidth = (width - SIDE_PADDING * 2 - CARD_GAP * 3) / 4;

  const renderCardSection = (key: string) => (
    <View key={key} style={styles.section}>
      <View style={styles.sectionHeader}>
        <SkeletonBlock opacity={opacity} style={styles.sectionTitle} />
        <SkeletonBlock opacity={opacity} style={styles.seeMore} />
      </View>

      <View style={styles.cardRow}>
        {[0, 1, 2].map((index) => (
          <View
            key={index}
            style={[styles.serviceCard, { width: cardWidth }]}
          >
            <SkeletonBlock
              opacity={opacity}
              style={[styles.cardImage, { height: cardWidth * 1.1 }]}
            />
            <SkeletonBlock opacity={opacity} style={styles.cardTitle} />
            <SkeletonBlock opacity={opacity} style={styles.cardSubtitle} />
          </View>
        ))}
      </View>
    </View>
  );

  return (
    <View
      style={styles.container}
      accessible
      accessibilityLabel="Loading home content"
    >
      <SkeletonBlock
        opacity={opacity}
        style={[
          styles.hero,
          {
            height:
              (width - SIDE_PADDING * 2) / HERO_ASPECT_RATIO,
          },
        ]}
      />

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <SkeletonBlock opacity={opacity} style={styles.sectionTitle} />
          <SkeletonBlock opacity={opacity} style={styles.seeMore} />
        </View>

        <View style={styles.categoryGrid}>
          {Array.from({ length: 8 }).map((_, index) => (
            <View
              key={index}
              style={[styles.categoryTile, { width: categoryTileWidth }]}
            >
              <SkeletonBlock opacity={opacity} style={styles.categoryIcon} />
              <SkeletonBlock opacity={opacity} style={styles.categoryLabel} />
            </View>
          ))}
        </View>
      </View>

      <SkeletonBlock opacity={opacity} style={styles.wideBanner} />

      {renderCardSection("home-services")}
      {renderCardSection("beauty-wellness")}

      <SkeletonBlock opacity={opacity} style={styles.wideBanner} />

      {renderCardSection("stories-videos")}
      <SkeletonBlock opacity={opacity} style={styles.promoBanner} />
      {renderCardSection("trending-now")}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: SIDE_PADDING,
    paddingTop: 8,
    paddingBottom: 24,
    gap: 22,
  },
  block: {
    backgroundColor: PLACEHOLDER_COLOR,
    borderRadius: 8,
  },
  hero: {
    width: "100%",
    borderRadius: 12,
  },
  section: {
    gap: 12,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: {
    width: 150,
    height: 20,
    borderRadius: 6,
  },
  seeMore: {
    width: 64,
    height: 14,
    borderRadius: 6,
  },
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 14,
  },
  categoryTile: {
    alignItems: "center",
    gap: 8,
  },
  categoryIcon: {
    width: 56,
    height: 56,
    borderRadius: 14,
  },
  categoryLabel: {
    width: 44,
    height: 10,
    borderRadius: 5,
  },
  wideBanner: {
    width: "100%",
    height: 96,
    borderRadius: 14,
  },
  cardRow: {
    flexDirection: "row",
    gap: CARD_GAP,
  },
  serviceCard: {
    gap: 8,
  },
  cardImage: {
    width: "100%",
    borderRadius: 16,
  },
  cardTitle: {
    width: "72%",
    height: 14,
    borderRadius: 6,
  },
  cardSubtitle: {
    width: "48%",
    height: 12,
    borderRadius: 6,
  },
  promoBanner: {
    width: "100%",
    height: 120,
    borderRadius: 16,
  },
});
