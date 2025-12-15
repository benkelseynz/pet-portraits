/**
 * Pet Portraits API Server
 * 
 * Main entry point for the backend API. Handles:
 * - Order submission and storage
 * - Image upload processing
 * - Order retrieval
 * - Email notifications
 * 
 * Architecture Notes:
 * - CSV file for order storage (simple, viewable in Excel)
 * - File storage is local (can migrate to S3/CloudFlare R2 later)
 * - Prepared for Stripe integration (see /routes/payments.js placeholder)
 */

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync, mkdirSync } from 'fs';

import ordersRouter from './routes/orders.js';
import availabilityRouter from './routes/availability.js';
import { initDatabase } from './models/database.js';
import { initEmailService } from './services/email.js';
import { initGmailService } from './services/gmail-drafts.js';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

// Ensure required directories exist
const uploadsDir = join(__dirname, '..', 'uploads');
const dataDir = join(__dirname, '..', 'data');

if (!existsSync(uploadsDir)) {
  mkdirSync(uploadsDir, { recursive: true });
}
if (!existsSync(dataDir)) {
  mkdirSync(dataDir, { recursive: true });
}

// Security middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

// CORS configuration - allow frontend origin
app.use(cors({
  origin: [
    process.env.FRONTEND_URL,
    'http://localhost:5173',
    'https://www.pawtraits.world',
    'https://pawtraits.world'
  ].filter(Boolean),
  credentials: true,
}));

// Parse JSON bodies
app.use(express.json());

// Serve uploaded files statically (for order confirmation display)
app.use('/uploads', express.static(uploadsDir));

// API Routes
app.use('/api/orders', ordersRouter);
app.use('/api/availability', availabilityRouter);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

/**
 * FUTURE: Stripe webhook endpoint
 * 
 * When adding Stripe, create a new route file at /routes/payments.js
 * and mount it here:
 * 
 * import paymentsRouter from './routes/payments.js';
 * app.use('/api/payments', paymentsRouter);
 * 
 * The webhook endpoint needs raw body parsing, so add this BEFORE express.json():
 * app.use('/api/webhooks/stripe', express.raw({ type: 'application/json' }));
 */

// Global error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  
  // Don't leak error details in production
  const message = process.env.NODE_ENV === 'production' 
    ? 'Something went wrong. Please try again.'
    : err.message;
  
  res.status(err.status || 500).json({
    success: false,
    error: message,
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
  });
});

// Initialise services and start server
async function startServer() {
  try {
    await initDatabase();
    initEmailService();
    initGmailService();
    
    app.listen(PORT, () => {
      console.log(`\n🐾 Pet Portraits API running on http://localhost:${PORT}`);
      console.log(`   Environment: ${process.env.NODE_ENV || 'development'}\n`);
    });
  } catch (err) {
    console.error('Failed to initialise server:', err);
    process.exit(1);
  }
}

startServer();
