/**
 * ImageUpload Component
 * 
 * Handles pet photo upload with:
 * - Drag and drop support
 * - Click to browse
 * - File validation (type, size)
 * - Preview display
 * - Pet name input
 * 
 * Designed for older users: large drop zone, clear instructions,
 * helpful error messages.
 */

import { useState, useRef, useCallback } from 'react';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export default function ImageUpload({ 
  selectedImage, 
  imagePreview, 
  petName,
  onImageSelect, 
  onPetNameChange 
}) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);
  
  const validateFile = useCallback((file) => {
    if (!file) return 'Please select a file';
    
    if (!ALLOWED_TYPES.includes(file.type)) {
      return 'Please upload a JPEG, PNG, or WebP image';
    }
    
    if (file.size > MAX_FILE_SIZE) {
      return 'File is too large. Maximum size is 10MB';
    }
    
    return null;
  }, []);
  
  const handleFile = useCallback((file) => {
    const validationError = validateFile(file);
    
    if (validationError) {
      setError(validationError);
      return;
    }
    
    setError(null);
    onImageSelect(file);
  }, [validateFile, onImageSelect]);
  
  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    
    const file = e.dataTransfer?.files?.[0];
    if (file) {
      handleFile(file);
    }
  }, [handleFile]);
  
  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);
  
  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);
  
  const handleInputChange = useCallback((e) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFile(file);
    }
  }, [handleFile]);
  
  const handleRemove = useCallback(() => {
    onImageSelect(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [onImageSelect]);
  
  return (
    <div className="space-y-8 animate-fade-in">
      {/* Image Upload Area */}
      <div>
        <label className="block text-lg font-medium mb-3">
          Pet Photo <span className="text-terracotta-500">*</span>
        </label>
        
        {!selectedImage ? (
          // Upload zone
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={() => fileInputRef.current?.click()}
            className={`
              relative border-2 border-dashed rounded-2xl p-10 md:p-16
              cursor-pointer transition-all duration-200
              ${isDragging 
                ? 'border-sage-500 bg-sage-50' 
                : 'border-charcoal-300 hover:border-sage-400 hover:bg-cream-100'
              }
              ${error ? 'border-terracotta-400 bg-terracotta-50' : ''}
            `}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept={ALLOWED_TYPES.join(',')}
              onChange={handleInputChange}
              className="sr-only"
              aria-label="Upload pet photo"
            />
            
            <div className="text-center">
              <UploadIcon className={`mx-auto mb-4 ${isDragging ? 'text-sage-600' : 'text-charcoal-400'}`} />
              
              <p className="text-xl mb-2">
                {isDragging ? 'Drop your photo here' : 'Drag and drop your pet\'s photo here'}
              </p>
              <p className="text-charcoal-500 mb-4">
                or click to browse your files
              </p>
              <p className="text-sm text-charcoal-400">
                JPEG, PNG, or WebP • Maximum 10MB
              </p>
            </div>
          </div>
        ) : (
          // Preview
          <div className="relative bg-white rounded-2xl overflow-hidden shadow-soft">
            <div className="aspect-video md:aspect-[4/3] relative">
              <img
                src={imagePreview}
                alt="Your pet's photo preview"
                className="w-full h-full object-contain bg-charcoal-100"
              />
            </div>
            
            {/* File info and remove button */}
            <div className="p-4 flex items-center justify-between border-t border-charcoal-100">
              <div className="flex items-center gap-3">
                <CheckCircleIcon className="text-sage-600" />
                <div>
                  <p className="font-medium">{selectedImage.name}</p>
                  <p className="text-sm text-charcoal-500">
                    {(selectedImage.size / 1024 / 1024).toFixed(1)} MB
                  </p>
                </div>
              </div>
              
              <button
                type="button"
                onClick={handleRemove}
                className="px-4 py-2 text-charcoal-600 hover:text-terracotta-600 hover:bg-terracotta-50 rounded-lg transition-colors"
              >
                Remove
              </button>
            </div>
          </div>
        )}
        
        {/* Error message */}
        {error && (
          <p className="mt-3 text-terracotta-600 flex items-center gap-2">
            <ErrorIcon />
            {error}
          </p>
        )}
        
        {/* Tips for good photos */}
        <div className="mt-6 bg-sage-50 rounded-xl p-5">
          <h4 className="font-medium mb-3 flex items-center gap-2">
            <TipIcon className="text-sage-600" />
            Tips for the best result
          </h4>
          <ul className="space-y-2 text-charcoal-600">
            <li className="flex items-start gap-2">
              <span className="text-sage-500 mt-1">•</span>
              Use a clear, well-lit photo where we can see your pet's face
            </li>
            <li className="flex items-start gap-2">
              <span className="text-sage-500 mt-1">•</span>
              Front-facing photos tend to work best
            </li>
            <li className="flex items-start gap-2">
              <span className="text-sage-500 mt-1">•</span>
              Avoid blurry or very dark images
            </li>
          </ul>
        </div>
      </div>
      
      {/* Pet Name Input */}
      <div>
        <label htmlFor="petName" className="block text-lg font-medium mb-3">
          What's your pet's name? <span className="text-terracotta-500">*</span>
        </label>
        <input
          id="petName"
          type="text"
          value={petName}
          onChange={(e) => onPetNameChange(e.target.value)}
          placeholder="e.g., Max, Luna, Whiskers"
          className="input-field max-w-md"
          maxLength={100}
        />
        <p className="mt-2 text-charcoal-500">
          We'll include their name in your portrait if you'd like
        </p>
      </div>
      
      {/* Continue prompt */}
      {selectedImage && petName.trim() && (
        <div className="text-center pt-4">
          <a href="#products" className="btn-primary">
            Continue to Select Product
          </a>
        </div>
      )}
    </div>
  );
}

function UploadIcon({ className = '' }) {
  return (
    <svg 
      className={`w-16 h-16 ${className}`} 
      fill="none" 
      viewBox="0 0 24 24" 
      stroke="currentColor"
      aria-hidden="true"
    >
      <path 
        strokeLinecap="round" 
        strokeLinejoin="round" 
        strokeWidth={1.5} 
        d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" 
      />
    </svg>
  );
}

function CheckCircleIcon({ className = '' }) {
  return (
    <svg 
      className={`w-6 h-6 ${className}`} 
      fill="none" 
      viewBox="0 0 24 24" 
      stroke="currentColor"
      aria-hidden="true"
    >
      <path 
        strokeLinecap="round" 
        strokeLinejoin="round" 
        strokeWidth={2} 
        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" 
      />
    </svg>
  );
}

function ErrorIcon() {
  return (
    <svg 
      className="w-5 h-5" 
      fill="none" 
      viewBox="0 0 24 24" 
      stroke="currentColor"
      aria-hidden="true"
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

function TipIcon({ className = '' }) {
  return (
    <svg 
      className={`w-5 h-5 ${className}`} 
      fill="none" 
      viewBox="0 0 24 24" 
      stroke="currentColor"
      aria-hidden="true"
    >
      <path 
        strokeLinecap="round" 
        strokeLinejoin="round" 
        strokeWidth={2} 
        d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" 
      />
    </svg>
  );
}
