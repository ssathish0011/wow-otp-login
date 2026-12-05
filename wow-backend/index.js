import dns from 'dns';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';

// Use Google/Cloudflare DNS so mongodb+srv:// SRV lookups don't fail on restricted local DNS
dns.setServers(['8.8.8.8', '1.1.1.1']);
import authRoutes from './routes/authRoutes.js';
import businessRoutes from './routes/businessRoutes.js';
import bannerRoutes from './routes/bannerRoutes.js';
import middleBannerRoutes from './routes/middleBannerRoutes.js';
import promoBannerRoutes from './routes/promoBannerRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import videoStoryRoutes from './routes/videoStoryRoutes.js';
import moreCategoryRoutes from './routes/moreCategoryRoutes.js';
import newsUpdateRoutes from './routes/newsUpdateRoutes.js';

dotenv.config();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/business', businessRoutes);
app.use('/api/banners', bannerRoutes);
app.use('/api/middle-banners', middleBannerRoutes);
app.use('/api/promo-banners', promoBannerRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/videos', videoStoryRoutes);
app.use('/api/more-categories', moreCategoryRoutes);
app.use('/api/news-updates', newsUpdateRoutes);

app.get('/', (req, res) => {
  res.send('WOW Justdial Backend API is Running!');
});

// MongoDB Connection & Server Start
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/wow_justdial';

// Start Express Server immediately on PORT 5000 so requests never get ERR_CONNECTION_REFUSED
const server = app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
server.on('error', (err) => {
  console.error('HTTP server error (process kept running):', err.message);
});

const connectDB = async () => {
  try {
    await mongoose.connect(MONGO_URI, {
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS: 30000,
      // Large banner/video documents take longer than 20s. A short timeout
      // was killing the Atlas monitor and crashing the API.
      socketTimeoutMS: 120000,
      family: 4,
      // Homepage only reads. If the Atlas primary is briefly unreachable,
      // serve banners/videos from a secondary instead of hanging the request.
      readPreference: 'secondaryPreferred',
    });
    console.log('MongoDB Connected Successfully!');
  } catch (err) {
    console.error('MongoDB Connection Error (Retrying in 5s...):', err.message);
    setTimeout(connectDB, 5000);
  }
};

mongoose.connection.on('error', (err) => {
  console.error('MongoDB error (server kept running):', err.message);
});

mongoose.connection.on('disconnected', () => {
  console.warn('MongoDB disconnected. Mongoose will reconnect.');
});

process.on('unhandledRejection', (err) => {
  console.error('Unhandled rejection (server kept running):', err?.message || err);
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught exception (server kept running):', err?.message || err);
});

connectDB();