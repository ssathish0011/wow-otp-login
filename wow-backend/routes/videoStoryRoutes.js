import express from 'express';
import mongoose from 'mongoose';
import VideoStory from '../models/VideoStory.js';
import { sendStoredMedia } from '../utils/sendStoredMedia.js';
import {
  getMediaVersion,
  isValidBase64Image,
  isValidBase64Video,
  normalizeBase64
} from '../utils/mediaValidation.js';

const router = express.Router();

let activeVideosCache = null;
let adminVideosCache = null;
const clearVideoCache = () => {
  activeVideosCache = null;
  adminVideosCache = null;
};

const PUBLIC_VIDEO_FIELDS = 'name company role order status updatedAt createdAt';

const withoutMedia = (doc) => {
  if (!doc) return doc;
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  delete obj.video;
  delete obj.thumbnail;
  const id = obj._id || obj.id;
  if (id) {
    const v = encodeURIComponent(getMediaVersion(obj));
    obj.videoUrl = `/api/videos/file/${id}?v=${v}`;
    obj.thumbnailUrl = `/api/videos/thumb/${id}?v=${v}`;
  }
  return obj;
};

// List is metadata only. The video file and thumbnail are separate requests,
// so the homepage never parses every story into one giant JSON string.
router.get('/', async (req, res) => {
  if (activeVideosCache) {
    return res.status(200).json({ success: true, videos: activeVideosCache });
  }
  try {
    const raw = await VideoStory.find({ status: 'active' })
      .select(PUBLIC_VIDEO_FIELDS)
      .sort({ order: 1, createdAt: -1 })
      .lean();
    const videos = raw.map(withoutMedia);
    activeVideosCache = videos;
    res.status(200).json({ success: true, videos });
  } catch (err) {
    console.error('Fetch video stories error:', err.message);
    if (activeVideosCache) {
      return res.status(200).json({ success: true, videos: activeVideosCache });
    }
    res.status(500).json({ success: false, message: 'Server error fetching video stories' });
  }
});

const sendVideoField = async (req, res, field, fallbackType) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).end();
    }
    const story = await VideoStory.findById(req.params.id).select(field).lean();
    if (!story) return res.status(404).end();
    sendStoredMedia(req, res, story[field], fallbackType);
  } catch (err) {
    console.error(`Video ${field} error:`, err.message);
    res.status(404).end();
  }
};

router.get('/file/:id', (req, res) => sendVideoField(req, res, 'video', 'video/mp4'));
router.get('/thumb/:id', (req, res) => sendVideoField(req, res, 'thumbnail', 'image/jpeg'));

// GET all video stories for Admin. Cached so a large download cannot
// time out Atlas and take the API down.
router.get('/admin/all', async (req, res) => {
  if (adminVideosCache) {
    return res.status(200).json({ success: true, videos: adminVideosCache });
  }
  try {
    const raw = await VideoStory.find()
      .select(PUBLIC_VIDEO_FIELDS)
      .sort({ order: 1, createdAt: -1 })
      .lean();
    const videos = raw.map(withoutMedia);
    adminVideosCache = videos;
    res.status(200).json({ success: true, videos });
  } catch (err) {
    console.error('Admin fetch video stories error:', err.message);
    if (adminVideosCache) {
      return res.status(200).json({ success: true, videos: adminVideosCache });
    }
    res.status(500).json({ success: false, message: 'Server error fetching admin video stories' });
  }
});

// CREATE video story (POST /admin)
router.post('/admin', async (req, res) => {
  try {
    const { video, thumbnail, name, company, role, status } = req.body;
    if (!isValidBase64Video(video)) {
      return res.status(400).json({
        success: false,
        message: 'A valid Base64 video (MP4, WEBM, MOV, OGG) is required'
      });
    }
    if (!isValidBase64Image(thumbnail)) {
      return res.status(400).json({
        success: false,
        message: 'A valid Base64 thumbnail image (PNG, JPG, WEBP, GIF, AVIF) is required'
      });
    }

    await VideoStory.updateMany({}, { $inc: { order: 1 } });

    const newStory = new VideoStory({
      video: normalizeBase64(video),
      thumbnail: normalizeBase64(thumbnail),
      name: (name || '').trim() || 'Business Owner',
      company: (company || '').trim(),
      role: (role || '').trim() || 'Founder',
      order: 1,
      status: status || 'active'
    });

    await newStory.save();
    clearVideoCache();
    res.status(201).json({
      success: true,
      video: withoutMedia(newStory),
      message: 'Video story uploaded successfully'
    });
  } catch (err) {
    console.error('Create video story error:', err);
    res.status(500).json({
      success: false,
      message: err.message?.includes('16777216') || err.code === 10334
        ? 'Video + Thumbnail exceeds MongoDB 16MB limit. Please upload a smaller/compressed video (under 10MB).'
        : 'Failed to create video story'
    });
  }
});

// REORDER video stories (PUT /admin/reorder/bulk)
router.put('/admin/reorder/bulk', async (req, res) => {
  try {
    const { items } = req.body;
    if (Array.isArray(items)) {
      await Promise.all(
        items.map((item, idx) =>
          VideoStory.findByIdAndUpdate(item.id, { order: item.order ?? idx + 1 })
        )
      );
    }
    clearVideoCache();
    res.status(200).json({ success: true, message: 'Video order updated' });
  } catch (err) {
    console.error('Reorder video stories error:', err);
    res.status(500).json({ success: false, message: 'Failed to reorder video stories' });
  }
});

// UPDATE video story (PUT /admin/:id)
router.put('/admin/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { video, thumbnail, name, company, role, status, order } = req.body;

    const story = await VideoStory.findById(id);
    if (!story) {
      return res.status(404).json({ success: false, message: 'Video story not found' });
    }

    if (video !== undefined && video !== '') {
      if (!isValidBase64Video(video)) {
        return res.status(400).json({
          success: false,
          message: 'Video must be a valid Base64 video (MP4, WEBM, MOV, OGG)'
        });
      }
      story.video = normalizeBase64(video);
    }
    if (thumbnail !== undefined && thumbnail !== '') {
      if (!isValidBase64Image(thumbnail)) {
        return res.status(400).json({
          success: false,
          message: 'Thumbnail must be a valid Base64 image (PNG, JPG, WEBP, GIF, AVIF)'
        });
      }
      story.thumbnail = normalizeBase64(thumbnail);
    }
    if (name !== undefined) story.name = name.trim() || 'Business Owner';
    if (company !== undefined) story.company = company.trim();
    if (role !== undefined) story.role = role.trim() || 'Founder';
    if (status !== undefined) story.status = status;
    if (order !== undefined) story.order = order;

    await story.save();
    clearVideoCache();
    res.status(200).json({
      success: true,
      video: withoutMedia(story),
      message: 'Video story updated successfully'
    });
  } catch (err) {
    console.error('Update video story error:', err);
    res.status(500).json({ success: false, message: 'Failed to update video story' });
  }
});

// DELETE video story (DELETE /admin/:id)
router.delete('/admin/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const story = await VideoStory.findByIdAndDelete(id);
    if (!story) {
      return res.status(404).json({ success: false, message: 'Video story not found' });
    }
    clearVideoCache();
    res.status(200).json({ success: true, message: 'Video story deleted successfully' });
  } catch (err) {
    console.error('Delete video story error:', err);
    res.status(500).json({ success: false, message: 'Failed to delete video story' });
  }
});

export default router;
