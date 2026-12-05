import React, { useCallback, useEffect, useRef, useState } from "react";
import {
    Image,
    NativeScrollEvent,
    NativeSyntheticEvent,
    Pressable,
    ScrollView,
    StyleSheet,
    useWindowDimensions,
    View,
} from "react-native";
import API from "@/_duplicates/api/api";
import { resolveMediaUrl } from "@/shared/config/config";
import { COLORS } from "@/shared/theme/colors";

// ======================================
// TYPES
// ======================================

export interface AdItem {
    id: string;
    businessName: string;
    tagline: string;
    offer?: string;
    buttonLabel?: string;
    imageUrl: string;
}

interface AdvertisementSectionProps {
    ads?: AdItem[];
    onAdPress?: (ad: AdItem) => void;
    onAdvertisePress?: () => void; // kept so existing usages don't break
    autoPlayInterval?: number; // ms
}

// ======================================
// SAMPLE ADS
// ======================================

const SAMPLE_ADS: AdItem[] = [
    {
        id: "ad1",
        businessName: "Glow Beauty Studio",
        tagline: "Bridal makeup, facials and hair care",
        imageUrl:
            "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=900&h=500&q=80",
    },
    {
        id: "ad2",
        businessName: "Amma's Kitchen",
        tagline: "Fresh homemade meals delivered daily",
        imageUrl:
            "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=900&h=500&q=80",
    },
    {
        id: "ad3",
        businessName: "Kanchi Silks & Sarees",
        tagline: "Handpicked silks for every occasion",
        imageUrl:
            "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=900&h=500&q=80",
    },
];

// ======================================
// SIZE CONFIGURATION
// ======================================

const SIDE_PADDING = 8;
const CARD_HEIGHT = 170;
const CARD_RADIUS = 20;

export default function HomeAddSection({
    ads: propAds,
    onAdPress,
    autoPlayInterval = 3000,
}: AdvertisementSectionProps) {
    const { width } = useWindowDimensions();

    const [fetchedAds, setFetchedAds] = useState<AdItem[]>(SAMPLE_ADS);
    const ads = (propAds ?? fetchedAds).slice(0, 3);

    useEffect(() => {
        if (propAds !== undefined) return;

        let isMounted = true;
        async function loadMiddleBanners() {
            try {
                const res = await API.get("/middle-banners");
                const raw = res.data?.banners;
                if (isMounted && Array.isArray(raw) && raw.length > 0) {
                    const mapped: AdItem[] = raw
                        .map((b: any, idx: number) => ({
                            id: String(b._id || b.id || idx),
                            businessName: b.title || "Special Offer",
                            tagline: "",
                            imageUrl: resolveMediaUrl(b?.image),
                        }))
                        .filter((item) => item.imageUrl.length > 0);

                    if (mapped.length > 0) {
                        setFetchedAds(mapped);
                    }
                }
            } catch (err) {
                console.warn("Failed to fetch middle banners:", err);
            }
        }
        loadMiddleBanners();
        return () => {
            isMounted = false;
        };
    }, [propAds]);

    // One slide == one full screen width (required for pagingEnabled)
    const slideWidth = width;
    const cardWidth = width - SIDE_PADDING * 2;

    const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
    const indexRef = useRef(0);
    const isDragging = useRef(false);
    const [activeIndex, setActiveIndex] = useState(0);

    const scrollToIndex = useCallback(
        (index: number) => {
            scrollRef.current?.scrollTo({ x: index * slideWidth, animated: true });
            indexRef.current = index;
            setActiveIndex(index);
        },
        [slideWidth]
    );

    // Auto-slide
    useEffect(() => {
        if (ads.length <= 1) return;

        const timer = setInterval(() => {
            if (isDragging.current) return;
            const next = (indexRef.current + 1) % ads.length;
            scrollToIndex(next);
        }, autoPlayInterval);

        return () => clearInterval(timer);
    }, [ads.length, autoPlayInterval, scrollToIndex]);

    const handleMomentumEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
        isDragging.current = false;
        const index = Math.round(e.nativeEvent.contentOffset.x / slideWidth);
        const clamped = Math.max(0, Math.min(ads.length - 1, index));
        indexRef.current = clamped;
        setActiveIndex(clamped);
    };

    return (
        <View style={styles.container}>
            {/* AD SLIDER */}
            <ScrollView
                ref={scrollRef}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onScrollBeginDrag={() => {
                    isDragging.current = true;
                }}
                onMomentumScrollEnd={handleMomentumEnd}
                scrollEventThrottle={16}
            >
                {ads.map((ad) => (
                    <View key={ad.id} style={[styles.slide, { width: slideWidth }]}>
                        <Pressable
                            style={({ pressed }) => [
                                styles.cardShadow,
                                { width: cardWidth },
                                pressed && styles.cardPressed,
                            ]}
                            onPress={() => onAdPress?.(ad)}
                            accessibilityRole="button"
                            accessibilityLabel={ad.businessName}
                        >
                            <View style={styles.card}>
                                <Image
                                    source={{ uri: ad.imageUrl }}
                                    style={styles.image}
                                    resizeMode="cover"
                                />
                            </View>
                        </Pressable>
                    </View>
                ))}
            </ScrollView>

            {/* DOTS */}
            {/* {ads.length > 1 && (
                <View style={styles.dots} pointerEvents="none">
                    {ads.map((ad, index) => (
                        <View
                            key={ad.id}
                            style={[styles.dot, index === activeIndex && styles.dotActive]}
                        />
                    ))}
                </View>
            )} */}
        </View>
    );
}

// ======================================
// STYLES
// ======================================

const styles = StyleSheet.create({
    container: {
        marginTop: 0,
        marginBottom: 5,
    },

    // Extra vertical padding so shadows are not clipped by the ScrollView
    slide: {
        alignItems: "center",
        paddingTop: 0,
        paddingBottom: 0,
    },

    cardShadow: {
        height: CARD_HEIGHT,
        borderRadius: CARD_RADIUS,
        backgroundColor: "#FFFFFF",
        shadowColor: "#211921",
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.12,
        shadowRadius: 12,
        elevation: 5,
    },

    cardPressed: {
        opacity: 0.93,
        transform: [{ scale: 0.98 }],
    },

    card: {
        flex: 1,
        borderRadius: CARD_RADIUS,
        overflow: "hidden",
        backgroundColor: "#F3DCE5",
    },

    image: {
        position: "absolute",
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
        width: "100%",
        height: "100%",
    },

    dots: {
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 4,
    },

    dot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: "#E4D3DB",
        marginHorizontal: 3,
    },

    dotActive: {
        width: 20,
        backgroundColor: COLORS.brand,
    },
});