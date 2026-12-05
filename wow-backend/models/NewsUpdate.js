import mongoose from 'mongoose';

const newsUpdateSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    category: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60,
      index: true,
    },
    summary: {
      type: String,
      default: '',
      trim: true,
      maxlength: 320,
    },
    content: {
      type: String,
      default: '',
      trim: true,
      maxlength: 15000,
    },
    image: {
      type: String,
      required: true,
    },
    author: {
      type: String,
      default: 'WOW Editorial Team',
      trim: true,
      maxlength: 80,
    },
    publishDate: {
      type: Date,
      default: Date.now,
      index: true,
    },
    link: {
      type: String,
      default: '',
      trim: true,
      maxlength: 500,
    },
    buttonText: {
      type: String,
      default: 'Explore More',
      trim: true,
      maxlength: 40,
    },
    featured: {
      type: Boolean,
      default: false,
      index: true,
    },
    order: {
      type: Number,
      default: 1,
      index: true,
    },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active',
      index: true,
    },
  },
  { timestamps: true }
);

newsUpdateSchema.index({ status: 1, order: 1, publishDate: -1 });

const NewsUpdate = mongoose.model('NewsUpdate', newsUpdateSchema);
export default NewsUpdate;
