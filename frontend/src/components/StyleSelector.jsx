/**
 * StyleSelector Component
 * 
 * Displays available illustration styles in a visual grid.
 * Each style card shows examples and includes a before/after
 * comparison on selection.
 * 
 * Designed for easy scanning and clear selection feedback.
 */

import { useState } from 'react';
import { illustrationStyles } from '../config/styles';

export default function StyleSelector({ selectedStyle, onSelect }) {
  const [previewStyle, setPreviewStyle] = useState(null);
  
  return (
    <div>
      {/* Style Grid - grid-rows ensures equal heights */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12 auto-rows-fr">
        {illustrationStyles.map((style) => (
          <StyleCard
            key={style.id}
            style={style}
            isSelected={selectedStyle?.id === style.id}
            onSelect={() => onSelect(style)}
            onPreview={() => setPreviewStyle(style)}
          />
        ))}
      </div>
      
      {/* Before/After Preview for Selected Style */}
      {selectedStyle && (
        <BeforeAfterPreview style={selectedStyle} />
      )}
    </div>
  );
}

function StyleCard({ style, isSelected, onSelect, onPreview }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`style-card text-left w-full h-full flex flex-col ${isSelected ? 'selected' : ''}`}
      aria-pressed={isSelected}
    >
      {/* Popular badge */}
      {style.popular && (
        <div className="absolute top-4 right-4 z-10 bg-terracotta-500 text-white text-sm px-3 py-1 rounded-full">
          Popular
        </div>
      )}
      
      {/* Example image - fixed aspect ratio */}
      <div className="aspect-square bg-charcoal-100 relative overflow-hidden flex-shrink-0">
        <img 
          src={style.examples[0]} 
          alt={`${style.name} example`}
          className="w-full h-full object-cover"
          onError={(e) => {
            // Hide broken images and show placeholder
            e.target.style.display = 'none';
            e.target.nextSibling.style.display = 'flex';
          }}
        />
        {/* Fallback placeholder if image fails to load */}
        <div className="absolute inset-0 items-center justify-center text-charcoal-400 hidden">
          <PlaceholderIcon />
        </div>
        
        {/* Selection overlay */}
        {isSelected && (
          <div className="absolute inset-0 bg-sage-600/20 flex items-center justify-center">
            <div className="bg-sage-600 text-white rounded-full p-2">
              <CheckIcon />
            </div>
          </div>
        )}
      </div>
      
      {/* Style info - fixed minimum height to ensure equal card sizes */}
      <div className="p-5 flex-grow flex flex-col">
        <h3 className="text-xl mb-2">{style.name}</h3>
        <p className="text-charcoal-600 text-base leading-relaxed flex-grow">
          {style.description}
        </p>
      </div>
    </button>
  );
}

function BeforeAfterPreview({ style }) {
  const [showAfter, setShowAfter] = useState(true);
  
  return (
    <div className="animate-fade-in bg-cream-50 rounded-3xl p-6 md:p-10">
      <div className="text-center mb-8">
        <h3 className="text-2xl mb-2">
          See the Transformation
        </h3>
        <p className="text-charcoal-600">
          Here's an example of how a photo becomes a {style.name.toLowerCase()} portrait.
        </p>
      </div>
      
      <div className="max-w-2xl mx-auto">
        {/* Toggle buttons */}
        <div className="flex justify-center gap-4 mb-6">
          <button
            type="button"
            onClick={() => setShowAfter(false)}
            className={`px-6 py-3 rounded-xl font-medium transition-all ${
              !showAfter 
                ? 'bg-charcoal-900 text-white' 
                : 'bg-charcoal-100 text-charcoal-600 hover:bg-charcoal-200'
            }`}
          >
            Before
          </button>
          <button
            type="button"
            onClick={() => setShowAfter(true)}
            className={`px-6 py-3 rounded-xl font-medium transition-all ${
              showAfter 
                ? 'bg-sage-600 text-white' 
                : 'bg-charcoal-100 text-charcoal-600 hover:bg-charcoal-200'
            }`}
          >
            After
          </button>
        </div>
        
        {/* Image comparison */}
        <div className="aspect-square bg-white rounded-2xl overflow-hidden shadow-soft relative">
          <img 
            src={showAfter ? style.beforeAfter.after : style.beforeAfter.before}
            alt={showAfter ? `${style.name} portrait example` : 'Original pet photo'}
            className="w-full h-full object-cover transition-opacity duration-300"
            onError={(e) => {
              // Hide broken images and show placeholder
              e.target.style.display = 'none';
              e.target.nextSibling.style.display = 'flex';
            }}
          />
          {/* Fallback placeholder if image fails to load */}
          <div className="absolute inset-0 flex-col items-center justify-center text-charcoal-400 gap-4 hidden">
            <PlaceholderIcon size="lg" />
            <span className="text-lg">
              {showAfter ? `${style.name} Portrait` : 'Original Photo'}
            </span>
          </div>
        </div>
        
        {/* Label */}
        <p className="text-center mt-4 text-charcoal-500">
          {showAfter 
            ? `The finished ${style.name.toLowerCase()} portrait` 
            : 'The original photo provided by the customer'
          }
        </p>
      </div>
      
      {/* Continue button */}
      <div className="text-center mt-8">
        <a href="#upload" className="btn-primary">
          Continue with {style.name}
        </a>
      </div>
    </div>
  );
}

function PlaceholderIcon({ size = 'md' }) {
  const sizeClass = size === 'lg' ? 'w-20 h-20' : 'w-16 h-16';
  
  return (
    <svg 
      className={sizeClass} 
      fill="none" 
      viewBox="0 0 24 24" 
      stroke="currentColor"
      aria-hidden="true"
    >
      <path 
        strokeLinecap="round" 
        strokeLinejoin="round" 
        strokeWidth={1.5} 
        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" 
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg 
      className="w-6 h-6" 
      fill="none" 
      viewBox="0 0 24 24" 
      stroke="currentColor"
      aria-hidden="true"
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
