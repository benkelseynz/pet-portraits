/**
 * CustomerDetails Component
 * 
 * Collects customer information before order submission.
 * 
 * For digital orders: name, email, phone
 * For physical orders: name, email, phone, shipping address
 * 
 * All fields are required before proceeding.
 */

import { useState, useEffect } from 'react';

export default function CustomerDetails({ 
  customerInfo,
  requiresShipping,
  onUpdate,
  onContinue,
}) {
  const [errors, setErrors] = useState({});
  
  // Validate a single field
  const validateField = (name, value) => {
    switch (name) {
      case 'name':
        return value.trim() ? '' : 'Please enter your name';
      case 'email':
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!value.trim()) return 'Please enter your email address';
        if (!emailRegex.test(value)) return 'Please enter a valid email address';
        return '';
      case 'phone':
        const phoneRegex = /^[\d\s\-+()]{8,}$/;
        if (!value.trim()) return 'Please enter your phone number';
        if (!phoneRegex.test(value)) return 'Please enter a valid phone number';
        return '';
      case 'address':
        return requiresShipping && !value.trim() ? 'Please enter your street address' : '';
      case 'suburb':
        return requiresShipping && !value.trim() ? 'Please enter your suburb' : '';
      case 'city':
        return requiresShipping && !value.trim() ? 'Please enter your city' : '';
      case 'postcode':
        return requiresShipping && !value.trim() ? 'Please enter your postcode' : '';
      default:
        return '';
    }
  };
  
  // Handle field change
  const handleChange = (e) => {
    const { name, value } = e.target;
    onUpdate({ ...customerInfo, [name]: value });
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };
  
  // Handle blur - validate on leaving field
  const handleBlur = (e) => {
    const { name, value } = e.target;
    const error = validateField(name, value);
    if (error) {
      setErrors(prev => ({ ...prev, [name]: error }));
    }
  };
  
  // Validate all fields
  const validateAll = () => {
    const fieldsToValidate = ['name', 'email', 'phone'];
    if (requiresShipping) {
      fieldsToValidate.push('address', 'suburb', 'city', 'postcode');
    }
    
    const newErrors = {};
    let isValid = true;
    
    fieldsToValidate.forEach(field => {
      const error = validateField(field, customerInfo[field] || '');
      if (error) {
        newErrors[field] = error;
        isValid = false;
      }
    });
    
    setErrors(newErrors);
    return isValid;
  };
  
  // Handle continue button
  const handleContinue = () => {
    if (validateAll()) {
      onContinue();
    }
  };
  
  return (
    <div className="animate-fade-in">
      <div className="bg-white rounded-2xl shadow-soft p-6 md:p-8">
        {/* Contact Details */}
        <div className="mb-8">
          <h3 className="text-xl font-medium mb-6">Your Contact Details</h3>
          
          <div className="space-y-5">
            {/* Name */}
            <div>
              <label htmlFor="name" className="block text-base font-medium mb-2">
                Full Name <span className="text-terracotta-500">*</span>
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={customerInfo.name || ''}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="Jane Smith"
                className={`input-field ${errors.name ? 'border-terracotta-400' : ''}`}
              />
              {errors.name && (
                <p className="mt-2 text-terracotta-600 text-sm">{errors.name}</p>
              )}
            </div>
            
            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-base font-medium mb-2">
                Email Address <span className="text-terracotta-500">*</span>
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={customerInfo.email || ''}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="jane@example.com"
                className={`input-field ${errors.email ? 'border-terracotta-400' : ''}`}
              />
              {errors.email && (
                <p className="mt-2 text-terracotta-600 text-sm">{errors.email}</p>
              )}
              <p className="mt-2 text-charcoal-500 text-sm">
                We'll send your order confirmation and updates to this address
              </p>
            </div>
            
            {/* Phone */}
            <div>
              <label htmlFor="phone" className="block text-base font-medium mb-2">
                Phone Number <span className="text-terracotta-500">*</span>
              </label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={customerInfo.phone || ''}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="021 123 4567"
                className={`input-field ${errors.phone ? 'border-terracotta-400' : ''}`}
              />
              {errors.phone && (
                <p className="mt-2 text-terracotta-600 text-sm">{errors.phone}</p>
              )}
            </div>
          </div>
        </div>
        
        {/* Shipping Address - only for physical products */}
        {requiresShipping && (
          <div className="border-t border-charcoal-100 pt-8">
            <h3 className="text-xl font-medium mb-6">Shipping Address</h3>
            <p className="text-charcoal-600 mb-6">
              We'll deliver your portrait to this address within New Zealand.
            </p>
            
            <div className="space-y-5">
              {/* Street Address */}
              <div>
                <label htmlFor="address" className="block text-base font-medium mb-2">
                  Street Address <span className="text-terracotta-500">*</span>
                </label>
                <input
                  type="text"
                  id="address"
                  name="address"
                  value={customerInfo.address || ''}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="123 Main Street"
                  className={`input-field ${errors.address ? 'border-terracotta-400' : ''}`}
                />
                {errors.address && (
                  <p className="mt-2 text-terracotta-600 text-sm">{errors.address}</p>
                )}
              </div>
              
              {/* Suburb */}
              <div>
                <label htmlFor="suburb" className="block text-base font-medium mb-2">
                  Suburb <span className="text-terracotta-500">*</span>
                </label>
                <input
                  type="text"
                  id="suburb"
                  name="suburb"
                  value={customerInfo.suburb || ''}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="Ponsonby"
                  className={`input-field ${errors.suburb ? 'border-terracotta-400' : ''}`}
                />
                {errors.suburb && (
                  <p className="mt-2 text-terracotta-600 text-sm">{errors.suburb}</p>
                )}
              </div>
              
              {/* City and Postcode row */}
              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="city" className="block text-base font-medium mb-2">
                    City <span className="text-terracotta-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="city"
                    name="city"
                    value={customerInfo.city || ''}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="Auckland"
                    className={`input-field ${errors.city ? 'border-terracotta-400' : ''}`}
                  />
                  {errors.city && (
                    <p className="mt-2 text-terracotta-600 text-sm">{errors.city}</p>
                  )}
                </div>
                
                <div>
                  <label htmlFor="postcode" className="block text-base font-medium mb-2">
                    Postcode <span className="text-terracotta-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="postcode"
                    name="postcode"
                    value={customerInfo.postcode || ''}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="1021"
                    className={`input-field ${errors.postcode ? 'border-terracotta-400' : ''}`}
                  />
                  {errors.postcode && (
                    <p className="mt-2 text-terracotta-600 text-sm">{errors.postcode}</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      
      {/* Continue button */}
      <div className="text-center mt-8">
        <button
          type="button"
          onClick={handleContinue}
          className="btn-primary"
        >
          Continue to Review Order
        </button>
      </div>
    </div>
  );
}
