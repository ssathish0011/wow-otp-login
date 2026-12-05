import mongoose from 'mongoose';

const videoStorySchema = new mongoose.Schema(
  {
    video: {
      type: String,
      required: true
    },
    thumbnail: {
      type: String,
      required: true
    },
    name: {
      type: String,
      default: 'Business Owner',
      trim: true
    },
    company: {
      type: String,
      default: '',
      trim: true
    },
    role: {
      type: String,
      default: 'Founder',
      trim: true
    },
    order: {
      type: Number,
      default: 1
    },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active'
    }
  },
  { timestamps: true }
);

const VideoStory = mongoose.model('VideoStory', videoStorySchema);
export default VideoStory;
