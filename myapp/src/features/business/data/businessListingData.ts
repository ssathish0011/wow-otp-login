import { BusinessCategory, BusinessListingItem } from "../types/business.types";
import { MASTER_BACKEND_CATEGORIES } from "../services/categoryService";

export const BUSINESS_CATEGORIES: BusinessCategory[] = MASTER_BACKEND_CATEGORIES;

export const CITIES_LIST = [
  "All Locations",
  "Chennai",
  "Coimbatore",
  "Bangalore",
  "Madurai",
  "Hyderabad",
  "Trichy",
];

export const SERVICES_FILTER_LIST = [
  "Home Delivery",
  "Store Pickup",
  "Online Consultation",
  "On-Site Service",
  "Custom Orders",
  "UPI / Cards Accepted",
  "Wheelchair Friendly",
];

export const POPULAR_SEARCH_TERMS = [
  "Bridal Makeup",
  "Silk Sarees",
  "Homemade Tiffin",
  "Aari Embroidery",
  "Catering Services",
  "Interior Design",
  "Clay Pottery",
  "Yoga Therapy",
];

// Empty list - only real businesses fetched from backend database will be displayed
export const ALL_BUSINESS_LISTINGS: BusinessListingItem[] = [];
