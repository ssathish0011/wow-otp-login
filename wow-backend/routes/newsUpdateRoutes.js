import express from 'express';
import mongoose from 'mongoose';
import NewsUpdate from '../models/NewsUpdate.js';
import { verifyAdmin } from '../middleware/authMiddleware.js';
import { sendStoredMedia } from '../utils/sendStoredMedia.js';
import { isValidBase64Image, normalizeBase64, stripImageAndAttachUrl } from '../utils/mediaValidation.js';

const router = express.Router();

const LIST_FIELDS =
  'title category summary content author publishDate link buttonText featured order status updatedAt createdAt';
const IMAGE_ROUTE_PREFIX = '/api/news-updates/image';

// Fast in-memory caches for instant Admin & future User loading
let adminNewsCache = null;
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
  adminNewsCache = null;
};

const sortByOrder = (list) =>
  [...list].sort((a, b) => {
    const orderDiff = (a.order ?? 0) - (b.order ?? 0);
    if (orderDiff !== 0) return orderDiff;
    return (
      new Date(b.publishDate || b.createdAt || 0) -
      new Date(a.publishDate || a.createdAt || 0)
    );
  });

const withoutImage = (doc) => stripImageAndAttachUrl(doc, IMAGE_ROUTE_PREFIX);

const sanitizeLink = (raw) => {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return '';
  if (/^(javascript|vbscript|data):/i.test(trimmed)) {
    return '';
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

const parsePublishDate = (raw) => {
  if (!raw) return new Date();
  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
};

const isValidImageValue = (value) => isValidBase64Image(value);

const ensureAdminCache = async () => {
  if (adminNewsCache) return adminNewsCache;
  const raw = await NewsUpdate.find()
    .select(LIST_FIELDS)
    .sort({ order: 1, publishDate: -1, createdAt: -1 })
    .lean();
  const docs = raw.map(withoutImage);
  adminNewsCache = docs;
  return docs;
};

// PUBLIC: GET active News & Updates (ready for future user-side fetch)
// Supports optional ?category=..., ?featured=true, ?limit=4
router.get('/', async (req, res) => {
  const { category, featured, limit } = req.query;
  res.set('Cache-Control', 'no-cache');
  try {
    const allDocs = await ensureAdminCache();
    let activeList = sortByOrder(allDocs.filter((n) => n.status === 'active'));

    if (category && String(category).trim() && String(category).toLowerCase() !== 'all') {
      const targetCat = String(category).trim().toLowerCase();
      activeList = activeList.filter(
        (n) => String(n.category || '').trim().toLowerCase() === targetCat
      );
    }

    if (featured === 'true') {
      activeList = activeList.filter((n) => Boolean(n.featured));
    }

    const totalActive = activeList.length;
    const parsedLimit = Number(limit);
    if (Number.isInteger(parsedLimit) && parsedLimit > 0) {
      activeList = activeList.slice(0, parsedLimit);
    }

    return res.status(200).json({
      success: true,
      news: activeList,
      meta: {
        totalActive,
        totalInDb: allDocs.length,
      },
    });
  } catch (err) {
    console.error('Fetch news updates error:', err.message);
    if (adminNewsCache) {
      const fallbackActive = sortByOrder(
        adminNewsCache.filter((n) => n.status === 'active')
      );
      return res.status(200).json({
        success: true,
        news: fallbackActive,
        meta: {
          totalActive: fallbackActive.length,
          totalInDb: adminNewsCache.length,
        },
      });
    }
    return res.status(500).json({
      success: false,
      message: 'Server error fetching news updates',
    });
  }
});

// PUBLIC: GET stored cover image binary by ID (instant LRU cache + browser cache)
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

    const item = await NewsUpdate.findById(id).select('image').lean();
    if (!item || !item.image) return res.status(404).end();
    setImageCache(id, item.image);
    return sendStoredMedia(req, res, item.image, 'image/webp');
  } catch (err) {
    console.error('News update image error:', err.message);
    return res.status(404).end();
  }
});

// ADMIN: GET all News & Updates (both active & hidden)
router.get('/admin/all', verifyAdmin, async (req, res) => {
  res.set('Cache-Control', 'no-cache');
  try {
    const docs = await ensureAdminCache();
    return res.status(200).json({ success: true, news: docs });
  } catch (err) {
    console.error('Admin fetch news updates error:', err.message);
    if (adminNewsCache) {
      return res.status(200).json({ success: true, news: adminNewsCache });
    }
    return res.status(500).json({
      success: false,
      message: 'Server error fetching admin news updates',
    });
  }
});

// ADMIN: CREATE a new News & Update item (POST /admin)
router.post('/admin', verifyAdmin, async (req, res) => {
  try {
    const {
      title,
      category,
      summary,
      content,
      image,
      author,
      publishDate,
      link,
      buttonText,
      featured,
      status,
    } = req.body;

    const cleanTitle = String(title || '').trim();
    if (cleanTitle.length < 3) {
      return res.status(400).json({
        success: false,
        message: 'Headline title is required (at least 3 characters)',
      });
    }

    const cleanCategory = String(category || '').trim();
    if (cleanCategory.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Category tag is required (at least 2 characters)',
      });
    }

    if (!isValidImageValue(image)) {
      return res.status(400).json({
        success: false,
        message: 'A valid Base64 cover image (JPG, PNG, WEBP, GIF, AVIF) is required',
      });
    }

    const newItem = new NewsUpdate({
      title: cleanTitle.slice(0, 160),
      category: cleanCategory.slice(0, 60),
      summary: String(summary || '').trim().slice(0, 320),
      content: String(content || '').trim().slice(0, 15000),
      image: normalizeBase64(image),
      author: String(author || '').trim().slice(0, 80) || 'WOW Editorial Team',
      publishDate: parsePublishDate(publishDate),
      link: sanitizeLink(link),
      buttonText: String(buttonText || '').trim().slice(0, 40) || 'Explore More',
      featured: Boolean(featured),
      order: 1,
      status: status === 'inactive' ? 'inactive' : 'active',
    });

    await Promise.all([
      NewsUpdate.updateMany({ _id: { $ne: newItem._id } }, { $inc: { order: 1 } }),
      newItem.save(),
    ]);

    const cleanItem = withoutImage(newItem);
    setImageCache(cleanItem._id, image.trim());

    if (adminNewsCache) {
      const shifted = adminNewsCache.map((n) => ({
        ...n,
        order: (n.order ?? 1) + 1,
      }));
      adminNewsCache = sortByOrder([cleanItem, ...shifted]);
    } else {
      clearListCache();
    }

    return res.status(201).json({
      success: true,
      item: cleanItem,
      message: 'News & update saved to DB successfully',
    });
  } catch (err) {
    console.error('Create news update error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to create news update',
    });
  }
});

// ADMIN: BULK SEED / IMPORT sample Women Entrepreneur updates (POST /admin/bulk)
router.post('/admin/bulk', verifyAdmin, async (req, res) => {
  try {
    const { items } = req.body;
    if (!Array.isArray(items) || items.length === 0 || items.length > 20) {
      return res.status(400).json({
        success: false,
        message: 'Provide between 1 and 20 valid news items',
      });
    }

    const docsToInsert = [];
    for (let i = 0; i < items.length; i += 1) {
      const it = items[i] || {};
      const cleanTitle = String(it.title || '').trim();
      const cleanCategory = String(it.category || '').trim();
      if (cleanTitle.length < 3 || cleanCategory.length < 2 || !isValidImageValue(it.image)) {
        continue;
      }

      docsToInsert.push({
        title: cleanTitle.slice(0, 160),
        category: cleanCategory.slice(0, 60),
        summary: String(it.summary || '').trim().slice(0, 320),
        content: String(it.content || '').trim().slice(0, 15000),
        image: it.image.trim(),
        author: String(it.author || '').trim().slice(0, 80) || 'WOW Editorial Team',
        publishDate: parsePublishDate(it.publishDate),
        link: sanitizeLink(it.link),
        buttonText: String(it.buttonText || '').trim().slice(0, 40) || 'Explore More',
        featured: Boolean(it.featured),
        order: Number(it.order) > 0 ? Number(it.order) : i + 1,
        status: it.status === 'inactive' ? 'inactive' : 'active',
      });
    }

    if (docsToInsert.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid news items found to import',
      });
    }

    const inserted = await NewsUpdate.insertMany(docsToInsert);
    inserted.forEach((doc) => {
      setImageCache(doc._id, doc.image);
    });

    clearListCache();
    const allDocs = await ensureAdminCache();

    return res.status(201).json({
      success: true,
      news: allDocs,
      insertedCount: inserted.length,
      message: `${inserted.length} news & updates imported to DB successfully`,
    });
  } catch (err) {
    console.error('Bulk import news updates error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to import news updates to DB',
    });
  }
});

// ADMIN: REORDER News & Updates (PUT /admin/reorder/bulk)
router.put('/admin/reorder/bulk', verifyAdmin, async (req, res) => {
  try {
    const { items } = req.body; // [{ id, order }]
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No reorder items provided',
      });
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
      await NewsUpdate.bulkWrite(validOps);

      if (adminNewsCache) {
        const orderMap = new Map(
          items
            .filter((item) => item && mongoose.Types.ObjectId.isValid(item.id))
            .map((item, idx) => [String(item.id), Number(item.order) || idx + 1])
        );
        adminNewsCache = sortByOrder(
          adminNewsCache.map((n) =>
            orderMap.has(String(n._id)) ? { ...n, order: orderMap.get(String(n._id)) } : n
          )
        );
      } else {
        clearListCache();
      }
    }

    return res.status(200).json({
      success: true,
      news: adminNewsCache || [],
      message: 'News & updates order updated',
    });
  } catch (err) {
    console.error('Reorder news updates error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to reorder news updates',
    });
  }
});

// ADMIN: UPDATE News & Update (PUT /admin/:id)
router.put('/admin/:id', verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid news ID' });
    }

    const {
      title,
      category,
      summary,
      content,
      image,
      author,
      publishDate,
      link,
      buttonText,
      featured,
      status,
      order,
    } = req.body;

    const updateFields = {};

    if (title !== undefined) {
      const cleanTitle = String(title).trim();
      if (cleanTitle.length < 3) {
        return res.status(400).json({
          success: false,
          message: 'Headline title must be at least 3 characters',
        });
      }
      updateFields.title = cleanTitle.slice(0, 160);
    }

    if (category !== undefined) {
      const cleanCategory = String(category).trim();
      if (cleanCategory.length < 2) {
        return res.status(400).json({
          success: false,
          message: 'Category tag must be at least 2 characters',
        });
      }
      updateFields.category = cleanCategory.slice(0, 60);
    }

    if (summary !== undefined) {
      updateFields.summary = String(summary).trim().slice(0, 320);
    }

    if (content !== undefined) {
      updateFields.content = String(content).trim().slice(0, 15000);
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

    if (author !== undefined) {
      updateFields.author = String(author).trim().slice(0, 80) || 'WOW Editorial Team';
    }

    if (publishDate !== undefined) {
      updateFields.publishDate = parsePublishDate(publishDate);
    }

    if (link !== undefined) {
      updateFields.link = sanitizeLink(link);
    }

    if (buttonText !== undefined) {
      updateFields.buttonText = String(buttonText).trim().slice(0, 40) || 'Explore More';
    }

    if (featured !== undefined) {
      updateFields.featured = Boolean(featured);
    }

    if (status !== undefined) {
      updateFields.status = status === 'inactive' ? 'inactive' : 'active';
    }

    if (order !== undefined && Number.isFinite(Number(order))) {
      updateFields.order = Number(order);
    }

    const updatedRaw = await NewsUpdate.findByIdAndUpdate(
      id,
      { $set: updateFields },
      { new: true }
    )
      .select(LIST_FIELDS)
      .lean();

    if (!updatedRaw) {
      return res.status(404).json({ success: false, message: 'News update not found' });
    }
    const updated = withoutImage(updatedRaw);

    if (updateFields.image) {
      setImageCache(id, updateFields.image);
    }

    if (adminNewsCache) {
      adminNewsCache = sortByOrder(
        adminNewsCache.map((n) => (String(n._id) === String(id) ? updated : n))
      );
    } else {
      clearListCache();
    }

    return res.status(200).json({
      success: true,
      item: updated,
      message: 'News & update updated successfully',
    });
  } catch (err) {
    console.error('Update news update error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to update news item',
    });
  }
});

// ADMIN: DELETE News & Update (DELETE /admin/:id)
router.delete('/admin/:id', verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid news ID' });
    }

    const deleted = await NewsUpdate.findByIdAndDelete(id).select('_id').lean();
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'News update not found' });
    }

    imageCache.delete(String(id));

    if (adminNewsCache) {
      adminNewsCache = adminNewsCache.filter((n) => String(n._id) !== String(id));
    } else {
      clearListCache();
    }

    return res.status(200).json({
      success: true,
      message: 'News & update deleted successfully',
    });
  } catch (err) {
    console.error('Delete news update error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete news item',
    });
  }
});

// PUBLIC: GET single active News & Update by ID (for future article detail modal/page)
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ success: false, message: 'News update not found' });
    }

    const rawItem = await NewsUpdate.findOne({ _id: id, status: 'active' })
      .select(LIST_FIELDS)
      .lean();
    if (!rawItem) {
      return res.status(404).json({ success: false, message: 'News update not found' });
    }

    return res.status(200).json({ success: true, item: withoutImage(rawItem) });
  } catch (err) {
    console.error('Fetch single news update error:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Server error fetching news detail',
    });
  }
});

export default router;
