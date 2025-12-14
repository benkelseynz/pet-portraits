/**
 * Orders API Routes
 * 
 * Handles:
 * - POST /api/orders - Create a new order with image upload
 * - GET /api/orders/:id - Retrieve an order by ID
 * 
 * File uploads are validated for:
 * - File type (JPEG, PNG, WebP only)
 * - File size (configurable, default 10MB)
 */

import express from 'express';
import multer from 'multer';
import { body, validationResult } from 'express-validator';
import { v4 as uuidv4 } from 'uuid';
import { dirname, join, extname } from 'path';
import { fileURLToPath } from 'url';
import { createOrder, getOrderById } from '../models/database.js';
import { sendBusinessNotification, sendCustomerConfirmation } from '../services/email.js';
import { createOrderDrafts } from '../services/gmail-drafts.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const router = express.Router();

// Configure multer for file uploads
const MAX_FILE_SIZE = (parseInt(process.env.MAX_FILE_SIZE_MB) || 10) * 1024 * 1024;
const ALLOWED_TYPES = (process.env.ALLOWED_FILE_TYPES || 'image/jpeg,image/png,image/webp').split(',');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, join(__dirname, '..', '..', 'uploads'));
  },
  filename: (req, file, cb) => {
    // Generate unique filename with original extension
    const uniqueId = uuidv4();
    const ext = extname(file.originalname).toLowerCase() || '.jpg';
    cb(null, `${uniqueId}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  if (ALLOWED_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Please upload a JPEG, PNG, or WebP image.'), false);
  }
};

const upload = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter,
});

// Validation rules for order creation
const orderValidation = [
  body('petName')
    .trim()
    .notEmpty()
    .withMessage('Please enter your pet\'s name')
    .isLength({ max: 100 })
    .withMessage('Pet name must be less than 100 characters'),
  
  body('styleId')
    .trim()
    .notEmpty()
    .withMessage('Please select an illustration style'),
  
  body('styleName')
    .trim()
    .notEmpty()
    .withMessage('Style name is required'),
  
  body('productType')
    .trim()
    .notEmpty()
    .withMessage('Please select a product type'),
  
  body('productSize')
    .optional()
    .trim(),
  
  body('priceCents')
    .isInt({ min: 0 })
    .withMessage('Invalid price'),
  
  // Customer details - all required
  body('customerName')
    .trim()
    .notEmpty()
    .withMessage('Please enter your name')
    .isLength({ max: 200 })
    .withMessage('Name must be less than 200 characters'),
  
  body('customerEmail')
    .trim()
    .notEmpty()
    .withMessage('Please enter your email address')
    .isEmail()
    .withMessage('Please enter a valid email address'),
  
  body('customerPhone')
    .trim()
    .notEmpty()
    .withMessage('Please enter your phone number')
    .isLength({ max: 50 })
    .withMessage('Phone number is too long'),
  
  // Shipping address - conditionally required
  body('shippingAddress')
    .if(body('requiresShipping').equals('true'))
    .trim()
    .notEmpty()
    .withMessage('Please enter your street address'),
  
  body('shippingSuburb')
    .if(body('requiresShipping').equals('true'))
    .trim()
    .notEmpty()
    .withMessage('Please enter your suburb'),
  
  body('shippingCity')
    .if(body('requiresShipping').equals('true'))
    .trim()
    .notEmpty()
    .withMessage('Please enter your city'),
  
  body('shippingPostcode')
    .if(body('requiresShipping').equals('true'))
    .trim()
    .notEmpty()
    .withMessage('Please enter your postcode'),
];

/**
 * POST /api/orders
 * 
 * Create a new order with image upload.
 * Expects multipart/form-data with:
 * - image: The pet photo (required)
 * - petName: Pet's name (required)
 * - styleId: Selected style ID (required)
 * - styleName: Selected style name (required)
 * - productType: Selected product type (required)
 * - productSize: Selected size (optional, depends on product)
 * - priceCents: Total price in cents (required)
 * - requiresShipping: Whether physical delivery is needed
 * - customerName: Customer's full name (required)
 * - customerEmail: Customer's email (required)
 * - customerPhone: Customer's phone (required)
 * - shippingAddress: Street address (required if physical)
 * - shippingSuburb: Suburb (required if physical)
 * - shippingCity: City (required if physical)
 * - shippingPostcode: Postcode (required if physical)
 */
router.post(
  '/',
  upload.single('image'),
  orderValidation,
  async (req, res, next) => {
    try {
      // Check for multer errors
      if (!req.file) {
        return res.status(400).json({
          success: false,
          error: 'Please upload an image of your pet',
        });
      }
      
      // Check validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        // Return the first error message in a user-friendly way
        const firstError = errors.array()[0];
        return res.status(400).json({
          success: false,
          error: firstError.msg,
        });
      }
      
      const requiresShipping = req.body.requiresShipping === 'true';
      
      // Create the order
      const orderId = uuidv4();
      const orderData = {
        id: orderId,
        petName: req.body.petName,
        imagePath: join(__dirname, '..', '..', 'uploads', req.file.filename),
        imageOriginalName: req.file.originalname,
        styleId: req.body.styleId,
        styleName: req.body.styleName,
        productType: req.body.productType,
        productSize: req.body.productSize || null,
        priceCents: parseInt(req.body.priceCents),
        currency: 'NZD',
        requiresShipping,
        customerName: req.body.customerName,
        customerEmail: req.body.customerEmail,
        customerPhone: req.body.customerPhone,
        shippingAddress: requiresShipping ? req.body.shippingAddress : null,
        shippingSuburb: requiresShipping ? req.body.shippingSuburb : null,
        shippingCity: requiresShipping ? req.body.shippingCity : null,
        shippingPostcode: requiresShipping ? req.body.shippingPostcode : null,
      };
      
      const order = createOrder(orderData);
      
      // Send notification emails (async - don't block response)
      sendBusinessNotification(order).catch(err => {
        console.error('Failed to send business notification:', err);
      });
      
      sendCustomerConfirmation(order).catch(err => {
        console.error('Failed to send customer confirmation:', err);
      });
      
      // Create draft emails in Gmail (async - don't block response)
      createOrderDrafts(order).catch(err => {
        console.error('Failed to create Gmail drafts:', err);
      });
      
      /**
       * FUTURE: Stripe Integration Point
       * 
       * After creating the order, you would create a Stripe Checkout Session:
       * 
       * const session = await stripe.checkout.sessions.create({
       *   line_items: [{
       *     price_data: {
       *       currency: 'nzd',
       *       product_data: {
       *         name: `${order.styleName} Pet Portrait - ${order.petName}`,
       *       },
       *       unit_amount: order.priceCents,
       *     },
       *     quantity: 1,
       *   }],
       *   mode: 'payment',
       *   success_url: `${process.env.FRONTEND_URL}/success?order=${orderId}`,
       *   cancel_url: `${process.env.FRONTEND_URL}?order=${orderId}`,
       *   metadata: { orderId },
       * });
       * 
       * Then return the session URL for redirect:
       * return res.json({ success: true, order, checkoutUrl: session.url });
       */
      
      res.status(201).json({
        success: true,
        order: {
          id: order.id,
          petName: order.petName,
          styleName: order.styleName,
          productType: order.productType,
          productSize: order.productSize,
          price: order.price,
          currency: order.currency,
          status: order.status,
          createdAt: order.createdAt,
        },
        message: 'Order received successfully! Check your email for confirmation.',
      });
      
    } catch (error) {
      next(error);
    }
  }
);

/**
 * GET /api/orders/:id
 * 
 * Retrieve an order by ID.
 * Used for order confirmation page and status checking.
 */
router.get('/:id', async (req, res, next) => {
  try {
    const order = getOrderById(req.params.id);
    
    if (!order) {
      return res.status(404).json({
        success: false,
        error: 'Order not found',
      });
    }
    
    res.json({
      success: true,
      order: {
        id: order.id,
        petName: order.petName,
        styleName: order.styleName,
        productType: order.productType,
        productSize: order.productSize,
        price: order.price,
        currency: order.currency,
        status: order.status,
        createdAt: order.createdAt,
        // Don't expose internal paths
        hasImage: !!order.imagePath,
      },
    });
    
  } catch (error) {
    next(error);
  }
});

// Error handler for multer errors
router.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        error: `File is too large. Maximum size is ${process.env.MAX_FILE_SIZE_MB || 10}MB.`,
      });
    }
    return res.status(400).json({
      success: false,
      error: 'There was a problem uploading your file. Please try again.',
    });
  }
  
  if (err.message && err.message.includes('Invalid file type')) {
    return res.status(400).json({
      success: false,
      error: err.message,
    });
  }
  
  next(err);
});

export default router;
