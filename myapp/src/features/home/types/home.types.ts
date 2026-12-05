export type TabType = "home" | "categories" | "add" | "saved" | "profile";

export interface CategoryItem {
  id: string;
  name: string;
  icon?: string;
  iconType?: string;
  active?: boolean;
}

export interface ExploreCategoryItem {
  id: string;
  name: string;
  iconName: string;
  imageUrl?: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  name?: string;
  imageUrl: string;
}

export interface PopularCategoryItem {
  id: string;
  name: string;
  iconName: string;
}

export interface VideoStoryItem {
  id: string;
  title: string;
  duration: string;
  imageUrl: string;
}

export interface HomeVideoItem {
  id: string;
  title: string;
  subtitle?: string;
  /** Local asset id returned by require(), or a remote video URL */
  source: number | string;
  /** Optional poster image shown before the video starts */
  thumbnail?: string;
  /** Shown until the real duration is available from the player */
  durationLabel?: string;
}

export interface TrendingItem {
  id: string;
  title: string;
  imageUrl: string;
}

export interface BusinessItem {
  id: string;
  name: string;
  category: string;
  categoryType?: string;
  rating: number | string;
  reviews?: string | number;
  reviewsCount?: number;
  location: string;
  image: string;
  imageUrl?: string;
  isSaved?: boolean;
}

export interface QuickActionItem {
  id: string;
  label: string;
  iconName: string;
}

export interface OfferBannerItem {
  id: string;
  title?: string;
  imageUrl: string;
}

export interface FeaturedBusinessItem {
  id: string;
  name: string;
  category: string;
  rating: number | string;
  city: string;
  imageUrl: string;
}

export interface DealOfferItem {
  id: string;
  discountBadge: string;
  businessName: string;
  imageUrl: string;
}

export interface NearYouBusinessItem {
  id: string;
  name: string;
  category: string;
  distance: string;
  rating: number | string;
  phone?: string;
  imageUrl: string;
}

export interface NewBusinessItem {
  id: string;
  name: string;
  imageUrl: string;
}

export interface SuccessStoryItem {
  id: string;
  entrepreneurName: string;
  businessName: string;
  quote: string;
  imageUrl: string;
}
