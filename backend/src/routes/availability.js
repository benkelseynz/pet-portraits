/**
 * Availability API Route
 * 
 * Checks daily stock limits for products based on orders.csv
 * Returns which products are sold out for the current day.
 */

import express from 'express';
import { readFileSync, existsSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const router = express.Router();

// Load pricing data to get daily limits
function loadPricingData() {
  const pricingPath = join(__dirname, '..', '..', 'data', 'pricing.json');
  if (!existsSync(pricingPath)) {
    return null;
  }
  return JSON.parse(readFileSync(pricingPath, 'utf8'));
}

// Get today's date in YYYY-MM-DD format
function getTodayDate() {
  const now = new Date();
  return now.toISOString().split('T')[0];
}

// Count today's orders by product type
function countTodaysOrders() {
  const csvPath = join(__dirname, '..', '..', 'data', 'orders.csv');
  
  if (!existsSync(csvPath)) {
    return {};
  }
  
  const content = readFileSync(csvPath, 'utf8');
  const lines = content.trim().split('\n');
  
  if (lines.length <= 1) {
    return {}; // Only headers or empty
  }
  
  const today = getTodayDate();
  const counts = {};
  
  // Skip header row
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    
    // Parse the line (CSV format)
    // Column indices: 0=id, 1=created_at, ...
    // We need to find product_type column
    const values = parseCSVLine(line);
    
    if (values.length < 2) continue;
    
    const createdAt = values[1]; // ISO datetime
    const productType = values[8]; // product_type column
    
    // Check if order is from today
    if (createdAt && createdAt.startsWith(today)) {
      // Map product type name to ID
      const productId = getProductIdFromType(productType);
      if (productId) {
        counts[productId] = (counts[productId] || 0) + 1;
      }
    }
  }
  
  return counts;
}

// Parse a CSV line handling quoted fields
function parseCSVLine(line) {
  const values = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    const nextChar = line[i + 1];
    
    if (inQuotes) {
      if (char === '"' && nextChar === '"') {
        current += '"';
        i++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        current += char;
      }
    } else {
      if (char === '"') {
        inQuotes = true;
      } else if (char === ',') {
        values.push(current);
        current = '';
      } else {
        current += char;
      }
    }
  }
  values.push(current);
  
  return values;
}

// Map product type names to IDs
function getProductIdFromType(productType) {
  if (!productType) return null;
  
  const lower = productType.toLowerCase();
  
  if (lower.includes('digital')) return 'digital';
  if (lower.includes('framed') || lower.includes('frame')) return 'print-framed';
  if (lower.includes('canvas')) return 'canvas';
  if (lower.includes('print') || lower.includes('paper')) return 'print';
  
  return null;
}

/**
 * GET /api/availability
 * 
 * Returns which products are sold out for today.
 */
router.get('/', (req, res) => {
  try {
    const pricing = loadPricingData();
    
    if (!pricing) {
      return res.json({ soldOut: {} });
    }
    
    const todayCounts = countTodaysOrders();
    const soldOut = {};
    
    for (const product of pricing.products) {
      const dailyLimit = product.dailyLimit;
      
      // null means unlimited
      if (dailyLimit === null || dailyLimit === undefined) {
        continue;
      }
      
      const todayCount = todayCounts[product.id] || 0;
      
      if (todayCount >= dailyLimit) {
        soldOut[product.id] = true;
      }
    }
    
    res.json({
      success: true,
      date: getTodayDate(),
      soldOut,
      counts: todayCounts, // Include counts for debugging
    });
    
  } catch (error) {
    console.error('Error checking availability:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to check availability',
    });
  }
});

export default router;
