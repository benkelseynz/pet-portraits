/**
 * Confirmation Component
 * 
 * Displayed after successful order submission.
 * Shows order details and explains next steps.
 * 
 * Note: This currently shows a "pending" state since
 * payment is not yet integrated. When Stripe is added,
 * this would show payment confirmation or redirect to
 * Stripe Checkout.
 */

import { formatPrice } from '../config/pricing';

export default function Confirmation({ 
  order, 
  petName, 
  styleName, 
  imagePreview,
  customerEmail,
  requiresShipping,
  onStartNew 
}) {
  // Fulfilment times based on product type
  const creationTime = requiresShipping ? '5–15 business days' : '1–3 business days';
  
  return (
    <div className="section bg-gradient-to-b from-sage-50 to-cream-50">
      <div className="container-narrow">
        {/* Success message */}
        <div className="text-center mb-10 animate-fade-in">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-sage-100 mb-6">
            <CheckIcon className="w-10 h-10 text-sage-600" />
          </div>
          
          <h1 className="text-3xl md:text-4xl mb-4">
            Thank You!
          </h1>
          <p className="text-xl text-charcoal-600">
            Your order request for {petName}'s portrait has been received.
          </p>
          <p className="text-charcoal-500 mt-2">
            We've sent a confirmation email to {customerEmail}
          </p>
        </div>
        
        {/* Order Card */}
        <div className="bg-white rounded-3xl shadow-soft overflow-hidden mb-10 animate-fade-in" style={{ animationDelay: '100ms' }}>
          {/* Pet photo */}
          {imagePreview && (
            <div className="aspect-video bg-charcoal-100">
              <img
                src={imagePreview}
                alt={`Photo of ${petName}`}
                className="w-full h-full object-contain"
              />
            </div>
          )}
          
          {/* Order details */}
          <div className="p-6 md:p-8">
            <div className="flex flex-wrap gap-4 mb-6">
              <div className="bg-sage-100 text-sage-800 px-3 py-1 rounded-full text-sm">
                Order #{order.id.slice(0, 8).toUpperCase()}
              </div>
              <div className="bg-cream-200 text-charcoal-700 px-3 py-1 rounded-full text-sm">
                {order.status === 'pending_payment' ? 'Awaiting Confirmation' : order.status}
              </div>
            </div>
            
            <div className="space-y-3">
              <DetailRow label="Pet's Name" value={petName} />
              <DetailRow label="Style" value={styleName} />
              <DetailRow label="Product" value={`${order.productType}${order.productSize ? ` - ${order.productSize}` : ''}`} />
              <DetailRow label="Estimated Price" value={formatPrice(order.price)} />
              <DetailRow label="Submitted" value={new Date(order.createdAt).toLocaleDateString('en-NZ', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })} />
            </div>
          </div>
        </div>
        
        {/* Next steps */}
        <div className="bg-white rounded-2xl p-6 md:p-8 mb-10 animate-fade-in" style={{ animationDelay: '200ms' }}>
          <h2 className="text-xl mb-6">What Happens Next?</h2>
          
          <div className="space-y-6">
            <TimelineItem 
              step={1}
              title="We'll Review Your Photo"
              description="Our team will check your photo is suitable for your chosen style. This usually takes 1–2 business days."
              status="current"
            />
            <TimelineItem 
              step={2}
              title="Confirm & Pay"
              description={`You'll receive an email at ${customerEmail} with a secure Stripe payment link.`}
              status="upcoming"
            />
            <TimelineItem 
              step={3}
              title="Portrait Creation"
              description={`Your custom portrait will be created within ${creationTime} after payment is received.`}
              status="upcoming"
            />
            <TimelineItem 
              step={4}
              title="Delivery"
              description={requiresShipping 
                ? "Your print will be carefully packaged and shipped with tracking within NZ."
                : "Your high-resolution digital file will be emailed directly to you."}
              status="upcoming"
            />
          </div>
        </div>
        
        {/* Contact info */}
        <div className="text-center text-charcoal-600 animate-fade-in" style={{ animationDelay: '300ms' }}>
          <p className="mb-4">
            Have questions? We're here to help.
          </p>
          <p className="font-medium">
            📧 pawtraitshello@gmail.com
          </p>
        </div>
        
        {/* Start new order */}
        <div className="text-center mt-10 animate-fade-in" style={{ animationDelay: '400ms' }}>
          <button
            type="button"
            onClick={onStartNew}
            className="btn-secondary"
          >
            Create Another Portrait
          </button>
        </div>
      </div>
    </div>
  );
}

function DetailRow({ label, value }) {
  return (
    <div className="flex justify-between items-center py-2 border-b border-charcoal-100 last:border-0">
      <span className="text-charcoal-600">{label}</span>
      <span className="font-medium text-right">{value}</span>
    </div>
  );
}

function TimelineItem({ step, title, description, status }) {
  const isActive = status === 'current';
  const isComplete = status === 'complete';
  
  return (
    <div className="flex gap-4">
      {/* Step indicator */}
      <div className="flex flex-col items-center">
        <div className={`
          w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium
          ${isComplete ? 'bg-sage-600 text-white' : ''}
          ${isActive ? 'bg-sage-100 text-sage-800 ring-2 ring-sage-300' : ''}
          ${!isComplete && !isActive ? 'bg-charcoal-100 text-charcoal-400' : ''}
        `}>
          {isComplete ? <CheckIcon className="w-4 h-4" /> : step}
        </div>
        <div className="w-0.5 h-full bg-charcoal-200 mt-2 last:hidden" />
      </div>
      
      {/* Content */}
      <div className="pb-6">
        <h3 className={`font-medium mb-1 ${isActive ? 'text-sage-800' : 'text-charcoal-900'}`}>
          {title}
          {isActive && <span className="ml-2 text-sage-600 text-sm">(In Progress)</span>}
        </h3>
        <p className="text-charcoal-600">{description}</p>
      </div>
    </div>
  );
}

function CheckIcon({ className = '' }) {
  return (
    <svg 
      className={className} 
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
