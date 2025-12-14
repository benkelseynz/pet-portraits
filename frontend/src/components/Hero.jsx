/**
 * Hero Component
 * 
 * Clear, compelling introduction to the service.
 * Designed for immediate understanding by all ages.
 * Large text, strong contrast, obvious call to action.
 */

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-cream-50 to-cream-100">
      {/* Subtle decorative background */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-20 left-10 w-64 h-64 bg-sage-200 rounded-full blur-3xl" />
        <div className="absolute bottom-10 right-10 w-80 h-80 bg-terracotta-100 rounded-full blur-3xl" />
      </div>
      
      <div className="relative container-wide py-20 md:py-32">
        <div className="max-w-3xl mx-auto text-center">
          {/* Main headline */}
          <h1 className="text-4xl md:text-5xl lg:text-6xl leading-tight mb-6">
            Turn Your Pet Into a
            <span className="block text-sage-600">Work of Art</span>
          </h1>
          
          {/* Supporting copy - plain English, no jargon */}
          <p className="text-xl md:text-2xl text-charcoal-600 mb-8 leading-relaxed">
            We create beautiful custom illustrations of your beloved pets. 
            Simply upload a photo, choose a style, and we'll do the rest.
          </p>
          
          {/* Trust indicators */}
          <div className="flex flex-wrap justify-center gap-x-8 gap-y-4 text-charcoal-500 mb-10">
            <div className="flex items-center gap-2">
              <CheckIcon />
              <span>Custom illustrated artwork</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckIcon />
              <span>Free NZ shipping over $150</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckIcon />
              <span>100% satisfaction guarantee</span>
            </div>
          </div>
          
          {/* Primary CTA */}
          <a 
            href="#styles" 
            className="btn-primary text-xl"
          >
            Choose Your Style
          </a>
        </div>
      </div>
      
      {/* How it works section */}
      <div id="how-it-works" className="relative bg-white py-16 md:py-20">
        <div className="container-wide">
          <h2 className="text-2xl md:text-3xl text-center mb-12">
            How It Works
          </h2>
          
          <div className="grid md:grid-cols-3 gap-8 md:gap-12 max-w-4xl mx-auto">
            <Step 
              number="1"
              title="Choose a Style"
              description="Browse our collection of illustration styles and pick the one that suits your pet best."
            />
            <Step 
              number="2"
              title="Upload a Photo"
              description="Share a clear photo of your pet. We'll use it as the reference for your custom portrait."
            />
            <Step 
              number="3"
              title="Receive Your Art"
              description="Your portrait is created within days. Choose digital delivery or a beautiful printed version."
            />
          </div>
        </div>
      </div>
    </section>
  );
}

function Step({ number, title, description }) {
  return (
    <div className="text-center">
      <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-sage-100 text-sage-700 font-display text-2xl mb-4">
        {number}
      </div>
      <h3 className="text-xl mb-2">{title}</h3>
      <p className="text-charcoal-600">{description}</p>
    </div>
  );
}

function CheckIcon() {
  return (
    <svg 
      className="w-5 h-5 text-sage-600" 
      fill="none" 
      viewBox="0 0 24 24" 
      stroke="currentColor"
      aria-hidden="true"
    >
      <path 
        strokeLinecap="round" 
        strokeLinejoin="round" 
        strokeWidth={2} 
        d="M5 13l4 4L19 7" 
      />
    </svg>
  );
}
