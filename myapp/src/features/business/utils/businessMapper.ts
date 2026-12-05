import { BusinessListingItem } from "../types/business.types";

const PLACEHOLDER_IMAGE =
  "https://images.unsplash.com/photo-1556742049-0a67c5574f73?auto=format&fit=crop&w=800&q=80";

export function mapBackendToBusinessListing(raw: any): BusinessListingItem {
  const images =
    Array.isArray(raw.images) && raw.images.length > 0
      ? raw.images
      : [PLACEHOLDER_IMAGE];

  const openTime = raw.timing?.openTime || "09:00 AM";
  const closeTime = raw.timing?.closeTime || "09:00 PM";
  const timings = `${openTime} - ${closeTime}`;

  const location = raw.landmark
    ? `${raw.landmark}, ${raw.city || "Chennai"}`
    : raw.city || "Chennai";

  const services =
    Array.isArray(raw.paymentMethods) && raw.paymentMethods.length > 0
      ? raw.paymentMethods
      : ["Cash", "UPI / GPay"];

  return {
    id: String(raw._id || raw.id || ""),
    name: raw.businessName || raw.name || "Business Name",
    category: raw.category || "General",
    subCategory: raw.subCategory || raw.category || "Services",
    rating: typeof raw.rating === "number" ? raw.rating : 4.8,
    reviewsCount: typeof raw.reviewsCount === "number" ? raw.reviewsCount : 12,
    location,
    address: raw.address || location,
    city: raw.city || "Chennai",
    distance: raw.distance || "1.5 km",
    description: raw.description || "Welcome to our business on WOW Directory.",
    about: raw.description || "Welcome to our business on WOW Directory.",
    isOpen: true,
    timings,
    specialities: services,
    phone: raw.phone || "+91 98401 23456",
    whatsapp: raw.whatsapp || raw.phone || "919840123456",
    isVerified: Boolean(raw.verified),
    isFeatured: raw.package === "Gold" || raw.package === "Diamond",
    isWomenOwned: true,
    isPremium: raw.package === "Gold" || raw.package === "Diamond",
    services,
    imageUrl: images[0],
    photos: images,
    establishedYear: raw.yearEstablished
      ? parseInt(raw.yearEstablished, 10) || 2023
      : 2023,
    founderName: raw.contactPerson || "Founder",
  };
}
