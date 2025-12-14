/**
 * Footer Component
 * 
 * Simple, informative footer with contact info and links.
 */

export default function Footer() {
  const currentYear = new Date().getFullYear();
  
  return (
    <footer className="bg-charcoal-900 text-white py-12">
      <div className="container-wide">
        <div className="grid md:grid-cols-3 gap-10 mb-10">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <img 
                src="/images/logo.png" 
                alt="Pawtraits logo" 
                className="w-8 h-8 object-contain brightness-0 invert"
              />
              <span className="font-display text-xl">Pawtraits</span>
            </div>
            <p className="text-charcoal-400 leading-relaxed">
              Turning beloved pets into beautiful works of art. 
              Custom illustrations made with love in New Zealand.
            </p>
          </div>
          
          {/* Quick Links */}
          <div>
            <h4 className="font-medium text-lg mb-4">Quick Links</h4>
            <ul className="space-y-2">
              <li>
                <a href="#styles" className="text-charcoal-400 hover:text-white transition-colors">
                  Browse Styles
                </a>
              </li>
              <li>
                <a href="#how-it-works" className="text-charcoal-400 hover:text-white transition-colors">
                  How It Works
                </a>
              </li>
              <li>
                <a href="#faq" className="text-charcoal-400 hover:text-white transition-colors">
                  FAQ
                </a>
              </li>
            </ul>
          </div>
          
          {/* Contact */}
          <div>
            <h4 className="font-medium text-lg mb-4">Get in Touch</h4>
            <ul className="space-y-2 text-charcoal-400">
              <li>
                <a href="mailto:pawtraitshello@gmail.com" className="hover:text-white transition-colors">
                  📧 pawtraitshello@gmail.com
                </a>
              </li>
              <li>
                <a href="https://instagram.com/pawtraits_nz" className="hover:text-white transition-colors">
                  📸 @pawtraits_nz
                </a>
              </li>
            </ul>
          </div>
        </div>
        
        {/* Bottom bar */}
        <div className="pt-8 border-t border-charcoal-800 flex flex-col sm:flex-row justify-between items-center gap-4 text-charcoal-500 text-sm">
          <p>© {currentYear} Pawtraits. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
