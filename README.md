# Pawtraits - Custom Pet Portrait Studio

A clean, modern web application for ordering custom illustrated pet portraits. Built for accessibility and ease of use, targeting older, non-technical users.

## Tech Stack Choice

### Frontend: React + Vite + Tailwind CSS
- **React**: Industry standard, excellent ecosystem, easy to maintain and extend
- **Vite**: Fast development server, optimised production builds, modern tooling
- **Tailwind CSS**: Utility-first CSS that produces consistent, maintainable styles without bloat

### Backend: Node.js + Express + SQLite
- **Express**: Minimal, flexible, widely understood - easy for any developer to pick up
- **SQLite**: Zero-configuration database, perfect for launch. Can migrate to PostgreSQL when scaling
- **Multer**: Battle-tested file upload middleware with built-in validation

### Why This Stack?
1. **Pragmatic**: All technologies are mature, well-documented, and have large communities
2. **Extensible**: Easy to add Stripe, email notifications, admin dashboards later
3. **Deployable**: Works on any platform (Vercel, Railway, Render, traditional VPS)
4. **Maintainable**: Any intermediate developer can understand and modify the codebase

## Project Structure

```
pet-portraits/
├── frontend/                    # React application
│   ├── src/
│   │   ├── components/          # Reusable UI components
│   │   ├── config/              # Style and pricing configuration
│   │   ├── hooks/               # Custom React hooks
│   │   ├── App.jsx              # Main application component
│   │   ├── main.jsx             # Entry point
│   │   └── index.css            # Global styles + Tailwind
│   ├── public/
│   │   └── images/              # Placeholder images for styles
│   │       ├── styles/          # Style example images
│   │       └── before-after/    # Comparison images
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
│
├── backend/                     # Express API server
│   ├── src/
│   │   ├── routes/              # API route handlers
│   │   ├── middleware/          # Custom middleware
│   │   ├── models/              # Database models
│   │   ├── config/              # Server configuration
│   │   └── index.js             # Server entry point
│   ├── uploads/                 # Uploaded images (gitignored)
│   ├── data/                    # SQLite database (gitignored)
│   ├── package.json
│   └── .env.example
│
└── README.md
```

## Setup and Run Instructions

### Prerequisites
- Node.js 18+ installed
- npm or yarn package manager

### 1. Clone and Install

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/pet-portraits.git
cd pet-portraits

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Configure Environment

```bash
# In the backend directory, copy the example env file
cd backend
cp .env.example .env

# Edit .env with your settings (defaults work for local development)
```

### 3. Run Development Servers

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
# Server runs on http://localhost:3001
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
# App runs on http://localhost:5173
```

### 4. Build for Production

```bash
# Build frontend
cd frontend
npm run build
# Output in frontend/dist/

# Backend runs as-is in production with:
cd backend
npm start
```

## Deployment Options

### Option A: Vercel (Recommended for Simplicity)
1. Push code to GitHub
2. Import project to Vercel
3. Set root directory to `frontend` for the frontend deployment
4. Deploy backend separately on Railway or Render

### Option B: Railway (Full Stack)
1. Push code to GitHub
2. Create new project on Railway
3. Add both frontend and backend as separate services
4. Railway auto-detects and deploys both

### Option C: Traditional VPS
1. Install Node.js on server
2. Clone repository
3. Run `npm install` in both directories
4. Use PM2 to manage processes
5. Use Nginx as reverse proxy

## Swapping Placeholder Images

All placeholder images are organised in `frontend/public/images/`:

```
images/
├── styles/
│   ├── disney/
│   │   ├── example-1.jpg
│   │   ├── example-2.jpg
│   │   └── example-3.jpg
│   ├── simpsons/
│   ├── anime/
│   ├── pencil/
│   ├── watercolour/
│   └── minimalist/
└── before-after/
    ├── disney-before.jpg
    ├── disney-after.jpg
    └── ... (one pair per style)
```

Replace these files with actual images, keeping the same filenames.

## Future Stripe Integration

See the detailed section at the bottom of this README for complete Stripe integration notes.

---

## Configuration

### Illustration Styles
Edit `frontend/src/config/styles.js` to modify available styles.

### Pricing
Edit `frontend/src/config/pricing.js` to modify products and prices.

---

## Future Stripe Integration

### Overview
The application is architected to add Stripe Checkout seamlessly. Here's the implementation plan:

### 1. Install Stripe SDK
```bash
# Backend
cd backend
npm install stripe

# Frontend (optional, for Stripe.js)
cd frontend
npm install @stripe/stripe-js
```

### 2. Environment Variables
Add to `backend/.env`:
```
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PRICE_ID_DIGITAL=price_...
```

### 3. Backend Changes

**Create Checkout Session Endpoint** (`backend/src/routes/payments.js`):
```javascript
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

router.post('/create-checkout-session', async (req, res) => {
  const { orderId } = req.body;
  
  // Fetch order from database
  const order = await Order.findById(orderId);
  
  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    line_items: [{
      price_data: {
        currency: 'nzd',
        product_data: {
          name: `${order.style} Pet Portrait - ${order.petName}`,
          description: `${order.productType} - ${order.size}`,
        },
        unit_amount: order.price * 100, // Stripe uses cents
      },
      quantity: 1,
    }],
    mode: 'payment',
    success_url: `${process.env.FRONTEND_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.FRONTEND_URL}/order/${orderId}`,
    metadata: {
      orderId: orderId,
    },
  });
  
  res.json({ sessionId: session.id, url: session.url });
});
```

**Webhook Handler** (`backend/src/routes/webhooks.js`):
```javascript
router.post('/stripe', express.raw({type: 'application/json'}), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;
  
  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }
  
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const orderId = session.metadata.orderId;
    
    // Update order status to 'paid'
    await Order.updateStatus(orderId, 'paid');
    
    // Trigger notification to business owner
    // await sendOrderNotification(orderId);
  }
  
  res.json({ received: true });
});
```

### 4. Frontend Changes

After order submission, redirect to Stripe:
```javascript
const handlePayment = async (orderId) => {
  const response = await fetch('/api/payments/create-checkout-session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ orderId }),
  });
  
  const { url } = await response.json();
  window.location.href = url; // Redirect to Stripe Checkout
};
```

### 5. Database Schema Update
The current schema already includes a `status` field supporting:
- `pending_payment` (current default)
- `paid`
- `in_production`
- `completed`
- `shipped`
- `cancelled`

### 6. Testing
1. Use Stripe test mode keys during development
2. Use Stripe CLI for local webhook testing: `stripe listen --forward-to localhost:3001/api/webhooks/stripe`
3. Test cards: `4242 4242 4242 4242` (success), `4000 0000 0000 0002` (decline)

### Resources
- [Stripe Checkout Documentation](https://stripe.com/docs/payments/checkout)
- [Stripe Webhooks Guide](https://stripe.com/docs/webhooks)
- [Stripe Node.js SDK](https://github.com/stripe/stripe-node)

---

## Optional Follow-up Questions

These could further refine the build but are not blockers:

1. Should there be an admin dashboard for viewing/managing orders?
2. Do you want email notifications when orders are placed?
3. Should users be able to upload multiple pet images for comparison?
4. Do you want social proof elements (testimonials, Instagram feed)?
5. Should there be a "rush order" option with different pricing?
6. Do you need multi-currency support for international customers?
7. Would you like a "save and continue later" feature for partially completed orders?

---

## License

Proprietary - All rights reserved.
