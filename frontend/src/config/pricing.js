/**
 * Product and Pricing Configuration
 * 
 * IMPORTANT: Pricing data is stored in /public/data/pricing.json
 * Edit that file to update prices, discounts, and daily limits.
 * 
 * This module provides helper functions to work with the pricing data.
 */

// Default values used before JSON is loaded
export const FREE_SHIPPING_THRESHOLD = 150;

// Cache for loaded pricing data
let pricingData = null;
let loadingPromise = null;

/**
 * Load pricing data from JSON file
 */
export async function loadPricingData() {
  if (pricingData) return pricingData;
  
  if (loadingPromise) return loadingPromise;
  
  loadingPromise = fetch('/data/pricing.json')
    .then(res => res.json())
    .then(data => {
      pricingData = data;
      return data;
    })
    .catch(err => {
      console.error('Failed to load pricing data:', err);
      return null;
    });
  
  return loadingPromise;
}

/**
 * Get pricing data synchronously (returns cached data or null)
 */
export function getPricingData() {
  return pricingData;
}

/**
 * Currency configuration (fallback)
 */
export const currency = {
  code: 'NZD',
  symbol: '$',
  locale: 'en-NZ',
};

/**
 * Format a price for display
 */
export function formatPrice(amount, decimals = 0) {
  const data = getPricingData();
  const locale = data?.currency?.locale || currency.locale;
  const code = data?.currency?.code || currency.code;
  
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: code,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(amount);
}

/**
 * Calculate discounted price
 */
export function calculateDiscountedPrice(originalPrice, discountPercent) {
  if (!discountPercent || discountPercent <= 0) return originalPrice;
  return Math.round(originalPrice * (1 - discountPercent / 100));
}

/**
 * Get the final price for a size (applies discount if applicable)
 */
export function getFinalPrice(size) {
  if (!size) return 0;
  if (size.isDiscounted && size.discountPercent > 0) {
    return calculateDiscountedPrice(size.price, size.discountPercent);
  }
  return size.price;
}

/**
 * Get free shipping threshold
 */
export function getFreeShippingThreshold() {
  const data = getPricingData();
  return data?.shipping?.freeThreshold || FREE_SHIPPING_THRESHOLD;
}

/**
 * Check if order qualifies for free shipping
 */
export function qualifiesForFreeShipping(price) {
  return price >= getFreeShippingThreshold();
}

/**
 * Check if product requires shipping address
 */
export function requiresShippingAddress(product) {
  return product?.requiresShipping ?? false;
}

/**
 * Get products array from loaded data
 */
export function getProducts() {
  const data = getPricingData();
  return data?.products || [];
}

/**
 * Get a specific product by ID
 */
export function getProductById(productId) {
  const products = getProducts();
  return products.find(p => p.id === productId);
}

/**
 * Get a specific size option
 */
export function getSizeById(productId, sizeId) {
  const product = getProductById(productId);
  if (!product) return null;
  return product.sizes.find(s => s.id === sizeId);
}

export default {
  loadPricingData,
  getPricingData,
  getProducts,
  currency,
  formatPrice,
  calculateDiscountedPrice,
  getFinalPrice,
  getFreeShippingThreshold,
  qualifiesForFreeShipping,
  requiresShippingAddress,
  getProductById,
  getSizeById,
  FREE_SHIPPING_THRESHOLD,
};
