/**
 * OrderReview Component
 * 
 * Shows a summary of all selections before submission.
 * Includes clear error and loading states.
 * 
 * Currently submits to backend for storage only.
 * Payment integration will be added in a future phase.
 */

import { formatPrice, getFreeShippingThreshold, qualifiesForFreeShipping } from '../config/pricing';

export default function OrderReview({ order, customerInfo, requiresShipping, isSubmitting, error, onSubmit }) {
  const { style, imagePreview, petName, product, size } = order;
  
  // Explicit discount calculation
  const isDiscounted = size.isDiscounted === true;
  const discountPercent = Number(size.discountPercent) || 0;
  const hasDiscount = isDiscounted && discountPercent > 0;
  const finalPrice = hasDiscount 
    ? Math.round(size.price * (1 - discountPercent / 100))
    : size.price;
  
  const freeShippingThreshold = getFreeShippingThreshold();
  const freeShipping = requiresShipping && qualifiesForFreeShipping(finalPrice);
  
  return (
    <div className="animate-fade-in">
      {/* Order Summary Card */}
      <div className="bg-white rounded-3xl shadow-soft overflow-hidden">
        {/* Pet Photo */}
        <div className="aspect-video md:aspect-[21/9] bg-charcoal-100 relative">
          <img
            src={imagePreview}
            alt={`Photo of ${petName}`}
            className="w-full h-full object-contain"
          />
          <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm rounded-full px-4 py-2">
            <span className="font-medium">{petName}</span>
          </div>
        </div>
        
        {/* Order Details */}
        <div className="p-6 md:p-8">
          <h3 className="text-2xl mb-6">Order Summary</h3>
          
          <div className="space-y-4">
            <SummaryRow label="Style" value={style.name} />
            <SummaryRow label="Product" value={product.name} />
            <SummaryRow label="Size" value={size.name} />
            <SummaryRow label="Pet's Name" value={petName} />
            
            {hasDiscount && (
              <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-2 text-red-600 text-sm">
                🎉 {discountPercent}% discount applied — you save {formatPrice(size.price - finalPrice)}!
              </div>
            )}
            
            <hr className="border-charcoal-100" />
            
            <div className="flex justify-between items-center text-xl">
              <span className="font-medium">Total</span>
              <div className="text-right">
                {hasDiscount && (
                  <span className="text-charcoal-400 line-through text-base mr-2">
                    {formatPrice(size.price)}
                  </span>
                )}
                <span className={`font-display text-2xl ${hasDiscount ? 'text-red-600' : 'text-sage-700'}`}>
                  {formatPrice(finalPrice)}
                </span>
              </div>
            </div>
            
            {requiresShipping && (
              <div className="flex justify-between items-center text-sm">
                <span className="text-charcoal-600">Shipping</span>
                <span className={freeShipping ? 'text-sage-600 font-medium' : 'text-charcoal-600'}>
                  {freeShipping ? 'Free' : `Free on orders over ${formatPrice(freeShippingThreshold)}`}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Customer Details Summary */}
      <div className="mt-6 bg-white rounded-2xl shadow-soft p-6 md:p-8">
        <h3 className="text-xl mb-4">Your Details</h3>
        
        <div className="space-y-3">
          <SummaryRow label="Name" value={customerInfo.name} />
          <SummaryRow label="Email" value={customerInfo.email} />
          <SummaryRow label="Phone" value={customerInfo.phone} />
          
          {requiresShipping && (
            <>
              <hr className="border-charcoal-100 my-4" />
              <h4 className="font-medium text-charcoal-800 mb-2">Shipping Address</h4>
              <p className="text-charcoal-600">
                {customerInfo.address}<br />
                {customerInfo.suburb}<br />
                {customerInfo.city} {customerInfo.postcode}
              </p>
            </>
          )}
        </div>
      </div>
      
      {/* What happens next */}
      <div className="mt-8 bg-cream-100 rounded-2xl p-6">
        <h4 className="font-medium text-lg mb-3">What happens next?</h4>
        <ol className="space-y-3 text-charcoal-600">
          <li className="flex items-start gap-3">
            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-sage-200 text-sage-800 flex items-center justify-center text-sm font-medium">1</span>
            <span>We'll review your photo and confirm it's suitable for your chosen style</span>
          </li>
          <li className="flex items-start gap-3">
            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-sage-200 text-sage-800 flex items-center justify-center text-sm font-medium">2</span>
            <span>You'll receive an email at {customerInfo.email} with a secure Stripe payment link</span>
          </li>
          <li className="flex items-start gap-3">
            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-sage-200 text-sage-800 flex items-center justify-center text-sm font-medium">3</span>
            <span>Your portrait will be {requiresShipping ? 'created and delivered within 5–15 business days' : 'ready within 1–3 business days'} after payment</span>
          </li>
        </ol>
      </div>
      
      {/* Error Message */}
      {error && (
        <div className="mt-6 bg-terracotta-50 border border-terracotta-200 rounded-xl p-4 flex items-start gap-3">
          <ErrorIcon className="text-terracotta-600 flex-shrink-0" />
          <div>
            <p className="font-medium text-terracotta-800">Something went wrong</p>
            <p className="text-terracotta-700">{error}</p>
          </div>
        </div>
      )}
      
      {/* Submit Button */}
      <div className="mt-8 text-center">
        <button
          type="button"
          onClick={onSubmit}
          disabled={isSubmitting}
          className="btn-primary text-xl min-w-[250px]"
        >
          {isSubmitting ? (
            <span className="flex items-center justify-center gap-3">
              <LoadingSpinner />
              Submitting...
            </span>
          ) : (
            'Submit Order Request'
          )}
        </button>
        
        <p className="mt-4 text-charcoal-500">
          No payment required at this stage
        </p>
      </div>
    </div>
  );
}

function SummaryRow({ label, value }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-charcoal-600">{label}</span>
      <span className="font-medium text-right">{value}</span>
    </div>
  );
}

function ErrorIcon({ className = '' }) {
  return (
    <svg 
      className={`w-6 h-6 ${className}`} 
      fill="none" 
      viewBox="0 0 24 24" 
      stroke="currentColor"
    >
      <path 
        strokeLinecap="round" 
        strokeLinejoin="round" 
        strokeWidth={2} 
        d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" 
      />
    </svg>
  );
}

function LoadingSpinner() {
  return (
    <svg 
      className="animate-spin w-5 h-5" 
      fill="none" 
      viewBox="0 0 24 24"
    >
      <circle 
        className="opacity-25" 
        cx="12" 
        cy="12" 
        r="10" 
        stroke="currentColor" 
        strokeWidth="4"
      />
      <path 
        className="opacity-75" 
        fill="currentColor" 
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );
}
