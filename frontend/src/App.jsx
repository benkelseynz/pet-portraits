/**
 * Main App Component
 * 
 * Orchestrates the entire ordering flow as a single-page application.
 * Manages global state for the order configuration and handles
 * transitions between different stages of the flow.
 * 
 * Flow stages:
 * 1. Hero + Style Selection
 * 2. Image Upload + Pet Name
 * 3. Product Selection
 * 4. Customer Details
 * 5. Review + Submit
 * 6. Confirmation
 */

import { useState, useCallback, useEffect } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import StyleSelector from './components/StyleSelector';
import ImageUpload from './components/ImageUpload';
import ProductSelector from './components/ProductSelector';
import CustomerDetails from './components/CustomerDetails';
import OrderReview from './components/OrderReview';
import Confirmation from './components/Confirmation';
import Footer from './components/Footer';
import { loadPricingData, getFreeShippingThreshold, getFinalPrice } from './config/pricing';

// API base URL - uses Vite proxy in development
const API_URL = '/api';

export default function App() {
  // Pricing data loading state
  const [pricingLoaded, setPricingLoaded] = useState(false);
  const [freeShippingThreshold, setFreeShippingThreshold] = useState(150);
  
  // Load pricing data on mount
  useEffect(() => {
    loadPricingData().then(() => {
      setPricingLoaded(true);
      setFreeShippingThreshold(getFreeShippingThreshold());
    });
  }, []);
  
  // Order configuration state
  const [order, setOrder] = useState({
    style: null,           // Selected illustration style object
    image: null,           // Uploaded image File object
    imagePreview: null,    // Data URL for preview
    petName: '',           // Pet's name
    product: null,         // Selected product type object
    size: null,            // Selected size option object
  });
  
  // Customer information state
  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    suburb: '',
    city: '',
    postcode: '',
  });
  
  // Track if customer details are complete
  const [customerDetailsComplete, setCustomerDetailsComplete] = useState(false);
  
  // UI state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [submittedOrder, setSubmittedOrder] = useState(null);
  
  // Check if product requires shipping
  const requiresShipping = order.product?.requiresShipping ?? false;
  
  // Update a single field in the order
  const updateOrder = useCallback((field, value) => {
    setOrder(prev => ({ ...prev, [field]: value }));
    setError(null); // Clear errors on user action
  }, []);
  
  // Handle image selection with preview generation
  const handleImageSelect = useCallback((file) => {
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        updateOrder('imagePreview', e.target.result);
      };
      reader.readAsDataURL(file);
      updateOrder('image', file);
    } else {
      updateOrder('image', null);
      updateOrder('imagePreview', null);
    }
  }, [updateOrder]);
  
  // Handle product change - reset size and customer details completion when product changes
  const handleProductChange = useCallback((product) => {
    setOrder(prev => ({
      ...prev,
      product,
      size: product?.sizes?.[0] || null, // Default to first size
    }));
    setCustomerDetailsComplete(false);
  }, []);
  
  // Handle customer details completion
  const handleCustomerDetailsContinue = useCallback(() => {
    setCustomerDetailsComplete(true);
    // Scroll to review section
    setTimeout(() => {
      document.getElementById('review')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  }, []);
  
  // Submit the order to the backend
  const handleSubmit = useCallback(async () => {
    setIsSubmitting(true);
    setError(null);
    
    try {
      // Calculate final price with explicit discount handling
      const size = order.size;
      const isDiscounted = size.isDiscounted === true;
      const discountPercent = Number(size.discountPercent) || 0;
      const finalPrice = (isDiscounted && discountPercent > 0)
        ? Math.round(size.price * (1 - discountPercent / 100))
        : size.price;
      
      // Build form data for multipart upload
      const formData = new FormData();
      formData.append('image', order.image);
      formData.append('petName', order.petName);
      formData.append('styleId', order.style.id);
      formData.append('styleName', order.style.name);
      formData.append('productId', order.product.id);
      formData.append('productType', order.product.name);
      formData.append('productSize', order.size?.name || '');
      formData.append('sizeId', order.size?.id || '');
      formData.append('originalPriceCents', Math.round(size.price * 100));
      formData.append('priceCents', Math.round(finalPrice * 100));
      formData.append('discountPercent', discountPercent);
      formData.append('requiresShipping', requiresShipping);
      
      // Customer info
      formData.append('customerName', customerInfo.name);
      formData.append('customerEmail', customerInfo.email);
      formData.append('customerPhone', customerInfo.phone);
      
      // Shipping address (if physical product)
      if (requiresShipping) {
        formData.append('shippingAddress', customerInfo.address);
        formData.append('shippingSuburb', customerInfo.suburb);
        formData.append('shippingCity', customerInfo.city);
        formData.append('shippingPostcode', customerInfo.postcode);
      }
      
      const response = await fetch(`${API_URL}/api/orders`, {
        method: 'POST',
        body: formData,
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Something went wrong. Please try again.');
      }
      
      // Success! Store the order details and show confirmation
      setSubmittedOrder(data.order);
      
      // Scroll to top to show confirmation
      window.scrollTo({ top: 0, behavior: 'smooth' });
      
    } catch (err) {
      console.error('Order submission failed:', err);
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }, [order, customerInfo, requiresShipping]);
  
  // Start a new order (reset everything)
  const handleStartNew = useCallback(() => {
    setOrder({
      style: null,
      image: null,
      imagePreview: null,
      petName: '',
      product: null,
      size: null,
    });
    setCustomerInfo({
      name: '',
      email: '',
      phone: '',
      address: '',
      suburb: '',
      city: '',
      postcode: '',
    });
    setCustomerDetailsComplete(false);
    setSubmittedOrder(null);
    setError(null);
  }, []);
  
  // Calculate readiness states
  const productSelected = order.style && order.image && order.petName.trim() && order.product && order.size;
  const canSubmit = productSelected && customerDetailsComplete;
  
  // If order has been submitted, show confirmation
  if (submittedOrder) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-grow">
          <Confirmation 
            order={submittedOrder}
            petName={order.petName}
            styleName={order.style.name}
            imagePreview={order.imagePreview}
            customerEmail={customerInfo.email}
            requiresShipping={requiresShipping}
            onStartNew={handleStartNew}
          />
        </main>
        <Footer />
      </div>
    );
  }
  
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-grow">
        {/* Hero Section */}
        <Hero />
        
        {/* Step 1: Style Selection */}
        <section id="styles" className="section bg-white">
          <div className="container-wide">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl mb-4">
                Choose Your Style
              </h2>
              <p className="text-lg text-charcoal-600 max-w-2xl mx-auto">
                Each style is carefully designed to capture your pet's unique personality. 
                Browse our collection and find the perfect look.
              </p>
            </div>
            
            <StyleSelector
              selectedStyle={order.style}
              onSelect={(style) => updateOrder('style', style)}
            />
          </div>
        </section>
        
        {/* Step 2: Image Upload + Pet Name */}
        {order.style && (
          <section id="upload" className="section bg-cream-100">
            <div className="container-narrow">
              <div className="text-center mb-12">
                <h2 className="text-3xl md:text-4xl mb-4">
                  Upload Your Pet's Photo
                </h2>
                <p className="text-lg text-charcoal-600 max-w-2xl mx-auto">
                  For the best result, use a clear, well-lit photo where we can see 
                  your pet's face. Front-facing photos work wonderfully.
                </p>
              </div>
              
              <ImageUpload
                selectedImage={order.image}
                imagePreview={order.imagePreview}
                petName={order.petName}
                onImageSelect={handleImageSelect}
                onPetNameChange={(name) => updateOrder('petName', name)}
              />
            </div>
          </section>
        )}
        
        {/* Step 3: Product Selection */}
        {order.style && order.image && order.petName.trim() && (
          <section id="products" className="section bg-white">
            <div className="container-wide">
              <div className="text-center mb-12">
                <h2 className="text-3xl md:text-4xl mb-4">
                  Select Your Product
                </h2>
                <p className="text-lg text-charcoal-600 max-w-2xl mx-auto">
                  Choose how you'd like to receive your portrait. Free shipping 
                  within New Zealand on orders over ${freeShippingThreshold}.
                </p>
              </div>
              
              <ProductSelector
                selectedProduct={order.product}
                selectedSize={order.size}
                onProductSelect={handleProductChange}
                onSizeSelect={(size) => updateOrder('size', size)}
              />
            </div>
          </section>
        )}
        
        {/* Step 4: Customer Details */}
        {productSelected && (
          <section id="details" className="section bg-cream-100">
            <div className="container-narrow">
              <div className="text-center mb-12">
                <h2 className="text-3xl md:text-4xl mb-4">
                  Your Details
                </h2>
                <p className="text-lg text-charcoal-600 max-w-2xl mx-auto">
                  {requiresShipping 
                    ? 'Please provide your contact and shipping details so we can deliver your portrait.'
                    : 'Please provide your contact details so we can send you your digital portrait.'
                  }
                </p>
              </div>
              
              <CustomerDetails
                customerInfo={customerInfo}
                requiresShipping={requiresShipping}
                onUpdate={setCustomerInfo}
                onContinue={handleCustomerDetailsContinue}
              />
            </div>
          </section>
        )}
        
        {/* Step 5: Review + Submit */}
        {canSubmit && (
          <section id="review" className="section bg-sage-50">
            <div className="container-narrow">
              <div className="text-center mb-12">
                <h2 className="text-3xl md:text-4xl mb-4">
                  Review Your Order
                </h2>
                <p className="text-lg text-charcoal-600 max-w-2xl mx-auto">
                  Check that everything looks right before submitting. 
                  You can make changes by scrolling back up.
                </p>
              </div>
              
              <OrderReview
                order={order}
                customerInfo={customerInfo}
                requiresShipping={requiresShipping}
                isSubmitting={isSubmitting}
                error={error}
                onSubmit={handleSubmit}
              />
            </div>
          </section>
        )}
      </main>
      
      <Footer />
    </div>
  );
}
