import React, { useEffect, useRef, useState } from "react";
import {
  FlatList,
  Image,
  ImageSourcePropType,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import API from "@/_duplicates/api/api";
import { resolveMediaUrl } from "@/shared/config/config";

/* >>> CHANGE THIS to your business listing route <<<
 * Examples: "/businesses", "/listing", "/(tabs)/businesses"
 */
const LISTING_ROUTE = "/businesses";

export interface BannerSlide {
  id: string;
  image: ImageSourcePropType; // { uri: "https://..." }
  link?: string;
}

const BRAND = "#D1006C";
const SIDE_PADDING = 5;

// Banner settings
const AUTO_SLIDE_DELAY = 5000;
const MANUAL_RESUME_DELAY = 1200;
const SLIDE_ASPECT_RATIO = 2.8;

interface HeroBannerProps {
  // Optional: override the default navigation to the listing page
  onBannerPress?: (slide: BannerSlide) => void;
  // Optional: already-loaded banners (the home screen fetches them up front)
  slides?: BannerSlide[];
}

export default function HeroBanner({
  onBannerPress,
  slides: propSlides,
}: HeroBannerProps) {
  const router = useRouter();
  const { width: screenWidth } = useWindowDimensions();

  const slideWidth = screenWidth - SIDE_PADDING * 2;
  const slideHeight = slideWidth / SLIDE_ASPECT_RATIO;

  const listRef = useRef<FlatList<BannerSlide>>(null);
  const indexRef = useRef(0);
  const resumeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Start empty: only backend banners are ever shown
  const [fetchedSlides, setFetchedSlides] = useState<BannerSlide[]>([]);
  const slides = propSlides ?? fetchedSlides;
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  // Fetch active banners from backend unless the parent already supplied them
  useEffect(() => {
    if (propSlides !== undefined) return;

    let isMounted = true;
    async function loadBanners() {
      try {
        const res = await API.get("/banners");
        const rawBanners = res.data?.banners;
        if (isMounted && Array.isArray(rawBanners)) {
          const mapped: BannerSlide[] = rawBanners
            .map((b: any, idx: number) => ({
              id: String(b._id || b.id || idx),
              uri: resolveMediaUrl(b?.image) || "",
              link: b.link,
            }))
            .filter((b) => b.uri.length > 0)
            .map((b) => ({
              id: b.id,
              image: { uri: b.uri },
              link: b.link,
            }));

          indexRef.current = 0;
          setActiveIndex(0);
          setFetchedSlides(mapped);
        }
      } catch (err) {
        console.warn("Failed to fetch home banners:", err);
      }
    }
    loadBanners();
    return () => {
      isMounted = false;
    };
  }, [propSlides]);

  const clearResumeTimer = () => {
    if (resumeTimer.current) {
      clearTimeout(resumeTimer.current);
      resumeTimer.current = null;
    }
  };

  // Autoplay
  useEffect(() => {
    if (paused || slides.length < 2) return;

    const timer = setInterval(() => {
      const nextIndex = (indexRef.current + 1) % slides.length;

      listRef.current?.scrollToOffset({
        offset: nextIndex * slideWidth,
        animated: true,
      });
    }, AUTO_SLIDE_DELAY);

    return () => clearInterval(timer);
  }, [paused, slideWidth, slides.length]);

  // Update active slide
  const updateActiveIndex = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (!slideWidth || slides.length === 0) return;

    const offset = e.nativeEvent.contentOffset.x;

    const index = Math.max(
      0,
      Math.min(slides.length - 1, Math.round(offset / slideWidth))
    );

    if (index !== indexRef.current) {
      indexRef.current = index;
      setActiveIndex(index);
    }
  };

  const handleScrollBegin = () => {
    clearResumeTimer();
    setPaused(true);
  };

  const handleScrollEnd = () => {
    clearResumeTimer();

    resumeTimer.current = setTimeout(() => {
      setPaused(false);
    }, MANUAL_RESUME_DELAY);
  };

  useEffect(() => {
    return () => clearResumeTimer();
  }, []);

  const handlePress = (slide: BannerSlide) => {
    if (onBannerPress) {
      onBannerPress(slide);
      return;
    }
    router.push(LISTING_ROUTE as any);
  };

  // Each slide is just the image; tapping it opens the business listing page
  const renderSlide = ({ item }: { item: BannerSlide }) => (
    <Pressable
      onPress={() => handlePress(item)}
      style={[styles.slide, { width: slideWidth, height: slideHeight }]}
      accessibilityRole="button"
      accessibilityLabel="Open business listing"
    >
      <Image source={item.image} style={styles.image} resizeMode="cover" />
    </Pressable>
  );

  // Nothing from the backend yet (or no banners) -> render nothing
  if (slides.length === 0) return null;

  return (
    <View style={styles.container}>
      <View style={styles.frame}>
        <FlatList
          ref={listRef}
          data={slides}
          horizontal
          pagingEnabled
          renderItem={renderSlide}
          keyExtractor={(item) => item.id}
          showsHorizontalScrollIndicator={false}
          snapToInterval={slideWidth}
          snapToAlignment="start"
          decelerationRate="fast"
          disableIntervalMomentum
          bounces={false}
          getItemLayout={(_, index) => ({
            length: slideWidth,
            offset: slideWidth * index,
            index,
          })}
          onScroll={updateActiveIndex}
          scrollEventThrottle={16}
          onScrollBeginDrag={handleScrollBegin}
          onScrollEndDrag={handleScrollEnd}
          onMomentumScrollBegin={handleScrollBegin}
          onMomentumScrollEnd={(e) => {
            updateActiveIndex(e);
            handleScrollEnd();
          }}
          initialNumToRender={1}
          maxToRenderPerBatch={2}
          windowSize={3}
          removeClippedSubviews
        />

        {/* Pagination dots */}
        {slides.length > 1 && (
          <View style={styles.pagination} pointerEvents="none">
            {slides.map((slide, index) => (
              <View
                key={slide.id}
                style={[styles.dot, index === activeIndex && styles.activeDot]}
              />
            ))}
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: SIDE_PADDING,
    marginTop: 0,
    marginBottom: 10,
  },

  frame: {
    width: "100%",
    borderRadius: 20,
    overflow: "hidden",
    backgroundColor: "#FCE7EF",

    shadowColor: "#000",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },

  slide: {
    overflow: "hidden",
    backgroundColor: "#FCE7EF",
  },

  image: {
    width: "100%",
    height: "100%",
  },

  pagination: {
    position: "absolute",
    bottom: 11,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },

  dot: {
    width: 7,
    height: 7,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.75)",
    marginHorizontal: 4,
  },

  activeDot: {
    width: 23,
    height: 7,
    borderRadius: 10,
    backgroundColor: BRAND,
  },
});