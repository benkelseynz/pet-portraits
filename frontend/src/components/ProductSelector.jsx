/**
 * ProductSelector Component
 * 
 * Displays available products and sizes with clear pricing.
 * Features:
 * - Loads products from pricing.json
 * - Shows discount banners with original/sale prices
 * - Checks daily stock limits via API
 * - Dynamic free shipping threshold
 */

import { useState, useEffect } from 'react';
import { 
  loadPricingData, 
  getProducts, 
  formatPrice, 
  getFinalPrice,
  getFreeShippingThreshold,
  qualifiesForFreeShipping 
} from '../config/pricing';

export default function ProductSelector({ 
  selectedProduct, 
  selectedSize, 
  onProductSelect, 
  onSizeSelect 
}) {
  const [products, setProducts] = useState([]);
  const [soldOutProducts, setSoldOutProducts] = useState({});
  const [loading, setLoading] = useState(true);
  
  // Load pricing data and check availability
  useEffect(() => {
    async function loadData() {
      await loadPricingData();
      setProducts(getProducts());
      
      // Check which products are sold out
      try {
        const response = await fetch('/api/availability');
        if (response.ok) {
          const data = await response.json();
          setSoldOutProducts(data.soldOut || {});
        }
      } catch (err) {
        console.log('Could not check availability:', err);
      }
      
      setLoading(false);
    }
    loadData();
  }, []);
  
  // Calculate prices with explicit discount handling
  const getDiscountedPrice = (size) => {
    if (!size) return 0;
    const isDiscounted = size.isDiscounted === true;
    const discountPercent = Number(size.discountPercent) || 0;
    if (isDiscounted && discountPercent > 0) {
      return Math.round(size.price * (1 - discountPercent / 100));
    }
    return size.price;
  };
  
  const freeShippingThreshold = getFreeShippingThreshold();
  const finalPrice = selectedSize ? getDiscountedPrice(selectedSize) : 0;
  const showFreeShipping = selectedSize && selectedProduct?.requiresShipping && qualifiesForFreeShipping(finalPrice);
  
  // Check if selected size has a discount
  const selectedHasDiscount = selectedSize?.isDiscounted === true && Number(selectedSize?.discountPercent) > 0;
  const selectedDiscountPercent = Number(selectedSize?.discountPercent) || 0;
  
  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin w-8 h-8 border-4 border-sage-600 border-t-transparent rounded-full mx-auto"></div>
        <p className="mt-4 text-charcoal-600">Loading products...</p>
      </div>
    );
  }
  
  return (
    <div className="animate-fade-in">
      {/* Pricing notice */}
      <div className="text-center mb-8 bg-cream-100 rounded-xl p-4">
        <p className="text-charcoal-600">
          💡 Free NZ shipping on orders over ${freeShippingThreshold}.
        </p>
      </div>
      
      {/* Product Type Selection - 2x2 grid on larger screens */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            isSelected={selectedProduct?.id === product.id}
            isSoldOut={soldOutProducts[product.id]}
            onSelect={() => !soldOutProducts[product.id] && onProductSelect(product)}
          />
        ))}
      </div>
      
      {/* Size Selection */}
      {selectedProduct && !soldOutProducts[selectedProduct.id] && (
        <div className="animate-fade-in">
          <h3 className="text-xl mb-4">
            Choose a Size
          </h3>
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
            {selectedProduct.sizes.map((size) => (
              <SizeCard
                key={size.id}
                size={size}
                isSelected={selectedSize?.id === size.id}
                onSelect={() => onSizeSelect(size)}
              />
            ))}
          </div>
        </div>
      )}
      
      {/* Price Summary */}
      {selectedSize && (
        <div className="animate-fade-in text-center bg-white rounded-2xl p-8 shadow-soft">
          <p className="text-charcoal-600 mb-2">Total</p>
          
          {/* Show discount if applicable */}
          {selectedHasDiscount ? (
            <div>
              <p className="text-xl text-charcoal-400 line-through">
                {formatPrice(selectedSize.price)}
              </p>
              <p className="text-4xl font-display text-red-600">
                {formatPrice(finalPrice)}
              </p>
              <p className="text-red-500 text-sm mt-1">
                You save {formatPrice(selectedSize.price - finalPrice)} ({selectedDiscountPercent}% off)
              </p>
            </div>
          ) : (
            <p className="text-4xl font-display text-sage-700">
              {formatPrice(finalPrice)}
            </p>
          )}
          
          <p className="text-charcoal-500 mt-2">
            {selectedProduct.name} • {selectedSize.name}
          </p>
          
          {/* Free shipping notice */}
          {selectedProduct.requiresShipping && (
            <p className={`mt-3 text-sm ${showFreeShipping ? 'text-sage-600 font-medium' : 'text-charcoal-500'}`}>
              {showFreeShipping 
                ? '✓ Free shipping within New Zealand' 
                : `Free shipping on orders over ${formatPrice(freeShippingThreshold)}`
              }
            </p>
          )}
          
          {/* Continue button */}
          <div className="mt-6">
            <a href="#details" className="btn-primary">
              Continue to Your Details
            </a>
          </div>
        </div>
      )}
      
      {/* Payment Info Notice */}
      <div className="mt-10 bg-gradient-to-r from-sage-50 to-cream-100 rounded-2xl p-6 md:p-8">
        <div className="flex items-start gap-4">
          <div className="text-2xl">💳</div>
          <div>
            <h4 className="font-medium text-lg mb-2">Payment Information</h4>
            <p className="text-charcoal-600 mb-3">
              We're currently in the process of integrating secure payments directly into our website via Stripe. 
              We're excited about our growth and want to ensure everything works perfectly before going live!
            </p>
            <p className="text-charcoal-600 mb-3">
              For now, after you place your order, you'll receive an email with a secure Stripe payment link 
              and simple payment instructions. We apologise for the extra step — full checkout integration is coming very soon!
            </p>
            <div className="mt-4 pt-4 border-t border-sage-200">
              <p className="text-charcoal-700 font-medium mb-2">Estimated Fulfilment Times:</p>
              <ul className="text-charcoal-600 space-y-1">
                <li>• <strong>Digital products:</strong> 1–3 business days after payment</li>
                <li>• <strong>Prints, frames & canvas:</strong> 5–15 business days after payment (depending on location)</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ProductCard({ product, isSelected, isSoldOut, onSelect }) {
  // Calculate starting price (with discounts applied)
  const startingPrice = Math.min(...product.sizes.map(s => {
    const isDiscounted = s.isDiscounted === true;
    const discountPercent = Number(s.discountPercent) || 0;
    if (isDiscounted && discountPercent > 0) {
      return Math.round(s.price * (1 - discountPercent / 100));
    }
    return s.price;
  }));
  const hasAnyDiscount = product.sizes.some(s => s.isDiscounted === true && Number(s.discountPercent) > 0);
  
  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={isSoldOut}
      className={`product-card text-left w-full relative ${isSelected ? 'selected' : ''} ${isSoldOut ? 'opacity-60 cursor-not-allowed' : ''}`}
      aria-pressed={isSelected}
    >
      {/* Sold Out banner */}
      {isSoldOut && (
        <div className="absolute top-4 right-4 z-10 bg-charcoal-700 text-white text-sm px-3 py-1 rounded-full">
          Sold Out Today
        </div>
      )}
      
      {/* Sale badge (if any size is discounted) */}
      {hasAnyDiscount && !isSoldOut && (
        <div className="absolute top-4 right-4 z-10 bg-red-500 text-white text-sm px-3 py-1 rounded-full">
          Sale
        </div>
      )}
      
      {/* Selection indicator */}
      {isSelected && !isSoldOut && !hasAnyDiscount && (
        <div className="absolute top-4 right-4">
          <div className="w-6 h-6 rounded-full bg-sage-600 flex items-center justify-center">
            <CheckIcon />
          </div>
        </div>
      )}
      
      {/* Icon */}
      <div className="mb-4">
        <ProductIcon type={product.icon} />
      </div>
      
      {/* Info */}
      <h3 className="text-lg mb-2">{product.name}</h3>
      <p className="text-charcoal-600 text-sm mb-4">{product.description}</p>
      
      {/* Starting price */}
      <p className="text-sage-700 font-medium">
        From {formatPrice(startingPrice)}
      </p>
    </button>
  );
}

function SizeCard({ size, isSelected, onSelect }) {
  // Explicitly check discount properties
  const isDiscounted = size.isDiscounted === true;
  const discountPercent = Number(size.discountPercent) || 0;
  const hasDiscount = isDiscounted && discountPercent > 0;
  const finalPrice = hasDiscount 
    ? Math.round(size.price * (1 - discountPercent / 100))
    : size.price;
  
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`
        relative p-5 bg-white rounded-xl text-left w-full
        border-2 transition-all duration-200
        ${isSelected 
          ? 'border-sage-500 bg-sage-50' 
          : 'border-charcoal-200 hover:border-sage-400'
        }
      `}
      aria-pressed={isSelected}
    >
      {/* Discount banner */}
      {hasDiscount && (
        <span className="absolute -top-3 right-4 bg-red-500 text-white text-xs px-2 py-1 rounded-full">
          {discountPercent}% OFF
        </span>
      )}
      
      {/* Popular badge */}
      {size.popular && !hasDiscount && (
        <span className="absolute -top-3 left-4 bg-terracotta-500 text-white text-xs px-2 py-1 rounded-full">
          Most Popular
        </span>
      )}
      
      {/* Selection indicator */}
      <div className="flex items-start justify-between mb-2">
        <h4 className="text-lg font-medium">{size.name}</h4>
        {isSelected && (
          <div className="w-5 h-5 rounded-full bg-sage-600 flex items-center justify-center flex-shrink-0">
            <CheckIcon small />
          </div>
        )}
      </div>
      
      <p className="text-charcoal-500 text-sm mb-3">{size.description}</p>
      
      {/* Price display */}
      {hasDiscount ? (
        <div className="flex items-baseline gap-2">
          <span className="text-charcoal-400 line-through text-sm">
            {formatPrice(size.price)}
          </span>
          <span className="text-xl text-red-600 font-medium">
            {formatPrice(finalPrice)}
          </span>
        </div>
      ) : (
        <p className="text-xl text-sage-700 font-medium">
          {formatPrice(size.price)}
        </p>
      )}
    </button>
  );
}

function ProductIcon({ type }) {
  const iconClass = "w-12 h-12 text-sage-600";
  
  switch (type) {
    case 'download':
      return (
        <svg className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} 
            d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
        </svg>
      );
    
    case 'photo':
      return (
        <svg className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} 
            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      );
    
    case 'frame':
      return (
        <svg className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} 
            d="M4 4h16v16H4V4z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} 
            d="M7 7h10v10H7V7z" />
        </svg>
      );
    
    case 'canvas':
      return (
        <svg className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} 
            d="M4 6a2 2 0 012-2h12a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V6z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} 
            d="M4 8h16M8 4v4" />
        </svg>
      );
    
    default:
      return null;
  }
}

function CheckIcon({ small = false }) {
  return (
    <svg 
      className={small ? "w-3 h-3 text-white" : "w-4 h-4 text-white"} 
      fill="none" 
      viewBox="0 0 24 24" 
      stroke="currentColor"
    >
      <path 
        strokeLinecap="round" 
        strokeLinejoin="round" 
        strokeWidth={3} 
        d="M5 13l4 4L19 7" 
      />
    </svg>
  );
}
