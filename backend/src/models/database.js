/**
 * CSV Storage Model
 * 
 * Uses a simple CSV file for order storage instead of a database.
 * This approach is simple and allows easy viewing/editing in Excel.
 * 
 * For production scale, consider migrating to PostgreSQL or SQLite.
 */

import { existsSync, readFileSync, writeFileSync, appendFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const CSV_PATH = process.env.CSV_PATH || join(__dirname, '..', '..', 'data', 'orders.csv');

// CSV Headers - order matters!
const CSV_HEADERS = [
  'id',
  'created_at',
  'status',
  'pet_name',
  'pet_image_path',
  'pet_image_original_name',
  'style_id',
  'style_name',
  'product_type',
  'product_size',
  'price_cents',
  'currency',
  'requires_shipping',
  'customer_name',
  'customer_email',
  'customer_phone',
  'shipping_address',
  'shipping_suburb',
  'shipping_city',
  'shipping_postcode',
];

/**
 * Escape a value for CSV (handle commas, quotes, newlines)
 */
function escapeCSV(value) {
  if (value === null || value === undefined) return '';
  const str = String(value);
  // If contains comma, quote, or newline, wrap in quotes and escape internal quotes
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Parse a CSV value (unescape quotes)
 */
function parseCSVValue(value) {
  if (!value) return '';
  // Remove surrounding quotes if present
  if (value.startsWith('"') && value.endsWith('"')) {
    return value.slice(1, -1).replace(/""/g, '"');
  }
  return value;
}

/**
 * Parse a CSV line into an array (handles quoted fields)
 */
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
        i++; // Skip next quote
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
  values.push(current); // Don't forget last value
  
  return values;
}

/**
 * Initialise the CSV file with headers if it doesn't exist
 */
export async function initDatabase() {
  if (!existsSync(CSV_PATH)) {
    writeFileSync(CSV_PATH, CSV_HEADERS.join(',') + '\n', 'utf8');
    console.log('✓ Created orders.csv file');
  } else {
    console.log('✓ Orders CSV file exists');
  }
}

/**
 * Create a new order - append to CSV
 */
export function createOrder(orderData) {
  const row = [
    escapeCSV(orderData.id),
    escapeCSV(new Date().toISOString()),
    escapeCSV('pending_payment'),
    escapeCSV(orderData.petName),
    escapeCSV(orderData.imagePath),
    escapeCSV(orderData.imageOriginalName),
    escapeCSV(orderData.styleId),
    escapeCSV(orderData.styleName),
    escapeCSV(orderData.productType),
    escapeCSV(orderData.productSize || ''),
    escapeCSV(orderData.priceCents),
    escapeCSV(orderData.currency || 'NZD'),
    escapeCSV(orderData.requiresShipping ? 'true' : 'false'),
    escapeCSV(orderData.customerName),
    escapeCSV(orderData.customerEmail),
    escapeCSV(orderData.customerPhone),
    escapeCSV(orderData.shippingAddress || ''),
    escapeCSV(orderData.shippingSuburb || ''),
    escapeCSV(orderData.shippingCity || ''),
    escapeCSV(orderData.shippingPostcode || ''),
  ];
  
  appendFileSync(CSV_PATH, row.join(',') + '\n', 'utf8');
  
  return getOrderById(orderData.id);
}

/**
 * Get an order by ID
 */
export function getOrderById(id) {
  const orders = getAllOrders();
  return orders.find(order => order.id === id) || null;
}

/**
 * Get all orders from the CSV
 */
export function getAllOrders() {
  if (!existsSync(CSV_PATH)) {
    return [];
  }
  
  const content = readFileSync(CSV_PATH, 'utf8');
  const lines = content.trim().split('\n');
  
  if (lines.length <= 1) {
    return []; // Only headers or empty
  }
  
  const orders = [];
  
  // Skip header row
  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);
    
    if (values.length >= CSV_HEADERS.length) {
      orders.push({
        id: values[0],
        createdAt: values[1],
        status: values[2],
        petName: values[3],
        imagePath: values[4],
        imageOriginalName: values[5],
        styleId: values[6],
        styleName: values[7],
        productType: values[8],
        productSize: values[9],
        priceCents: parseInt(values[10]) || 0,
        price: (parseInt(values[10]) || 0) / 100,
        currency: values[11] || 'NZD',
        requiresShipping: values[12] === 'true',
        customerName: values[13],
        customerEmail: values[14],
        customerPhone: values[15],
        shippingAddress: values[16],
        shippingSuburb: values[17],
        shippingCity: values[18],
        shippingPostcode: values[19],
      });
    }
  }
  
  return orders;
}

/**
 * Update order status (rewrites the entire CSV)
 */
export function updateOrderStatus(id, status) {
  const orders = getAllOrders();
  const orderIndex = orders.findIndex(o => o.id === id);
  
  if (orderIndex === -1) return null;
  
  orders[orderIndex].status = status;
  
  // Rewrite the CSV
  rewriteCSV(orders);
  
  return orders[orderIndex];
}

/**
 * Rewrite the entire CSV with updated data
 */
function rewriteCSV(orders) {
  let content = CSV_HEADERS.join(',') + '\n';
  
  for (const order of orders) {
    const row = [
      escapeCSV(order.id),
      escapeCSV(order.createdAt),
      escapeCSV(order.status),
      escapeCSV(order.petName),
      escapeCSV(order.imagePath),
      escapeCSV(order.imageOriginalName),
      escapeCSV(order.styleId),
      escapeCSV(order.styleName),
      escapeCSV(order.productType),
      escapeCSV(order.productSize),
      escapeCSV(order.priceCents),
      escapeCSV(order.currency),
      escapeCSV(order.requiresShipping ? 'true' : 'false'),
      escapeCSV(order.customerName),
      escapeCSV(order.customerEmail),
      escapeCSV(order.customerPhone),
      escapeCSV(order.shippingAddress),
      escapeCSV(order.shippingSuburb),
      escapeCSV(order.shippingCity),
      escapeCSV(order.shippingPostcode),
    ];
    content += row.join(',') + '\n';
  }
  
  writeFileSync(CSV_PATH, content, 'utf8');
}

export default {
  initDatabase,
  createOrder,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
};
