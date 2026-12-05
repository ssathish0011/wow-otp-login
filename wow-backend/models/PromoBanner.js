import mongoose from 'mongoose';

const promoBannerSchema = new mongoose.Schema(
  {
    placement: {
      type: String,
      enum: ['explore_horizontal', 'featured_vertical', 'more_categories_center', 'bottom_left_vertical'],
      required: true,
      index: true,
    },
    image: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      default: '',
    },
    link: {
      type: String,
      default: '/categories',
    },
    buttonText: {
      type: String,
      default: '',
    },
    showOverlay: {
      type: Boolean,
      default: false,
    },
    badgeText: {
      type: String,
      default: '',
    },
    heading: {
      type: String,
      default: '',
    },
    description: {
      type: String,
      default: '',
    },
    order: {
      type: Number,
      default: 1,
    },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active',
    },
  },
  { timestamps: true }
);

const PromoBanner = mongoose.model('PromoBanner', promoBannerSchema);
export default PromoBanner;
