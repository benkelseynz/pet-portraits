/**
 * Header Component
 * 
 * Simple, accessible header with logo and navigation.
 * Sticks to top on scroll for easy access to navigation.
 */

export default function Header() {
  return (
    <header className="sticky top-0 z-50 bg-cream-50/95 backdrop-blur-sm border-b border-cream-200">
      <div className="container-wide py-4 flex items-center justify-between">
        {/* Logo */}
        <a 
          href="/" 
          className="flex items-center gap-3 text-charcoal-900 hover:text-sage-700 transition-colors"
        >
          <img 
            src="/images/logo.png" 
            alt="Pawtraits logo" 
            className="w-10 h-10 object-contain"
          />
          <span className="font-display text-2xl">Pawtraits</span>
        </a>
        
        {/* Navigation - items-center ensures vertical centering */}
        <nav className="hidden md:flex items-center gap-8">
          <a 
            href="#styles" 
            className="text-charcoal-600 hover:text-sage-700 transition-colors leading-none flex items-center h-[44px]"
          >
            Styles
          </a>
          <a 
            href="#how-it-works" 
            className="text-charcoal-600 hover:text-sage-700 transition-colors leading-none flex items-center h-[44px]"
          >
            How It Works
          </a>
          <a 
            href="#styles" 
            className="btn-primary !py-3 !px-6"
          >
            Get Started
          </a>
        </nav>
        
        {/* Mobile CTA */}
        <a 
          href="#styles" 
          className="md:hidden btn-primary !py-3 !px-5 !text-base"
        >
          Get Started
        </a>
      </div>
    </header>
  );
}
