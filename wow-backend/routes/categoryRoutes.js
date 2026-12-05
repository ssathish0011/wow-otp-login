import express from 'express';
import mongoose from 'mongoose';
import Category from '../models/Category.js';
import { sendStoredMedia } from '../utils/sendStoredMedia.js';
import { isValidBase64Image, normalizeBase64, stripImageAndAttachUrl } from '../utils/mediaValidation.js';

const router = express.Router();
const IMAGE_ROUTE_PREFIX = '/api/categories/image';

// Fast in-memory caches for instant Home & Admin category loading (~2ms)
let activeCategoriesCache = null;
let adminCategoriesCache = null;
const clearCategoryCache = () => {
  activeCategoriesCache = null;
  adminCategoriesCache = null;
};

const CATEGORY_LIST_FIELDS = 'name path order status updatedAt createdAt';

const withoutImage = (doc) => stripImageAndAttachUrl(doc, IMAGE_ROUTE_PREFIX);

// GET all active categories. Repeat visits use memory so an Atlas timeout
// does not stall the homepage.
router.get('/', async (req, res) => {
  if (activeCategoriesCache) {
    return res.status(200).json({ success: true, categories: activeCategoriesCache });
  }
  try {
    const raw = await Category.find({ status: 'active' })
      .select(CATEGORY_LIST_FIELDS)
      .sort({ order: 1, createdAt: -1 })
      .lean();
    const categories = raw.map(withoutImage);
    activeCategoriesCache = categories;
    res.status(200).json({ success: true, categories });
  } catch (err) {
    console.error('Fetch categories error:', err.message);
    if (activeCategoriesCache) {
      return res.status(200).json({ success: true, categories: activeCategoriesCache });
    }
    res.status(500).json({ success: false, message: 'Server error fetching categories' });
  }
});

router.get('/image/:id', async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).end();
    }
    const category = await Category.findById(req.params.id).select('image').lean();
    if (!category) return res.status(404).end();
    sendStoredMedia(req, res, category.image, 'image/jpeg');
  } catch (err) {
    console.error('Category image error:', err.message);
    res.status(404).end();
  }
});

// GET all categories for Admin (both active and inactive, Ordered by order asc, then latest first)
router.get('/admin/all', async (req, res) => {
  try {
    if (adminCategoriesCache) {
      return res.status(200).json({ success: true, categories: adminCategoriesCache });
    }
    const raw = await Category.find()
      .select(CATEGORY_LIST_FIELDS)
      .sort({ order: 1, createdAt: -1 })
      .lean();
    const categories = raw.map(withoutImage);
    adminCategoriesCache = categories;
    res.status(200).json({ success: true, categories });
  } catch (err) {
    console.error('Admin fetch categories error:', err);
    if (adminCategoriesCache) {
      return res.status(200).json({ success: true, categories: adminCategoriesCache });
    }
    res.status(500).json({ success: false, message: 'Server error fetching admin categories' });
  }
});

// CREATE a new category (POST) - puts new category at #1 (top priority)
router.post('/admin', async (req, res) => {
  try {
    const { name, image, path, status } = req.body;
    if (!name || !isValidBase64Image(image)) {
      return res.status(400).json({
        success: false,
        message: 'Category name and a valid Base64 icon image (PNG, JPG, WEBP, GIF, AVIF) are required'
      });
    }

    // Shift existing categories' order down by 1 so the new category is #1
    await Category.updateMany({}, { $inc: { order: 1 } });

    const newCategory = new Category({
      name: name.trim(),
      image: normalizeBase64(image),
      path: path || `/${name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      order: 1,
      status: status || 'active'
    });

    await newCategory.save();
    clearCategoryCache();
    res.status(201).json({ success: true, category: withoutImage(newCategory), message: 'Category added successfully' });
  } catch (err) {
    console.error('Create category error:', err);
    res.status(500).json({ success: false, message: 'Failed to create category' });
  }
});

// REORDER categories (PUT /admin/reorder/bulk)
router.put('/admin/reorder/bulk', async (req, res) => {
  try {
    const { items } = req.body; // [{ id, order }]
    if (Array.isArray(items)) {
      await Promise.all(
        items.map((item, idx) =>
          Category.findByIdAndUpdate(item.id, { order: item.order ?? idx + 1 })
        )
      );
    }
    clearCategoryCache();
    const raw = await Category.find()
      .select(CATEGORY_LIST_FIELDS)
      .sort({ order: 1, createdAt: -1 })
      .lean();
    const categories = raw.map(withoutImage);
    res.status(200).json({ success: true, categories, message: 'Category order updated' });
  } catch (err) {
    console.error('Reorder categories error:', err);
    res.status(500).json({ success: false, message: 'Failed to reorder categories' });
  }
});

// UPDATE category (PUT /admin/:id)
router.put('/admin/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, image, path, status, order } = req.body;

    const category = await Category.findById(id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    if (name !== undefined) category.name = name.trim();
    if (image !== undefined && image !== '') {
      if (!isValidBase64Image(image)) {
        return res.status(400).json({
          success: false,
          message: 'Category icon must be a valid Base64 image (PNG, JPG, WEBP, GIF, AVIF)'
        });
      }
      category.image = normalizeBase64(image);
    }
    if (path !== undefined) category.path = path;
    if (status !== undefined) category.status = status;
    if (order !== undefined) category.order = order;

    await category.save();
    clearCategoryCache();
    res.status(200).json({ success: true, category: withoutImage(category), message: 'Category updated successfully' });
  } catch (err) {
    console.error('Update category error:', err);
    res.status(500).json({ success: false, message: 'Failed to update category' });
  }
});

// DELETE category (DELETE /admin/:id)
router.delete('/admin/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const category = await Category.findByIdAndDelete(id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }
    clearCategoryCache();
    res.status(200).json({ success: true, message: 'Category deleted successfully' });
  } catch (err) {
    console.error('Delete category error:', err);
    res.status(500).json({ success: false, message: 'Failed to delete category' });
  }
});

export default router;

