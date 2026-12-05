import express from 'express';
import mongoose from 'mongoose';
import MoreCategory from '../models/MoreCategory.js';
import { verifyAdmin } from '../middleware/authMiddleware.js';
import { sendStoredMedia } from '../utils/sendStoredMedia.js';
import { isValidBase64Image, normalizeBase64, stripImageAndAttachUrl } from '../utils/mediaValidation.js';

const router = express.Router();

const VALID_SIDES = new Set(['left', 'right']);
const LIST_FIELDS = 'side name description link buttonText order status updatedAt createdAt';
const IMAGE_ROUTE_PREFIX = '/api/more-categories/image';

// Fast in-memory caches for instant Home & Admin loading (~1-2ms)
let adminMoreCatCache = null;
const imageCache = new Map();
const MAX_IMAGE_CACHE = 80;

const setImageCache = (id, dataUrl) => {
  if (!id || !dataUrl) return;
  const key = String(id);
  if (imageCache.size >= MAX_IMAGE_CACHE && !imageCache.has(key)) {
    const oldestKey = imageCache.keys().next().value;
    if (oldestKey) imageCache.delete(oldestKey);
  }
  imageCache.set(key, dataUrl);
};

const clearListCache = () => {
  adminMoreCatCache = null;
};

const sortByOrder = (list) =>
  [...list].sort((a, b) => {
    const orderDiff = (a.order ?? 0) - (b.order ?? 0);
    if (orderDiff !== 0) return orderDiff;
    return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
  });

const withoutImage = (doc) => stripImageAndAttachUrl(doc, IMAGE_ROUTE_PREFIX);

const sanitizeLink = (raw) => {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return '/business-listing';
  // Block javascript:, data:, vbscript: XSS links
  if (/^(javascript|vbscript|data):/i.test(trimmed)) {
    return '/business-listing';
  }
  if (
    trimmed.startsWith('/') ||
    trimmed.startsWith('#') ||
    /^https?:\/\//i.test(trimmed)
  ) {
    return trimmed.slice(0, 500);
  }
  return `https://${trimmed}`.slice(0, 500);
};

const isValidImageValue = (value) => isValidBase64Image(value);

const ensureAdminCache = async () => {
  if (adminMoreCatCache) return adminMoreCatCache;
  const raw = await MoreCategory.find()
    .select(LIST_FIELDS)
    .sort({ order: 1, createdAt: -1 })
    .lean();
  const docs = raw.map(withoutImage);
  adminMoreCatCache = docs;
  return docs;
};

const buildPublicResponse = (allDocs, sideFilter) => {
  const leftTotal = allDocs.filter((c) => c.side === 'left').length;
  const rightTotal = allDocs.filter((c) => c.side === 'right').length;
  const activeAll = sortByOrder(allDocs.filter((c) => c.status === 'active'));
  const left = activeAll.filter((c) => c.side === 'left');
  const right = activeAll.filter((c) => c.side === 'right');

  let categories = activeAll;
  if (sideFilter && VALID_SIDES.has(sideFilter)) {
    categories = sideFilter === 'left' ? left : right;
  }

  return {
    success: true,
    categories,
    left,
    right,
    meta: {
      leftTotal,
      rightTotal,
      totalInDb: allDocs.length,
    },
  };
};

// PUBLIC: GET active More Categories for Home page (optional ?side=left|right)
router.get('/', async (req, res) => {
  const { side } = req.query;
  res.set('Cache-Control', 'no-cache');
  try {
    const allDocs = await ensureAdminCache();
    return res.status(200).json(buildPublicResponse(allDocs, side));
  } catch (err) {
    console.error('Fetch more categories error:', err.message);
    if (adminMoreCatCache) {
      return res.status(200).json(buildPublicResponse(adminMoreCatCache, side));
    }
    return res.status(500).json({
      success: false,
      message: 'Server error fetching more categories',
    });
  }
});

// PUBLIC: GET stored image binary by ID (instant LRU memory cache + browser cache)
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

    const item = await MoreCategory.findById(id).select('image').lean();
    if (!item || !item.image) return res.status(404).end();
    setImageCache(id, item.image);
    return sendStoredMedia(req, res, item.image, 'image/webp');
  } catch (err) {
    console.error('More category image error:', err.message);
    return res.status(404).end();
  }
});

// ADMIN: GET all More Categories (both active & hidden)
router.get('/admin/all', verifyAdmin, async (req, res) => {
  res.set('Cache-Control', 'no-cache');
  try {
    const docs = await ensureAdminCache();
    return res.status(200).json({ success: true, categories: docs });
  } catch (err) {
    console.error('Admin fetch more categories error:', err.message);
    if (adminMoreCatCache) {
      return res.status(200).json({ success: true, categories: adminMoreCatCache });
    }
    return res.status(500).json({
      success: false,
      message: 'Server error fetching admin more categories',
    });
  }
});

// ADMIN: CREATE a new More Category (POST /admin)
router.post('/admin', verifyAdmin, async (req, res) => {
  try {
    const { side, name, description, image, link, buttonText, status } = req.body;

    if (!side || !VALID_SIDES.has(side)) {
      return res.status(400).json({
        success: false,
        message: 'Valid side ("left" or "right") is required',
      });
    }

    const cleanName = String(name || '').trim();
    if (!cleanName || cleanName.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Category title is required (at least 2 characters)',
      });
    }

    if (!isValidImageValue(image)) {
      return res.status(400).json({
        success: false,
        message: 'A valid Base64 category image (JPG, PNG, WEBP, GIF, AVIF) is required',
      });
    }

    const cleanImage = normalizeBase64(image);
    const newItem = new MoreCategory({
      side,
      name: cleanName.slice(0, 120),
      description: String(description || '').trim().slice(0, 300),
      image: cleanImage,
      link: sanitizeLink(link),
      buttonText: String(buttonText || '').trim().slice(0, 40) || 'Read More',
      order: 1,
      status: status === 'inactive' ? 'inactive' : 'active',
    });

    await Promise.all([
      MoreCategory.updateMany({ side, _id: { $ne: newItem._id } }, { $inc: { order: 1 } }),
      newItem.save(),
    ]);

    const cleanItem = withoutImage(newItem);
    setImageCache(cleanItem._id, image.trim());

    if (adminMoreCatCache) {
      const shifted = adminMoreCatCache.map((c) =>
        c.side === side ? { ...c, order: (c.order ?? 1) + 1 } : c
      );
      adminMoreCatCache = sortByOrder([cleanItem, ...shifted]);
    } else {
      clearListCache();
    }

    return res.status(201).json({
      success: true,
      category: cleanItem,
      message: 'Category saved to DB successfully',
    });
  } catch (err) {
    console.error('Create more category error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to create category',
    });
  }
});

// ADMIN: BULK SEED / IMPORT default categories (POST /admin/bulk)
router.post('/admin/bulk', verifyAdmin, async (req, res) => {
  try {
    const { items } = req.body;
    if (!Array.isArray(items) || items.length === 0 || items.length > 20) {
      return res.status(400).json({
        success: false,
        message: 'Provide between 1 and 20 valid category items',
      });
    }

    const docsToInsert = [];
    for (let i = 0; i < items.length; i += 1) {
      const it = items[i] || {};
      if (!VALID_SIDES.has(it.side)) continue;
      const cleanName = String(it.name || '').trim();
      if (!cleanName || !isValidImageValue(it.image)) continue;

      docsToInsert.push({
        side: it.side,
        name: cleanName.slice(0, 120),
        description: String(it.description || '').trim().slice(0, 300),
        image: it.image.trim(),
        link: sanitizeLink(it.link),
        buttonText: String(it.buttonText || '').trim().slice(0, 40) || 'Read More',
        order: Number(it.order) > 0 ? Number(it.order) : i + 1,
        status: it.status === 'inactive' ? 'inactive' : 'active',
      });
    }

    if (docsToInsert.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid category items found to import',
      });
    }

    const inserted = await MoreCategory.insertMany(docsToInsert);
    inserted.forEach((doc) => {
      setImageCache(doc._id, doc.image);
    });

    clearListCache();
    const allDocs = await ensureAdminCache();

    return res.status(201).json({
      success: true,
      categories: allDocs,
      insertedCount: inserted.length,
      message: `${inserted.length} categories imported to DB successfully`,
    });
  } catch (err) {
    console.error('Bulk import more categories error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to import categories to DB',
    });
  }
});

// ADMIN: REORDER More Categories (PUT /admin/reorder/bulk)
router.put('/admin/reorder/bulk', verifyAdmin, async (req, res) => {
  try {
    const { items } = req.body; // [{ id, order }]
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'No reorder items provided' });
    }

    const validOps = items
      .filter((item) => item && mongoose.Types.ObjectId.isValid(item.id))
      .map((item, idx) => ({
        updateOne: {
          filter: { _id: item.id },
          update: { $set: { order: Number(item.order) || idx + 1 } },
        },
      }));

    if (validOps.length > 0) {
      await MoreCategory.bulkWrite(validOps);

      if (adminMoreCatCache) {
        const orderMap = new Map(
          items
            .filter((item) => item && mongoose.Types.ObjectId.isValid(item.id))
            .map((item, idx) => [String(item.id), Number(item.order) || idx + 1])
        );
        adminMoreCatCache = sortByOrder(
          adminMoreCatCache.map((c) =>
            orderMap.has(String(c._id)) ? { ...c, order: orderMap.get(String(c._id)) } : c
          )
        );
      } else {
        clearListCache();
      }
    }

    return res.status(200).json({
      success: true,
      categories: adminMoreCatCache || [],
      message: 'Category order updated',
    });
  } catch (err) {
    console.error('Reorder more categories error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to reorder categories',
    });
  }
});

// ADMIN: UPDATE More Category (PUT /admin/:id)
router.put('/admin/:id', verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid category ID' });
    }

    const { side, name, description, image, link, buttonText, status, order } = req.body;
    const updateFields = {};

    if (side !== undefined) {
      if (!VALID_SIDES.has(side)) {
        return res.status(400).json({ success: false, message: 'Side must be "left" or "right"' });
      }
      updateFields.side = side;
    }

    if (name !== undefined) {
      const cleanName = String(name).trim();
      if (cleanName.length < 2) {
        return res.status(400).json({
          success: false,
          message: 'Category title must be at least 2 characters',
        });
      }
      updateFields.name = cleanName.slice(0, 120);
    }

    if (description !== undefined) {
      updateFields.description = String(description).trim().slice(0, 300);
    }

    if (image !== undefined && image !== '') {
      if (!isValidImageValue(image)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid image format. Must be a Base64 image (JPG, PNG, WEBP, GIF, AVIF).',
        });
      }
      updateFields.image = normalizeBase64(image);
    }

    if (link !== undefined) {
      updateFields.link = sanitizeLink(link);
    }

    if (buttonText !== undefined) {
      updateFields.buttonText = String(buttonText).trim().slice(0, 40) || 'Read More';
    }

    if (status !== undefined) {
      updateFields.status = status === 'inactive' ? 'inactive' : 'active';
    }

    if (order !== undefined && Number.isFinite(Number(order))) {
      updateFields.order = Number(order);
    }

    const updatedRaw = await MoreCategory.findByIdAndUpdate(
      id,
      { $set: updateFields },
      { new: true }
    )
      .select(LIST_FIELDS)
      .lean();

    if (!updatedRaw) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }
    const updated = withoutImage(updatedRaw);

    if (updateFields.image) {
      setImageCache(id, updateFields.image);
    }

    if (adminMoreCatCache) {
      adminMoreCatCache = sortByOrder(
      adminMoreCatCache.map((c) => (String(c._id) === String(id) ? updated : c))
      );
    } else {
      clearListCache();
    }

    return res.status(200).json({
      success: true,
      category: updated,
      message: 'Category updated successfully',
    });
  } catch (err) {
    console.error('Update more category error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to update category',
    });
  }
});

// ADMIN: DELETE More Category (DELETE /admin/:id)
router.delete('/admin/:id', verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid category ID' });
    }

    const deleted = await MoreCategory.findByIdAndDelete(id).select('_id').lean();
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    imageCache.delete(String(id));

    if (adminMoreCatCache) {
      adminMoreCatCache = adminMoreCatCache.filter((c) => String(c._id) !== String(id));
    } else {
      clearListCache();
    }

    return res.status(200).json({
      success: true,
      message: 'Category deleted successfully',
    });
  } catch (err) {
    console.error('Delete more category error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete category',
    });
  }
});

export default router;
