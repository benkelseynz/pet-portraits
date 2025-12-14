/**
 * Illustration Styles Configuration
 * 
 * Each style includes:
 * - id: Unique identifier
 * - name: Display name
 * - description: Plain English explanation for non-technical users
 * - examples: Array of example image paths
 * - beforeAfter: Comparison images showing transformation
 * 
 * To add a new style:
 * 1. Add a new object to this array
 * 2. Create corresponding images in /public/images/styles/{styleId}/
 * 3. Create before/after images in /public/images/before-after/
 */

export const illustrationStyles = [
  {
    id: 'disney',
    name: 'Disney',
    description: 'Classic Disney animation style with expressive eyes and vibrant colours. Perfect for pets with big personalities.',
    examples: [
      '/images/styles/disney/example.png',
    ],
    beforeAfter: {
      before: '/images/before-after/disney-before.jpg',
      after: '/images/before-after/disney-after.png',
    },
    popular: true,
  },
  {
    id: 'simpsons',
    name: 'Simpsons',
    description: 'Springfield style with bold outlines and that iconic yellow glow. Great for a fun, comedic look.',
    examples: [
      '/images/styles/simpsons/example.png',
    ],
    beforeAfter: {
      before: '/images/before-after/simpsons-before.jpg',
      after: '/images/before-after/simpsons-after.png',
    },
    popular: true,
  },
  {
    id: 'flintstones',
    name: 'The Flintstones',
    description: 'Yabba dabba doo! Retro Hanna-Barbera style from the Stone Age. Nostalgic and charming.',
    examples: [
      '/images/styles/flintstones/example.png',
    ],
    beforeAfter: {
      before: '/images/before-after/flintstones-before.jpg',
      after: '/images/before-after/flintstones-after.png',
    },
    popular: false,
  },
  {
    id: 'looney-tunes',
    name: 'Looney Tunes',
    description: 'Classic Warner Bros. cartoon style with exaggerated expressions and dynamic poses.',
    examples: [
      '/images/styles/looney-tunes/example.png',
    ],
    beforeAfter: {
      before: '/images/before-after/looney-tunes-before.jpg',
      after: '/images/before-after/looney-tunes-after.png',
    },
    popular: false,
  },
  {
    id: 'family-guy',
    name: 'Family Guy',
    description: 'Modern adult animation style with clean lines and quirky character design.',
    examples: [
      '/images/styles/family-guy/example.png',
    ],
    beforeAfter: {
      before: '/images/before-after/family-guy-before.jpg',
      after: '/images/before-after/family-guy-after.png',
    },
    popular: false,
  },
  {
    id: 'hanna-barbera',
    name: 'Hanna-Barbera',
    description: 'Classic Saturday morning cartoon aesthetic. Think Scooby-Doo, Yogi Bear, and The Jetsons.',
    examples: [
      '/images/styles/hanna-barbera/example.png',
    ],
    beforeAfter: {
      before: '/images/before-after/hanna-barbera-before.jpg',
      after: '/images/before-after/hanna-barbera-after.png',
    },
    popular: false,
  },
];

export default illustrationStyles;
