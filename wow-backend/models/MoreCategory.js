import mongoose from 'mongoose';

const moreCategorySchema = new mongoose.Schema(
  {
    side: {
      type: String,
      enum: ['left', 'right'],
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: 300,
    },
    image: {
      type: String,
      required: true,
    },
    link: {
      type: String,
      default: '/business-listing',
      trim: true,
      maxlength: 500,
    },
    buttonText: {
      type: String,
      default: 'Read More',
      trim: true,
      maxlength: 40,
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

moreCategorySchema.index({ side: 1, status: 1, order: 1 });

const MoreCategory = mongoose.model('MoreCategory', moreCategorySchema);
export default MoreCategory;
