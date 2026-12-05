import express from 'express';
import mongoose from 'mongoose';
import PromoBanner from '../models/PromoBanner.js';
import { sendStoredMedia } from '../utils/sendStoredMedia.js';
import { isValidBase64Image, normalizeBase64, stripImageAndAttachUrl } from '../utils/mediaValidation.js';

const router = express.Router();
const IMAGE_ROUTE_PREFIX = '/api/promo-banners/image';

const VALID_PLACEMENTS = new Set([
  'explore_horizontal',
  'featured_vertical',
  'more_categories_center',
  'bottom_left_vertical',
]);

const PROMO_LIST_FIELDS =
  'placement title link buttonText showOverlay badgeText heading description order status updatedAt createdAt';

// Fast in-memory caches for instant Home & Admin loading (~1-2ms)
let activePromoCache = null;
let adminPromoCache = null;
const imageCache = new Map();
const MAX_IMAGE_CACHE = 40;

const setImageCache = (id, dataUrl) => {
  if (!id || !dataUrl) return;
  const key = String(id);
  if (imageCache.size >= MAX_IMAGE_CACHE && !imageCache.has(key)) {
    const oldestKey = imageCache.keys().next().value;
    if (oldestKey) imageCache.delete(oldestKey);
  }
  imageCache.set(key, dataUrl);
};

const clearPromoListCache = () => {
  activePromoCache = null;
  adminPromoCache = null;
};

const sortByOrder = (list) =>
  [...list].sort((a, b) => {
    const orderDiff = (a.order ?? 0) - (b.order ?? 0);
    if (orderDiff !== 0) return orderDiff;
    return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
  });

const rebuildActiveCacheFromAdmin = () => {
  if (!adminPromoCache) {
    activePromoCache = null;
    return;
  }
  activePromoCache = sortByOrder(adminPromoCache.filter((b) => b.status === 'active'));
};

const withoutImage = (doc) => stripImageAndAttachUrl(doc, IMAGE_ROUTE_PREFIX);

// GET active promo banners for user-side sections (optional ?placement=explore_horizontal|featured_vertical)
router.get('/', async (req, res) => {
  const { placement } = req.query;

  const filterList = (list) => {
    if (placement && VALID_PLACEMENTS.has(placement)) {
      return list.filter((b) => b.placement === placement);
    }
    return list;
  };

  if (activePromoCache) {
    return res.status(200).json({ success: true, banners: filterList(activePromoCache) });
  }

  try {
    const raw = await PromoBanner.find({ status: 'active' })
      .select(PROMO_LIST_FIELDS)
      .sort({ order: 1, createdAt: -1 })
      .lean();
    const banners = raw.map(withoutImage);
    activePromoCache = banners;
    res.status(200).json({ success: true, banners: filterList(banners) });
  } catch (err) {
    console.error('Fetch promo banners error:', err.message);
    if (activePromoCache) {
      return res.status(200).json({ success: true, banners: filterList(activePromoCache) });
    }
    res.status(500).json({ success: false, message: 'Server error fetching promo banners' });
  }
});

// GET stored image binary by ID (instant in-memory cache + browser cache)
router.get('/image/:id', async (req, res) => {
  try {
    const id = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).end();
    }

    const cached = imageCache.get(id);
    if (cached) {
      return sendStoredMedia(req, res, cached, 'image/webp');
    }

    const banner = await PromoBanner.findById(id).select('image').lean();
    if (!banner || !banner.image) return res.status(404).end();
    setImageCache(id, banner.image);
    sendStoredMedia(req, res, banner.image, 'image/webp');
  } catch (err) {
    console.error('Promo banner image error:', err.message);
    res.status(404).end();
  }
});

// GET all promo banners for Admin (both active and inactive)
router.get('/admin/all', async (req, res) => {
  if (adminPromoCache) {
    return res.status(200).json({ success: true, banners: adminPromoCache });
  }
  try {
    const raw = await PromoBanner.find()
      .select(PROMO_LIST_FIELDS)
      .sort({ order: 1, createdAt: -1 })
      .lean();
    const banners = raw.map(withoutImage);
    adminPromoCache = banners;
    res.status(200).json({ success: true, banners });
  } catch (err) {
    console.error('Admin fetch promo banners error:', err.message);
    if (adminPromoCache) {
      return res.status(200).json({ success: true, banners: adminPromoCache });
    }
    res.status(500).json({ success: false, message: 'Server error fetching admin promo banners' });
  }
});

// CREATE a new promo banner (POST /admin) - fast write + immediate memory cache update
router.post('/admin', async (req, res) => {
  try {
    const {
      placement,
      image,
      title,
      link,
      buttonText,
      showOverlay,
      badgeText,
      heading,
      description,
      status,
    } = req.body;

    if (!placement || !VALID_PLACEMENTS.has(placement)) {
      return res.status(400).json({
        success: false,
        message: 'Valid placement is required',
      });
    }
    if (!isValidBase64Image(image)) {
      return res.status(400).json({
        success: false,
        message: 'A valid Base64 banner image (PNG, JPG, WEBP, GIF, AVIF) is required',
      });
    }

    const defaultTitleMap = {
      explore_horizontal: 'Explore Banner',
      featured_vertical: 'Featured Side Banner',
      more_categories_center: 'More Categories Center Banner',
      bottom_left_vertical: 'Bottom Left Banner',
    };
    const defaultTitle = defaultTitleMap[placement] || 'Promo Banner';
    const cleanImage = normalizeBase64(image);

    const newBanner = new PromoBanner({
      placement,
      image: cleanImage,
      title: (title || '').trim() || defaultTitle,
      link: (link || '').trim() || '/categories',
      buttonText:
        (buttonText || '').trim() ||
        (placement === 'more_categories_center' ? 'Explore Now' : 'Explore Categories'),
      showOverlay: Boolean(showOverlay),
      badgeText: (badgeText || '').trim(),
      heading: (heading || '').trim(),
      description: (description || '').trim(),
      order: 1,
      status: status === 'inactive' ? 'inactive' : 'active',
    });

    // Shift existing banners in this placement AND save new banner concurrently
    await Promise.all([
      PromoBanner.updateMany({ placement, _id: { $ne: newBanner._id } }, { $inc: { order: 1 } }),
      newBanner.save(),
    ]);

    const cleanBanner = withoutImage(newBanner);
    setImageCache(cleanBanner._id, cleanImage);

    if (adminPromoCache) {
      const shifted = adminPromoCache.map((b) =>
        b.placement === placement ? { ...b, order: (b.order ?? 1) + 1 } : b
      );
      adminPromoCache = sortByOrder([cleanBanner, ...shifted]);
      rebuildActiveCacheFromAdmin();
    } else {
      clearPromoListCache();
    }

    res.status(201).json({
      success: true,
      banner: cleanBanner,
      message: 'Promo banner uploaded and saved to DB successfully',
    });
  } catch (err) {
    console.error('Create promo banner error:', err);
    res.status(500).json({ success: false, message: 'Failed to create promo banner' });
  }
});

// REORDER promo banners (PUT /admin/reorder/bulk)
router.put('/admin/reorder/bulk', async (req, res) => {
  try {
    const { items } = req.body; // [{ id, order }]
    if (Array.isArray(items) && items.length > 0) {
      await PromoBanner.bulkWrite(
        items.map((item, idx) => ({
          updateOne: {
            filter: { _id: item.id },
            update: { $set: { order: item.order ?? idx + 1 } },
          },
        }))
      );

      if (adminPromoCache) {
        const orderMap = new Map(items.map((item, idx) => [String(item.id), item.order ?? idx + 1]));
        adminPromoCache = sortByOrder(
          adminPromoCache.map((b) =>
            orderMap.has(String(b._id)) ? { ...b, order: orderMap.get(String(b._id)) } : b
          )
        );
        rebuildActiveCacheFromAdmin();
      } else {
        clearPromoListCache();
      }
    }

    res.status(200).json({
      success: true,
      banners: adminPromoCache || [],
      message: 'Promo banner order updated',
    });
  } catch (err) {
    console.error('Reorder promo banners error:', err);
    res.status(500).json({ success: false, message: 'Failed to reorder promo banners' });
  }
});

// UPDATE promo banner (PUT /admin/:id)
router.put('/admin/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid promo banner ID' });
    }
    const {
      placement,
      image,
      title,
      link,
      buttonText,
      showOverlay,
      badgeText,
      heading,
      description,
      status,
      order,
    } = req.body;

    const updateFields = {};
    if (placement !== undefined && VALID_PLACEMENTS.has(placement)) {
      updateFields.placement = placement;
    }
    if (image !== undefined && image !== '') {
      if (!isValidBase64Image(image)) {
        return res.status(400).json({
          success: false,
          message: 'Banner image must be a valid Base64 image (PNG, JPG, WEBP, GIF, AVIF)',
        });
      }
      updateFields.image = normalizeBase64(image);
    }
    if (title !== undefined) updateFields.title = String(title).trim();
    if (link !== undefined) updateFields.link = String(link).trim() || '/categories';
    if (buttonText !== undefined) updateFields.buttonText = String(buttonText).trim();
    if (showOverlay !== undefined) updateFields.showOverlay = Boolean(showOverlay);
    if (badgeText !== undefined) updateFields.badgeText = String(badgeText).trim();
    if (heading !== undefined) updateFields.heading = String(heading).trim();
    if (description !== undefined) updateFields.description = String(description).trim();
    if (status !== undefined) updateFields.status = status === 'inactive' ? 'inactive' : 'active';
    if (order !== undefined) updateFields.order = Number(order);

    const updatedRaw = await PromoBanner.findByIdAndUpdate(
      id,
      { $set: updateFields },
      { new: true }
    )
      .select(PROMO_LIST_FIELDS)
      .lean();

    if (!updatedRaw) {
      return res.status(404).json({ success: false, message: 'Promo banner not found' });
    }
    const updated = withoutImage(updatedRaw);

    if (updateFields.image) setImageCache(id, updateFields.image);

    if (adminPromoCache) {
      adminPromoCache = sortByOrder(
        adminPromoCache.map((b) => (String(b._id) === String(id) ? updated : b))
      );
      rebuildActiveCacheFromAdmin();
    } else {
      clearPromoListCache();
    }

    res.status(200).json({
      success: true,
      banner: updated,
      message: 'Promo banner updated successfully',
    });
  } catch (err) {
    console.error('Update promo banner error:', err);
    res.status(500).json({ success: false, message: 'Failed to update promo banner' });
  }
});

// DELETE promo banner (DELETE /admin/:id)
router.delete('/admin/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid promo banner ID' });
    }
    const banner = await PromoBanner.findByIdAndDelete(id).select('_id').lean();
    if (!banner) {
      return res.status(404).json({ success: false, message: 'Promo banner not found' });
    }
    imageCache.delete(String(id));

    if (adminPromoCache) {
      adminPromoCache = adminPromoCache.filter((b) => String(b._id) !== String(id));
      rebuildActiveCacheFromAdmin();
    } else {
      clearPromoListCache();
    }

    res.status(200).json({ success: true, message: 'Promo banner deleted successfully' });
  } catch (err) {
    console.error('Delete promo banner error:', err);
    res.status(500).json({ success: false, message: 'Failed to delete promo banner' });
  }
});

export default router;
