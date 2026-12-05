import React, { useEffect, useMemo, useState } from "react";
import {
  Animated,
  Platform,
  StatusBar as RNStatusBar,
  StyleSheet,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { COLORS } from "@/shared/theme/colors";

import {
  BEAUTY_WELLNESS_DATA,
  HOME_SERVICES_DATA,
  STORIES_VIDEOS_DATA,
  TRENDING_NOW_DATA,
} from "@/features/home/data/homeData";
import { BUSINESS_CATEGORIES } from "@/features/business/data/businessListingData";

import HeaderBar from "@/shared/components/HeaderBar";
import SearchBar from "@/shared/components/SearchBar";
import HeroBanner from "@/features/home/components/HeroBanner";
import MoreCategoriesShowcaseSection from "@/features/home/components/MoreCategories";
import Categories from "@/features/home/components/Categories";
import ServiceShowcaseSection from "@/features/home/components/ServiceShowcaseSection";
import PromoteBusinessBanner from "@/features/home/components/PromoteBusinessBanner";
import StoriesAndVideos from "@/features/home/components/StoriesAndVideos";
import HomeVideoAdd from "@/features/home/components/VideoAdd";
import ProductsPromoBanner from "@/features/home/components/ProductsPromoBanner";
import TrendingNowSection from "@/features/home/components/ExploreCategories";
import HomeAddSection from "../components/HomeAddSection";
import HomeSkeleton from "../components/HomeSkeleton";
import {
  fetchHomeContent,
  type HomeContent,
} from "../services/homeContentService";

import LocationBottomSheet from "@/features/business/components/LocationBottomSheet";
import { useLocation } from "@/shared/context/LocationContext";
import { useNotifications } from "@/features/notifications/services/notificationService";

const HEADER_HEIGHT = 64;
const SEARCH_HEIGHT = 60;

export function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const {
    userLocation,
    selectCityManual,
    detectLocationAgain,
    locationSheetVisible,
    setLocationSheetVisible,
    isLocating,
  } = useLocation();

  const { unreadCount } = useNotifications();

  const [content, setContent] = useState<HomeContent | null>(null);

  // Keep the full-page skeleton up until every backend-driven section is ready.
  useEffect(() => {
    let isMounted = true;

    fetchHomeContent().then((data) => {
      if (isMounted) setContent(data);
    });

    return () => {
      isMounted = false;
    };
  }, []);

  // Scroll-linked header animation
  const scrollY = useMemo(() => new Animated.Value(0), []);

  const headerTranslateY = useMemo(() => {
    const clampedScroll = scrollY.interpolate({
      inputRange: [0, 1],
      outputRange: [0, 1],
      extrapolateLeft: "clamp",
    });
    const diff = Animated.diffClamp(clampedScroll, 0, HEADER_HEIGHT);
    return diff.interpolate({
      inputRange: [0, HEADER_HEIGHT],
      outputRange: [0, -HEADER_HEIGHT],
      extrapolate: "clamp",
    });
  }, [scrollY]);

  const topInset =
    insets.top > 0
      ? insets.top
      : Platform.OS === "android"
        ? RNStatusBar.currentHeight || 0
        : 0;

  const topOffset = topInset + HEADER_HEIGHT + SEARCH_HEIGHT;

  // Helper to open subcategories page for a category
  const handleCategoryPress = (categoryName: string) => {
    const clean = categoryName.toLowerCase().trim();
    const match = BUSINESS_CATEGORIES.find(
      (c) =>
        c.name.toLowerCase().includes(clean) ||
        clean.includes(c.name.toLowerCase()) ||
        c.id.toLowerCase() === clean
    );

    if (match) {
      router.push({
        pathname: "/category/[slug]",
        params: { slug: match.id },
      });
    } else {
      router.push({
        pathname: "/businesses",
        params: { category: categoryName },
      });
    }
  };

  return (
    <View style={styles.container}>
      {/* Scrollable content */}
      <Animated.ScrollView
        style={styles.scroll}
        contentContainerStyle={{
          paddingTop: topOffset + 8,
          paddingBottom: 90 + insets.bottom,
          gap: 18,
        }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        scrollEventThrottle={16}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: Platform.OS !== "web" }
        )}
      >
        {content === null ? (
          <HomeSkeleton />
        ) : (
          <>
            {/* 1. Hero / Advertisement Banner */}
            <HeroBanner
              slides={content.banners}
              onBannerPress={() => router.push("/businesses")}
            />

            {/* 2. Explore Categories (Horizontal categories with View All) */}
            <Categories
              categories={content.categories}
              onSelectCategory={(cat) => {
                router.push({
                  pathname: "/businesses",
                  params: { category: cat.name.replace("\n", " ") },
                });
              }}
              onViewAll={() => router.push("/categories")}
            />


            <View style={{ paddingTop: 0 }}>
              <HomeAddSection ads={content.ads} />
            </View>

            {/* 9. Trending Now Section */}
            <TrendingNowSection
              items={TRENDING_NOW_DATA}
              onViewMore={() => router.push("/categories")}
              onSelectItem={(item) => {
                // Tapping a business in Trending Now leads to Business detail
                const bizId = item.id ? `biz-${item.id}` : "biz-1";
                router.push(`/business/${bizId}` as any);
              }}
            />


            {/* 7b. WOW Video Slider (active videos from the backend) */}
            <HomeVideoAdd
              videos={content.videos}
              onSeeAll={() => router.push("/categories")}
            />


            {/* 9b. More Categories Showcase (2x2 left grid + right slider) */}
            <MoreCategoriesShowcaseSection
              onSelectItem={(item) =>
                router.push({
                  pathname: "/businesses",
                  params: { category: item.title },
                })
              }
              onPressExplore={() => router.push("/categories")}
            />


            {/* 4. Beauty & Wellness Section */}
            <ServiceShowcaseSection
              title="Beauty & Wellness"
              items={BEAUTY_WELLNESS_DATA}
              onSeeAll={() => handleCategoryPress("Beauty & Wellness")}
              onSelectItem={() => handleCategoryPress("Beauty & Wellness")}
            />


            {/* 5. Promote Your Business Banner */}
            {/* <PromoteBusinessBanner
              onAdvertisePress={() => router.push("/add-business" as any)}
            /> */}


            {/* 7. WOW Stories & Videos */}
            {/* <StoriesAndVideos
              stories={STORIES_VIDEOS_DATA}
              onSeeAll={() => router.push("/categories")}
            /> */}

            {/* 8. Products Promo Card */}
            <ProductsPromoBanner
              onShopPress={() => router.push("/businesses")}
            />


          </>
        )}

      </Animated.ScrollView>

      {/* Floating Topbar (HeaderBar + SearchBar) */}
      <Animated.View
        style={[
          styles.overlay,
          { top: topInset, transform: [{ translateY: headerTranslateY }] },
        ]}
      >
        <View style={styles.headerWrap}>
          <HeaderBar
            userName="Priya"
            location={userLocation.displayName}
            onLocationPress={() => setLocationSheetVisible(true)}
            onBrandPress={() => { }}
          />
        </View>

        <View style={styles.stickySearch}>
          <SearchBar
            placeholder='Search "Salon", "Catering", "Tailoring"...'
            onSearchPress={() => router.push("/search")}
            onVoicePress={() => router.push("/search")}
            onFavoritePress={() => router.push("/saved")}
            onNotificationPress={() => router.push("/notifications")}
            showNotificationDot={unreadCount > 0}
            notificationCount={unreadCount}
          />
        </View>
      </Animated.View>

      {/* Solid status-bar cover */}
      <View style={[styles.statusCover, { height: topInset }]} />

      {/* Location Bottom Sheet */}
      <LocationBottomSheet
        visible={locationSheetVisible}
        selectedCity={userLocation.city}
        onSelectCity={selectCityManual}
        onClose={() => setLocationSheetVisible(false)}
        onDetectCurrentLocation={detectLocationAgain}
        isDetecting={isLocating}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF9FB",
  },
  scroll: {
    flex: 1,
  },
  overlay: {
    position: "absolute",
    left: 0,
    right: 0,
    zIndex: 10,
    backgroundColor: "#FFFFFF",
  },
  headerWrap: {
    height: HEADER_HEIGHT,
    justifyContent: "center",
    backgroundColor: COLORS.white,
  },
  stickySearch: {
    height: SEARCH_HEIGHT,
    justifyContent: "center",
    backgroundColor: COLORS.white,
    paddingBottom: 6,
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 5,
  },
  statusCover: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 20,
    backgroundColor: COLORS.white,
  },
});
