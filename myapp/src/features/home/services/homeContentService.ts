import API from "@/_duplicates/api/api";
import { resolveMediaUrl } from "@/shared/config/config";

import type { AdItem } from "../components/HomeAddSection";
import type { BannerSlide } from "../components/HeroBanner";
import type { HomeVideoItem } from "../types/home.types";

interface BackendBanner {
  _id?: string;
  id?: string;
  image?: string;
  title?: string;
  link?: string;
}

interface BackendCategory {
  _id?: string;
  id?: string;
  name?: string;
  image?: string;
  path?: string;
}

export interface BackendVideoStory {
  _id?: string;
  id?: string;
  video?: string;
  videoUrl?: string;
  thumbnail?: string;
  thumbnailUrl?: string;
  name?: string;
  company?: string;
  role?: string;
}

export interface HomeContent {
  banners: BannerSlide[];
  categories: BackendCategory[];
  ads: AdItem[];
  videos: HomeVideoItem[];
}

async function loadList<T>(url: string, key: string): Promise<T[]> {
  try {
    const res = await API.get(url);
    const raw = res.data?.[key];
    return Array.isArray(raw) ? (raw as T[]) : [];
  } catch (err) {
    console.warn(`Failed to load ${url}:`, err);
    return [];
  }
}

export function mapBanners(raw: BackendBanner[]): BannerSlide[] {
  return raw
    .map((banner, index) => {
      const id = String(banner._id ?? banner.id ?? index);
      const uri = banner.image
        ? resolveMediaUrl(banner.image)
        : banner._id
          ? resolveMediaUrl(`/api/banners/image/${banner._id}`)
          : "";
      return { id, uri, link: banner.link };
    })
    .filter((banner) => banner.uri.length > 0)
    .map((banner) => ({
      id: banner.id,
      image: { uri: banner.uri },
      link: banner.link,
    }));
}

export function mapMiddleBanners(raw: BackendBanner[]): AdItem[] {
  return raw
    .map((banner, index) => {
      const id = String(banner._id ?? banner.id ?? index);
      const imageUrl = banner.image
        ? resolveMediaUrl(banner.image)
        : banner._id
          ? resolveMediaUrl(`/api/middle-banners/image/${banner._id}`)
          : "";
      return {
        id,
        businessName: banner.title || "Special Offer",
        tagline: "",
        imageUrl,
      };
    })
    .filter((ad) => ad.imageUrl.length > 0);
}

export function mapVideoStories(raw: BackendVideoStory[]): HomeVideoItem[] {
  const stories: HomeVideoItem[] = [];

  raw.forEach((video, index) => {
    const rawVideo =
      video.videoUrl ||
      video.video ||
      (video._id ? `/api/videos/file/${video._id}` : "");
    const source = resolveMediaUrl(rawVideo);
    if (!source) return;

    const rawThumb =
      video.thumbnailUrl ||
      video.thumbnail ||
      (video._id ? `/api/videos/thumb/${video._id}` : "");

    const subtitle = [video.role?.trim(), video.company?.trim()]
      .filter(Boolean)
      .join(" · ");

    stories.push({
      id: String(video._id ?? video.id ?? `video-${index}`),
      title: video.name?.trim() || "Business Owner",
      subtitle: subtitle || undefined,
      source,
      thumbnail: resolveMediaUrl(rawThumb) || undefined,
    });
  });

  return stories;
}

export async function fetchHomeContent(): Promise<HomeContent> {
  const [banners, categories, middleBanners, videos] = await Promise.all([
    loadList<BackendBanner>("/banners", "banners"),
    loadList<BackendCategory>("/categories", "categories"),
    loadList<BackendBanner>("/middle-banners", "banners"),
    loadList<BackendVideoStory>("/videos", "videos"),
  ]);

  return {
    banners: mapBanners(banners),
    categories,
    ads: mapMiddleBanners(middleBanners),
    videos: mapVideoStories(videos),
  };
}
