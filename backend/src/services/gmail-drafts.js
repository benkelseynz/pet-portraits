/**
 * Gmail Draft Service
 * 
 * Creates draft emails in Gmail using the Gmail API.
 * 
 * Setup Instructions:
 * 1. Go to https://console.cloud.google.com/
 * 2. Create a new project (or use existing)
 * 3. Enable the Gmail API:
 *    - Go to APIs & Services > Enable APIs and Services
 *    - Search for "Gmail API" and enable it
 * 4. Create OAuth 2.0 credentials:
 *    - Go to APIs & Services > Credentials
 *    - Click "Create Credentials" > "OAuth client ID"
 *    - Select "Desktop app" as application type
 *    - Download the JSON file
 * 5. Run the setup script to get a refresh token:
 *    - node src/services/gmail-setup.js
 * 6. Add the credentials to your .env file:
 *    - GOOGLE_CLIENT_ID=your_client_id
 *    - GOOGLE_CLIENT_SECRET=your_client_secret
 *    - GOOGLE_REFRESH_TOKEN=your_refresh_token
 */

import { google } from 'googleapis';

const BUSINESS_EMAIL = 'pawtraitshello@gmail.com';

let oauth2Client = null;
let gmailService = null;

/**
 * Initialize the Gmail API client
 */
export function initGmailService() {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const refreshToken = process.env.GOOGLE_REFRESH_TOKEN;
  
  if (!clientId || !clientSecret || !refreshToken) {
    console.log('⚠ Gmail API credentials not configured - drafts will be saved locally only');
    console.log('  To enable Gmail drafts, add GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, and GOOGLE_REFRESH_TOKEN to .env');
    return false;
  }
  
  try {
    oauth2Client = new google.auth.OAuth2(
      clientId,
      clientSecret,
      'urn:ietf:wg:oauth:2.0:oob' // For desktop apps
    );
    
    oauth2Client.setCredentials({
      refresh_token: refreshToken
    });
    
    gmailService = google.gmail({ version: 'v1', auth: oauth2Client });
    
    console.log('✓ Gmail API service initialised');
    return true;
  } catch (error) {
    console.error('✗ Failed to initialise Gmail API:', error.message);
    return false;
  }
}

/**
 * Check if Gmail API is available
 */
export function isGmailApiAvailable() {
  return gmailService !== null;
}

/**
 * Create a draft email in Gmail
 * 
 * @param {string} to - Recipient email
 * @param {string} subject - Email subject
 * @param {string} htmlBody - HTML content of the email
 * @returns {Promise<{success: boolean, draftId?: string, error?: string}>}
 */
export async function createGmailDraft(to, subject, htmlBody) {
  if (!gmailService) {
    return { success: false, error: 'Gmail API not configured' };
  }
  
  try {
    // Create the email message in RFC 2822 format
    const message = [
      `From: "Pawtraits" <${BUSINESS_EMAIL}>`,
      `To: ${to}`,
      `Subject: ${subject}`,
      'MIME-Version: 1.0',
      'Content-Type: text/html; charset=utf-8',
      '',
      htmlBody
    ].join('\r\n');
    
    // Encode the message in base64url format
    const encodedMessage = Buffer.from(message)
      .toString('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
    
    // Create the draft
    const response = await gmailService.users.drafts.create({
      userId: 'me',
      requestBody: {
        message: {
          raw: encodedMessage
        }
      }
    });
    
    console.log(`✓ Gmail draft created: ${response.data.id}`);
    return { 
      success: true, 
      draftId: response.data.id,
      message: response.data.message
    };
    
  } catch (error) {
    console.error('✗ Failed to create Gmail draft:', error.message);
    return { 
      success: false, 
      error: error.message 
    };
  }
}

/**
 * Create multiple draft emails for an order
 * 
 * @param {Object} order - Order details
 * @returns {Promise<{success: boolean, drafts: Array}>}
 */
export async function createOrderDrafts(order) {
  if (!gmailService) {
    console.log('Gmail API not configured - skipping draft creation');
    return { success: false, drafts: [], error: 'Gmail API not configured' };
  }
  
  const results = [];
  
  // Draft 1: Payment Instructions
  const paymentInstructions = generatePaymentInstructionsEmail(order);
  const draft1 = await createGmailDraft(
    order.customerEmail,
    paymentInstructions.subject,
    paymentInstructions.html
  );
  results.push({ name: 'Payment Instructions', ...draft1 });
  
  // Draft 2: Payment Confirmation
  const paymentConfirmation = generatePaymentConfirmationEmail(order);
  const draft2 = await createGmailDraft(
    order.customerEmail,
    paymentConfirmation.subject,
    paymentConfirmation.html
  );
  results.push({ name: 'Payment Confirmation', ...draft2 });
  
  // Draft 3: Order Completion
  const orderCompletion = generateOrderCompletionEmail(order);
  const draft3 = await createGmailDraft(
    order.customerEmail,
    orderCompletion.subject,
    orderCompletion.html
  );
  results.push({ name: 'Order Completion', ...draft3 });
  
  const allSucceeded = results.every(r => r.success);
  
  if (allSucceeded) {
    console.log(`✓ All 3 draft emails created for order ${order.id.slice(0, 8)}`);
  } else {
    console.log(`⚠ Some drafts failed for order ${order.id.slice(0, 8)}`);
  }
  
  return { success: allSucceeded, drafts: results };
}

/**
 * Generate Payment Instructions Email HTML
 */
function generatePaymentInstructionsEmail(order) {
  const subject = `Payment Link for ${order.petName}'s Portrait - Order #${order.id.slice(0, 8).toUpperCase()}`;
  
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${subject}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f9f9f9;">
  <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
    
    <div style="text-align: center; padding: 30px 0;">
      <h1 style="color: #5F6E4D; margin: 0;">Pawtraits</h1>
      <p style="color: #6D6D6D; margin: 10px 0 0;">Custom Pet Portraits</p>
    </div>
    
    <div style="background: white; border-radius: 16px; padding: 32px; box-shadow: 0 2px 8px rgba(0,0,0,0.05);">
      
      <h2 style="color: #3D3D3D; margin-top: 0;">Hi ${order.customerName.split(' ')[0]},</h2>
      
      <p style="color: #4F4F4F; font-size: 16px; line-height: 1.6;">
        Great news! We've reviewed your photo of ${order.petName} and it's perfect for the ${order.styleName.toLowerCase()} style. 
        We're ready to start creating your custom portrait!
      </p>
      
      <div style="background: #F6F7F4; padding: 24px; border-radius: 12px; margin: 24px 0;">
        <h3 style="margin-top: 0; color: #3D3D3D; font-size: 14px; text-transform: uppercase; letter-spacing: 1px;">Invoice Summary</h3>
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="padding: 8px 0; color: #6D6D6D;">Order Reference</td>
            <td style="padding: 8px 0; text-align: right; font-weight: bold;">#${order.id.slice(0, 8).toUpperCase()}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #6D6D6D;">Pet</td>
            <td style="padding: 8px 0; text-align: right;">${order.petName}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #6D6D6D;">Style</td>
            <td style="padding: 8px 0; text-align: right;">${order.styleName}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #6D6D6D;">Product</td>
            <td style="padding: 8px 0; text-align: right;">${order.productType}</td>
          </tr>
          ${order.productSize ? `
          <tr>
            <td style="padding: 8px 0; color: #6D6D6D;">Size</td>
            <td style="padding: 8px 0; text-align: right;">${order.productSize}</td>
          </tr>
          ` : ''}
          <tr style="border-top: 2px solid #E7E7E7;">
            <td style="padding: 16px 0 8px; font-weight: bold; font-size: 18px;">Total</td>
            <td style="padding: 16px 0 8px; text-align: right; font-weight: bold; font-size: 18px; color: #5F6E4D;">$${(order.priceCents / 100).toFixed(0)} NZD</td>
          </tr>
        </table>
      </div>
      
      <div style="text-align: center; margin: 32px 0;">
        <a href="[STRIPE_PAYMENT_LINK_HERE]" 
           style="display: inline-block; background: #5F6E4D; color: white; padding: 16px 48px; border-radius: 8px; text-decoration: none; font-weight: bold; font-size: 16px;">
          Pay Now – $${(order.priceCents / 100).toFixed(0)} NZD
        </a>
        <p style="color: #888; font-size: 12px; margin-top: 12px;">
          Secure payment powered by Stripe
        </p>
      </div>
      
      <p style="color: #4F4F4F; font-size: 16px; line-height: 1.6;">
        Once payment is received and confirmed, we'll begin creating your custom portrait right away. 
        ${order.requiresShipping 
          ? 'You can expect delivery within 5–15 business days, depending on your location.'
          : 'Your digital file will be ready within 1–3 business days.'}
      </p>
      
      <div style="background: #FFFEF7; padding: 16px; border-radius: 8px; margin-top: 24px;">
        <p style="margin: 0; color: #4F4F4F; font-size: 14px;">
          <strong>Questions?</strong> Simply reply to this email and we'll be happy to help.
        </p>
      </div>
      
    </div>
    
    <div style="text-align: center; padding: 24px; color: #888; font-size: 12px;">
      <p>© ${new Date().getFullYear()} Pawtraits. Custom pet portraits made in New Zealand.</p>
      <p><a href="https://instagram.com/pawtraits_nz" style="color: #5F6E4D;">@pawtraits_nz</a></p>
    </div>
    
  </div>
</body>
</html>
  `.trim();
  
  return { subject, html };
}

/**
 * Generate Payment Confirmation Email HTML
 */
function generatePaymentConfirmationEmail(order) {
  const subject = `Payment Received - ${order.petName}'s Portrait is Being Created! 🎨`;
  
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${subject}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f9f9f9;">
  <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
    
    <div style="text-align: center; padding: 30px 0;">
      <h1 style="color: #5F6E4D; margin: 0;">Pawtraits</h1>
      <p style="color: #6D6D6D; margin: 10px 0 0;">Custom Pet Portraits</p>
    </div>
    
    <div style="background: white; border-radius: 16px; padding: 32px; box-shadow: 0 2px 8px rgba(0,0,0,0.05);">
      
      <div style="text-align: center; margin-bottom: 24px;">
        <div style="display: inline-block; background: #E8F5E9; border-radius: 50%; padding: 16px; width: 32px; height: 32px;">
          <span style="font-size: 32px; line-height: 1;">✓</span>
        </div>
      </div>
      
      <h2 style="color: #3D3D3D; margin-top: 0; text-align: center;">Payment Confirmed!</h2>
      
      <p style="color: #4F4F4F; font-size: 16px; line-height: 1.6; text-align: center;">
        Thank you, ${order.customerName.split(' ')[0]}! Your payment has been received and we've started working on ${order.petName}'s ${order.styleName.toLowerCase()} portrait.
      </p>
      
      <div style="background: #F6F7F4; padding: 24px; border-radius: 12px; margin: 24px 0;">
        <h3 style="margin-top: 0; color: #3D3D3D;">Order Details</h3>
        <p style="margin: 8px 0;"><strong>Order Reference:</strong> #${order.id.slice(0, 8).toUpperCase()}</p>
        <p style="margin: 8px 0;"><strong>Pet:</strong> ${order.petName}</p>
        <p style="margin: 8px 0;"><strong>Style:</strong> ${order.styleName}</p>
        <p style="margin: 8px 0;"><strong>Product:</strong> ${order.productType}${order.productSize ? ` - ${order.productSize}` : ''}</p>
        <p style="margin: 8px 0;"><strong>Amount Paid:</strong> $${(order.priceCents / 100).toFixed(0)} NZD</p>
      </div>
      
      <h3 style="color: #3D3D3D;">What's Next?</h3>
      
      <p style="color: #4F4F4F; font-size: 16px; line-height: 1.6;">
        ${order.requiresShipping 
          ? `Your portrait is now being created. Once complete, we'll carefully package it and ship it to you. Expect delivery within <strong>5–15 business days</strong>. We'll send you tracking information as soon as your order ships.`
          : `Your digital portrait is now being created. You'll receive your high-resolution file via email within <strong>1–3 business days</strong>.`}
      </p>
      
      <p style="color: #4F4F4F; font-size: 16px; line-height: 1.6;">
        We can't wait for you to see the finished portrait — it's going to be special! 🐾
      </p>
      
      <div style="background: #FFFEF7; padding: 16px; border-radius: 8px; margin-top: 24px;">
        <p style="margin: 0; color: #4F4F4F; font-size: 14px;">
          <strong>Questions?</strong> Reply to this email anytime — we're here to help.
        </p>
      </div>
      
    </div>
    
    <div style="text-align: center; padding: 24px; color: #888; font-size: 12px;">
      <p>© ${new Date().getFullYear()} Pawtraits. Custom pet portraits made in New Zealand.</p>
      <p><a href="https://instagram.com/pawtraits_nz" style="color: #5F6E4D;">@pawtraits_nz</a></p>
    </div>
    
  </div>
</body>
</html>
  `.trim();
  
  return { subject, html };
}

/**
 * Generate Order Completion Email HTML
 */
function generateOrderCompletionEmail(order) {
  const isDigital = !order.requiresShipping;
  
  const subject = isDigital
    ? `Your Portrait of ${order.petName} is Ready! 🎉`
    : `${order.petName}'s Portrait Has Been Shipped! 📦`;
  
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${subject}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f9f9f9;">
  <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
    
    <div style="text-align: center; padding: 30px 0;">
      <h1 style="color: #5F6E4D; margin: 0;">Pawtraits</h1>
      <p style="color: #6D6D6D; margin: 10px 0 0;">Custom Pet Portraits</p>
    </div>
    
    <div style="background: white; border-radius: 16px; padding: 32px; box-shadow: 0 2px 8px rgba(0,0,0,0.05);">
      
      <div style="text-align: center; margin-bottom: 24px;">
        <span style="font-size: 48px;">${isDigital ? '🎨' : '📦'}</span>
      </div>
      
      <h2 style="color: #3D3D3D; margin-top: 0; text-align: center;">
        ${isDigital ? 'Your Portrait is Complete!' : 'Your Order Has Shipped!'}
      </h2>
      
      ${isDigital ? `
      <p style="color: #4F4F4F; font-size: 16px; line-height: 1.6; text-align: center;">
        Great news, ${order.customerName.split(' ')[0]}! ${order.petName}'s ${order.styleName.toLowerCase()} portrait is finished and has been sent to your email address.
      </p>
      
      <div style="background: #E8F5E9; padding: 20px; border-radius: 12px; margin: 24px 0; text-align: center;">
        <p style="margin: 0; color: #2E7D32; font-weight: bold;">
          ✓ Your high-resolution portrait has been emailed to:<br>
          ${order.customerEmail}
        </p>
      </div>
      
      <p style="color: #4F4F4F; font-size: 16px; line-height: 1.6;">
        Please check your inbox (and spam folder, just in case). The file is in high resolution and ready for printing or sharing online.
      </p>
      ` : `
      <p style="color: #4F4F4F; font-size: 16px; line-height: 1.6; text-align: center;">
        Exciting news, ${order.customerName.split(' ')[0]}! ${order.petName}'s ${order.styleName.toLowerCase()} portrait is on its way to you!
      </p>
      
      <div style="background: #F6F7F4; padding: 24px; border-radius: 12px; margin: 24px 0;">
        <h3 style="margin-top: 0; color: #3D3D3D;">Shipping Details</h3>
        <p style="margin: 8px 0;"><strong>Tracking Number:</strong></p>
        <p style="margin: 8px 0; font-size: 18px; font-family: monospace; background: #E7E7E7; padding: 8px 12px; border-radius: 4px; display: inline-block;">
          [TRACKING_NUMBER_HERE]
        </p>
        <p style="margin: 16px 0 8px;"><strong>Shipping To:</strong></p>
        <p style="margin: 0; color: #6D6D6D;">
          ${order.customerName}<br>
          ${order.shippingAddress || ''}<br>
          ${order.shippingSuburb || ''}<br>
          ${order.shippingCity || ''} ${order.shippingPostcode || ''}
        </p>
      </div>
      
      <p style="color: #4F4F4F; font-size: 16px; line-height: 1.6;">
        You can track your package using the tracking number above. It should arrive within a few business days, carefully packaged to ensure it arrives in perfect condition.
      </p>
      `}
      
      <div style="background: #FFFEF7; padding: 20px; border-radius: 12px; margin: 24px 0; text-align: center;">
        <p style="margin: 0 0 12px; color: #4F4F4F; font-size: 16px;">
          <strong>Love your portrait?</strong>
        </p>
        <p style="margin: 0; color: #6D6D6D; font-size: 14px;">
          We'd be thrilled if you shared it on Instagram and tagged us <a href="https://instagram.com/pawtraits_nz" style="color: #5F6E4D;">@pawtraits_nz</a>! 
          Your support means the world to us. 💚
        </p>
      </div>
      
      <p style="color: #4F4F4F; font-size: 16px; line-height: 1.6; text-align: center;">
        Thank you for choosing Pawtraits. We hope ${order.petName}'s portrait brings you joy for years to come!
      </p>
      
    </div>
    
    <div style="text-align: center; padding: 24px; color: #888; font-size: 12px;">
      <p>© ${new Date().getFullYear()} Pawtraits. Custom pet portraits made in New Zealand.</p>
      <p><a href="https://instagram.com/pawtraits_nz" style="color: #5F6E4D;">@pawtraits_nz</a></p>
    </div>
    
  </div>
</body>
</html>
  `.trim();
  
  return { subject, html };
}

export default {
  initGmailService,
  isGmailApiAvailable,
  createGmailDraft,
  createOrderDrafts,
};
