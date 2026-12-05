import express from 'express';
import mongoose from 'mongoose';
import MiddleBanner from '../models/MiddleBanner.js';
import { sendStoredMedia } from '../utils/sendStoredMedia.js';
import { isValidBase64Image, normalizeBase64, stripImageAndAttachUrl } from '../utils/mediaValidation.js';

const router = express.Router();

const MIDDLE_LIST_FIELDS = 'link title order status updatedAt createdAt';
const IMAGE_ROUTE_PREFIX = '/api/middle-banners/image';

// Fast in-memory caches (~2ms response)
let activeMiddleCache = null;
let adminMiddleCache = null;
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

const clearMiddleCache = () => {
  activeMiddleCache = null;
  adminMiddleCache = null;
};

const withoutImage = (doc) => stripImageAndAttachUrl(doc, IMAGE_ROUTE_PREFIX);

// GET active middle banners (metadata + imageUrl; image binary served via /image/:id)
router.get('/', async (req, res) => {
  if (activeMiddleCache) {
    return res.status(200).json({ success: true, banners: activeMiddleCache });
  }
  try {
    const raw = await MiddleBanner.find({ status: 'active' })
      .select(MIDDLE_LIST_FIELDS)
      .sort({ order: 1, createdAt: -1 })
      .lean();
    const banners = raw.map(withoutImage);
    activeMiddleCache = banners;
    res.status(200).json({ success: true, banners });
  } catch (err) {
    console.error('Fetch middle banners error:', err.message);
    if (activeMiddleCache) {
      return res.status(200).json({ success: true, banners: activeMiddleCache });
    }
    res.status(500).json({ success: false, message: 'Server error fetching middle banners' });
  }
});

// PUBLIC: GET stored middle banner image binary by ID
router.get('/image/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).end();
    }

    const cached = imageCache.get(id);
    if (cached) {
      return sendStoredMedia(req, res, cached, 'image/webp');
    }

    const banner = await MiddleBanner.findById(id).select('image').lean();
    if (!banner || !banner.image) return res.status(404).end();
    setImageCache(id, banner.image);
    return sendStoredMedia(req, res, banner.image, 'image/webp');
  } catch (err) {
    console.error('Middle banner image error:', err.message);
    return res.status(404).end();
  }
});

// GET all middle banners for Admin
router.get('/admin/all', async (req, res) => {
  try {
    if (adminMiddleCache) {
      return res.status(200).json({ success: true, banners: adminMiddleCache });
    }
    const raw = await MiddleBanner.find()
      .select(MIDDLE_LIST_FIELDS)
      .sort({ order: 1, createdAt: -1 })
      .lean();
    const banners = raw.map(withoutImage);
    adminMiddleCache = banners;
    res.status(200).json({ success: true, banners });
  } catch (err) {
    console.error('Admin fetch middle banners error:', err.message);
    if (adminMiddleCache) {
      return res.status(200).json({ success: true, banners: adminMiddleCache });
    }
    res.status(500).json({ success: false, message: 'Server error fetching admin middle banners' });
  }
});

// CREATE middle banner (puts new banner at #1) - strictly stores Base64 in DB
router.post('/admin', async (req, res) => {
  try {
    const { image, link, title, status } = req.body;
    if (!isValidBase64Image(image)) {
      return res.status(400).json({
        success: false,
        message: 'A valid Base64 image (PNG, JPG, WEBP, GIF, AVIF) is required'
      });
    }

    await MiddleBanner.updateMany({}, { $inc: { order: 1 } });

    const count = await MiddleBanner.countDocuments();
    const cleanImage = normalizeBase64(image);
    const newBanner = new MiddleBanner({
      image: cleanImage,
      link: link || '/',
      title: title || `Middle Banner #${count + 1}`,
      order: 1,
      status: status || 'active'
    });

    await newBanner.save();
    setImageCache(newBanner._id, cleanImage);
    clearMiddleCache();
    res.status(201).json({
      success: true,
      banner: withoutImage(newBanner),
      message: 'Middle banner uploaded successfully'
    });
  } catch (err) {
    console.error('Create middle banner error:', err);
    res.status(500).json({ success: false, message: 'Failed to create middle banner' });
  }
});

// REORDER middle banners (PUT /admin/reorder/bulk)
router.put('/admin/reorder/bulk', async (req, res) => {
  try {
    const { items } = req.body;
    if (Array.isArray(items)) {
      await Promise.all(
        items.map((item, idx) =>
          MiddleBanner.findByIdAndUpdate(item.id, { order: item.order ?? idx + 1 })
        )
      );
    }
    clearMiddleCache();
    const raw = await MiddleBanner.find()
      .select(MIDDLE_LIST_FIELDS)
      .sort({ order: 1, createdAt: -1 })
      .lean();
    const banners = raw.map(withoutImage);
    res.status(200).json({ success: true, banners, message: 'Middle banner order updated' });
  } catch (err) {
    console.error('Reorder middle banners error:', err);
    res.status(500).json({ success: false, message: 'Failed to reorder middle banners' });
  }
});

// UPDATE middle banner (PUT /admin/:id) - preserves existing Base64 unless a new Base64 is uploaded
router.put('/admin/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { image, link, title, status, order } = req.body;

    const banner = await MiddleBanner.findById(id);
    if (!banner) {
      return res.status(404).json({ success: false, message: 'Middle banner not found' });
    }

    if (image !== undefined && image !== '') {
      if (!isValidBase64Image(image)) {
        return res.status(400).json({
          success: false,
          message: 'Image must be a valid Base64 image (PNG, JPG, WEBP, GIF, AVIF)'
        });
      }
      banner.image = normalizeBase64(image);
    }
    if (link !== undefined) banner.link = link;
    if (title !== undefined) banner.title = title;
    if (status !== undefined) banner.status = status;
    if (order !== undefined) banner.order = order;

    await banner.save();
    if (image) setImageCache(id, banner.image);
    clearMiddleCache();
    res.status(200).json({
      success: true,
      banner: withoutImage(banner),
      message: 'Middle banner updated successfully'
    });
  } catch (err) {
    console.error('Update middle banner error:', err);
    res.status(500).json({ success: false, message: 'Failed to update middle banner' });
  }
});

// DELETE middle banner (DELETE /admin/:id)
router.delete('/admin/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const banner = await MiddleBanner.findByIdAndDelete(id);
    if (!banner) {
      return res.status(404).json({ success: false, message: 'Middle banner not found' });
    }
    imageCache.delete(String(id));
    clearMiddleCache();
    res.status(200).json({ success: true, message: 'Middle banner deleted successfully' });
  } catch (err) {
    console.error('Delete middle banner error:', err);
    res.status(500).json({ success: false, message: 'Failed to delete middle banner' });
  }
});

export default router;
