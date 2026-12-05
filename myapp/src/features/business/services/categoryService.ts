import API from "@/_duplicates/api/api";
import { BusinessCategory, IoniconName } from "../types/business.types";
import { CategoryItem } from "@/features/business-onboarding/types/addBusiness.types";

export const CATEGORY_ICON_MAP: Record<string, IoniconName> = {
  jewellery: "diamond-outline",
  fashion: "shirt-outline",
  beauty_spa: "sparkles-outline",
  food: "restaurant-outline",
  textiles: "color-palette-outline",
  women_business: "ribbon-outline",
  organic_grocery: "leaf-outline",
  bakery: "nutrition-outline",
  makeup_artist: "brush-outline",
  salon_ayurveda: "cut-outline",
  corporate_gifting: "gift-outline",
  home_decor: "bed-outline",
  education: "school-outline",
  photography: "camera-outline",
  interior_design: "home-outline",
  travel: "airplane-outline",
  healthcare: "medkit-outline",
  handmade_crafts: "hand-left-outline",
  event_management: "calendar-outline",
  professional_services: "briefcase-outline",
};

export const MASTER_BACKEND_CATEGORIES: BusinessCategory[] = [
  {
    id: "jewellery",
    name: "Jewellery",
    iconName: "diamond-outline",
    subcategories: [
      "Imitation Jewellery",
      "Bridal Jewellery Sets",
      "Handmade Jewellery",
      "Gold & Diamond Jewellery",
      "Silver Ornaments & Articles",
      "Fashion & Trendy Jewellery",
      "Antique & Temple Jewellery",
      "Terracotta Jewellery",
      "Beaded & Pearl Jewellery",
      "Kundan & Polki Jewellery",
      "Oxidised Silver Jewellery",
      "Jewellery Repair & Polishing",
      "Gold Plated Bangles & Chains",
      "Earrings, Nose Pins & Maang Tikka",
    ],
  },
  {
    id: "fashion",
    name: "Fashion",
    iconName: "shirt-outline",
    subcategories: [
      "Ladies Boutiques",
      "Designer Sarees & Drapes",
      "Aari Work & Hand Embroidery",
      "Blouse Stitching & Tailoring",
      "Custom Gowns & Western Wear",
      "Kurtis & Salwar Sets",
      "Bridal Trousseau & Lehengas",
      "Kids Boutique & Festive Wear",
      "Maternity Wear & Nursing Clothing",
      "Rental Outfits & Costumes",
      "Maggam Work Specialists",
      "Churidar & Anarkali Custom Tailors",
      "Ready Made Garments & Leggings",
      "Nightwear & Lingerie Boutiques",
    ],
  },
  {
    id: "beauty_spa",
    name: "Beauty & Spa",
    iconName: "sparkles-outline",
    subcategories: [
      "Women Beauty Parlours",
      "Skin Care & Facial Clinics",
      "Hair Spa & Treatments",
      "Pedicure & Manicure Studios",
      "Nail Art & Extensions",
      "Body Polishing & Massage",
      "Herbal & Organic Facials",
      "Threading & Waxing Services",
      "Bridal Pre-Grooming Packages",
      "Home Salon Services",
      "Hair Straightening & Keratin",
      "D-Tan & Bleach Services",
      "Anti-Aging Treatments",
      "Eyebrow Microblading & Lashes",
    ],
  },
  {
    id: "food",
    name: "Food",
    iconName: "restaurant-outline",
    subcategories: [
      "Event & Wedding Catering",
      "Homemade Pickles & Podis",
      "Cloud Kitchen & Meals",
      "Traditional Sweets & Savouries",
      "Healthy Millet Foods",
      "Tiffin & Dabba Services",
      "Snacks & Chaat Points",
      "Organic Jaggery & Snacks",
      "North & South Indian Catering",
      "Party Bulk Food Orders",
      "Baking & Desserts Catering",
      "Diet & Nutrition Meal Prep",
      "Biryani & Special Non-Veg",
      "Frozen & Ready-to-Cook Treats",
    ],
  },
  {
    id: "textiles",
    name: "Textiles",
    iconName: "color-palette-outline",
    subcategories: [
      "Kanchipuram Silk Sarees",
      "Wholesale Cotton Sarees",
      "Dress Materials & Cut Pieces",
      "Linen & Handloom Sarees",
      "Bedspreads & Home Linen",
      "Fabric Dyeing & Printing",
      "Chanderi & Banarasi Silks",
      "Embroidery Raw Materials",
      "Uniform Fabrics & Supplies",
      "Curtain & Upholstery Cloth",
      "Pure Georgette & Chiffon",
      "Block Print & Kalamkari Fab",
      "Silk Dhotis & Angavastrams",
      "Lining & Canvas Fabrics",
    ],
  },
  {
    id: "women_business",
    name: "Women Business",
    iconName: "ribbon-outline",
    subcategories: [
      "Homepreneurs & Solo Founders",
      "Women SHG (Self Help Group) Hubs",
      "Eco-Friendly Bag Makers",
      "Handmade Soap Manufacturers",
      "Reselling & Social Sellers",
      "Customised Return Gifts",
      "Crochet & Knitting Artists",
      "Candle & Fragrance Makers",
      "Clay Pot & Ceramic Crafters",
      "Organic Masala Producers",
      "Handloom Weavers Collective",
      "Women Co-working Spaces",
    ],
  },
  {
    id: "organic_grocery",
    name: "Organic & Grocery",
    iconName: "leaf-outline",
    subcategories: [
      "Cold Pressed Wood-Churn Oils",
      "Traditional Native Rices",
      "Chemical-Free Pulses & Grains",
      "Raw Forest Honey & Bee Pollen",
      "A2 Desi Cow Ghee & Butter",
      "Organic Vegetables & Greens",
      "Herbal Teas & Infusions",
      "Dry Fruits, Nuts & Seeds",
      "Naturally Brewed Vinegars",
      "Millet Noodles & Pastas",
      "Ayurvedic Daily Supplements",
      "Farm Fresh Dairy Products",
    ],
  },
  {
    id: "bakery",
    name: "Bakery",
    iconName: "nutrition-outline",
    subcategories: [
      "Customised Birthday Cakes",
      "Designer Wedding Tier Cakes",
      "Eggless Cakes & Brownies",
      "Artisan Sourdough & Breads",
      "Cupcakes & Cake Pops",
      "Gluten-Free & Keto Bakes",
      "Macarons & French Pastries",
      "Tea Cakes & Dry Fruit Bakes",
      "Jar Cakes & Dessert Cups",
      "Cheesecakes & Tarts",
      "Handmade Chocolates & Truffles",
      "Fondant & 3D Realistic Cakes",
    ],
  },
  {
    id: "makeup_artist",
    name: "Makeup Artist",
    iconName: "brush-outline",
    subcategories: [
      "HD Bridal Makeover Artists",
      "Airbrush Makeup Specialists",
      "Traditional Muhurtham Makeup",
      "Reception & Sangeet Looks",
      "Celebrity & Editorial Makeup",
      "Guest & Family Makeup Packages",
      "Saree Draping & Ironing",
      "Bridal Hair Styling & Flowers",
      "Pre-Wedding Shoot Makeovers",
      "Bridal Mehndi Artists",
      "Personal Grooming Classes",
      "Destination Wedding Stylists",
    ],
  },
  {
    id: "salon_ayurveda",
    name: "Salon & Ayurveda",
    iconName: "cut-outline",
    subcategories: [
      "Unisex Family Salons",
      "Ayurvedic Panchakarma Centres",
      "Herbal Hair Oil Massage",
      "Scalp Treatment & Dandruff Cure",
      "Ayurvedic Pain Relief Therapy",
      "Skin Glow Herbal Treatments",
      "Body Detox & Steam Bath",
      "Post-Natal Mother Care",
      "Stress Relief Head Massage",
      "Nadi Pariksha & Consultation",
      "Herbal Foot Reflexology",
      "Shirodhara & Herbal Therapy",
    ],
  },
  {
    id: "corporate_gifting",
    name: "Corporate Gifting",
    iconName: "gift-outline",
    subcategories: [
      "Customised Logo Diaries & Pens",
      "Eco-Friendly Jute Gift Bags",
      "Festive Dry Fruit Gift Boxes",
      "Brass & Silver Gift Articles",
      "Personalised Water Bottles & Mugs",
      "Premium Sweet Hampers",
      "Tech Gadgets & USB Gifts",
      "Handcrafted Wooden Desk Sets",
      "Welcome Kits for Employees",
      "Awards, Trophies & Mementos",
      "Luxury Perfume & Candle Sets",
    ],
  },
  {
    id: "home_decor",
    name: "Home Decor",
    iconName: "bed-outline",
    subcategories: [
      "Tanjore & Antique Paintings",
      "Brass Idols & Traditional Diyas",
      "Handmade Ceramic Vases & Pots",
      "Macrame Wall Hangings",
      "Customized Name Boards",
      "Designer Curtains & Blinds",
      "Indoor Plants & Planters",
      "Carpets, Rugs & Dhurries",
      "Cushion Covers & Throws",
      "Scented Candles & Urli Bowls",
      "Wall Mirrors & Wooden Frames",
    ],
  },
  {
    id: "education",
    name: "Education",
    iconName: "school-outline",
    subcategories: [
      "Tuition for School Students",
      "NEET & JEE Coaching Centres",
      "Spoken English & IELTS Prep",
      "Hindi & Foreign Language Hubs",
      "Abacus & Vedic Maths Classes",
      "Coding & Robotics for Kids",
      "Music, Dance & Classical Art",
      "Drawing, Painting & Pottery",
      "Montessori & Day Care Centres",
      "Bank Exam & TNPSC Coaching",
      "Handwriting & Calligraphy",
    ],
  },
  {
    id: "photography",
    name: "Photography",
    iconName: "camera-outline",
    subcategories: [
      "Wedding Candid Photography",
      "Traditional Video Coverage",
      "Maternity & Baby Shoots",
      "Pre-Wedding Outdoor Shoots",
      "Birthday & Family Events",
      "Product & Food Photography",
      "Fashion & Model Portfolios",
      "Cinematic Drone Videography",
      "Photo Frame Making & Albums",
      "Passport Size & Instant Prints",
      "Corporate Event Coverage",
    ],
  },
  {
    id: "interior_design",
    name: "Interior Design",
    iconName: "home-outline",
    subcategories: [
      "Modular Kitchen Specialists",
      "Living Room Wardrobe & Storage",
      "False Ceiling & Lighting Work",
      "Custom Wallpaper & Painting",
      "Woodwork & Carpentry Services",
      "Office & Commercial Interiors",
      "Pooja Room Customised Design",
      "Balcony Gardening Setup",
      "Turnkey Home Renovation",
      "3D Architectural Elevation",
    ],
  },
  {
    id: "travel",
    name: "Travel",
    iconName: "airplane-outline",
    subcategories: [
      "Women-Only Solo/Group Tours",
      "Family Pilgrimage Packages",
      "Outstation Cab Booking & Rentals",
      "Flight, Train & Bus Ticketing",
      "Passport & Visa Assistance",
      "Weekend Gateway Homestays",
      "International Holiday Packages",
      "Hill Station Honeymoon Packages",
      "Tempo Traveller & Van Rentals",
      "Adventure Treks & Camping",
    ],
  },
  {
    id: "healthcare",
    name: "Healthcare",
    iconName: "medkit-outline",
    subcategories: [
      "Women Wellness & Gynae Clinics",
      "Dental Care & Smile Clinics",
      "Pediatric Child Care Centres",
      "Physiotherapy & Rehab Clinics",
      "Eye Care & Opticals Showrooms",
      "Diagnostics, Blood & Lab Tests",
      "Nutritionists & Diet Experts",
      "Home Elderly Care & Nursing",
      "Yoga Therapy & Wellness Hubs",
      "Pharmacy & Home Delivery",
    ],
  },
  {
    id: "handmade_crafts",
    name: "Handmade Crafts",
    iconName: "hand-left-outline",
    subcategories: [
      "Terracotta & Clay Jewellery",
      "Silk Thread Bangles & Hairpins",
      "Resin Art Clocks & Trays",
      "Crochet Soft Toys & Bags",
      "Quilling Art & Greeting Cards",
      "Embroidery Hoops & Wall Art",
      "Handmade Scented Soaps",
      "Decoupage & Bottle Painting",
      "Personalised Gift Hampers",
      "Felt & Foam Kids Craft Items",
    ],
  },
  {
    id: "event_management",
    name: "Event Management",
    iconName: "calendar-outline",
    subcategories: [
      "End-to-End Wedding Planners",
      "Birthday Theme Party Decorators",
      "Ear Piercing & Puberty Functions",
      "Corporate Conference Organisers",
      "Stage Sound, Light & Truss",
      "Balloon, Floral & Entry Archs",
      "Anchor, Magician & Emcee",
      "DJ & Live Orchestra Music",
      "Photobooth & 360 Selfie Booth",
      "Welcome Girls & Hospitality Team",
    ],
  },
  {
    id: "professional_services",
    name: "Professional Services",
    iconName: "briefcase-outline",
    subcategories: [
      "Chartered Accountants & Audit",
      "GST Registration & Tax Filing",
      "Legal Advisors & Lawyers",
      "Company Registration & MSME",
      "Digital Marketing & SEO Services",
      "Website & Mobile App Developers",
      "Content Writers & Translators",
      "Graphic Designers & Logo Artists",
      "Insurance Agents & Planners",
      "Architectural Plan Approval",
    ],
  },
];

let cachedCategories: BusinessCategory[] | null = null;

/**
 * Fetch all categories directly from backend API:
 * - GET /api/categories (MongoDB categories with `image` and `path`)
 * - GET /api/business/categories (subcategories catalog)
 * Falls back gracefully to MASTER_BACKEND_CATEGORIES if backend is unavailable.
 */
export async function fetchBackendCategories(): Promise<BusinessCategory[]> {
  if (cachedCategories && cachedCategories.length > 0) {
    return cachedCategories;
  }
  try {
    const [dbResult, catalogResult] = await Promise.allSettled([
      API.get("/categories"),
      API.get("/business/categories"),
    ]);

    const rawCatalog =
      catalogResult.status === "fulfilled"
        ? catalogResult.value.data?.categories
        : null;

    const catalog: BusinessCategory[] =
      Array.isArray(rawCatalog) && rawCatalog.length > 0
        ? rawCatalog.map((c: any) => ({
            id: c.id,
            name: c.name,
            iconName: CATEGORY_ICON_MAP[c.id] || "grid-outline",
            subcategories: Array.isArray(c.subCategories) ? c.subCategories : [],
          }))
        : MASTER_BACKEND_CATEGORIES;

    const dbRaw =
      dbResult.status === "fulfilled" ? dbResult.value.data?.categories : null;

    if (Array.isArray(dbRaw) && dbRaw.length > 0) {
      const merged: BusinessCategory[] = dbRaw.map((c: any, idx: number) => {
        const name = String(c.name || "Category").trim();
        const cleanName = name.toLowerCase().replace(/[^a-z0-9]/g, "");
        const catalogMatch = catalog.find((item) => {
          const itemClean = item.name.toLowerCase().replace(/[^a-z0-9]/g, "");
          return (
            itemClean === cleanName ||
            itemClean.includes(cleanName) ||
            cleanName.includes(itemClean)
          );
        });

        return {
          id: String(c._id || c.id || idx),
          name,
          iconName: catalogMatch?.iconName || "grid-outline",
          image:
            c.image ||
            (c._id ? `/api/categories/image/${c._id}` : undefined),
          path: c.path,
          subcategories: catalogMatch?.subcategories ?? [],
        };
      });
      cachedCategories = merged;
      return merged;
    }

    if (Array.isArray(rawCatalog) && rawCatalog.length > 0) {
      cachedCategories = catalog;
      return catalog;
    }
  } catch (err) {
    console.log("Categories fetched from fallback catalog:", err);
  }
  return MASTER_BACKEND_CATEGORIES;
}

export function mapToOnboardingCategories(categories: BusinessCategory[]): {
  popular: CategoryItem[];
  extended: CategoryItem[];
} {
  const popularIds = [
    "fashion",
    "beauty_spa",
    "salon_ayurveda",
    "textiles",
    "jewellery",
    "food",
    "home_decor",
    "event_management",
  ];

  const extended: CategoryItem[] = categories.map((c) => ({
    id: c.id,
    name: c.name,
    icon: c.iconName,
    popular: popularIds.includes(c.id),
  }));

  const popular = extended.filter((c) => c.popular);
  return { popular, extended };
}
