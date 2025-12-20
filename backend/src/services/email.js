/**
 * Email Service
 * 
 * Handles sending order notification emails using Gmail API.
 * 
 * Auto-sent emails:
 * 1. Business notification (to pawtraitshello@gmail.com)
 * 2. Customer confirmation (to customer)
 * 
 * Draft emails are created separately using the Gmail API.
 * See gmail-drafts.js for draft email functionality.
 * 
 * Configuration:
 * - Uses Gmail API with OAuth2
 * - Set GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REFRESH_TOKEN in environment
 */

import { google } from 'googleapis';

const BUSINESS_EMAIL = 'pawtraitshello@gmail.com';

// Gmail API service
let gmailService = null;

/**
 * Initialise the email service using Gmail API
 */
export function initEmailService() {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const refreshToken = process.env.GOOGLE_REFRESH_TOKEN;
  
  if (!clientId || !clientSecret || !refreshToken) {
    console.log('⚠ Gmail API credentials not set - emails will be logged but not sent');
    return false;
  }
  
  try {
    const oauth2Client = new google.auth.OAuth2(clientId, clientSecret);
    oauth2Client.setCredentials({ refresh_token: refreshToken });
    gmailService = google.gmail({ version: 'v1', auth: oauth2Client });
    console.log('✓ Email service initialised (Gmail API)');
    return true;
  } catch (error) {
    console.error('✗ Failed to initialise email service:', error.message);
    return false;
  }
}

/**
 * Send order notification to business owner
 */
export async function sendBusinessNotification(order) {
  const subject = `🐾 New Order: ${order.petName} - ${order.styleName}`;
  
  const shippingSection = order.requiresShipping ? `
SHIPPING ADDRESS:
${order.customerName}
${order.shippingAddress}
${order.shippingSuburb}
${order.shippingCity} ${order.shippingPostcode}
` : 'Digital delivery only - no shipping required';
  
  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #5F6E4D;">New Portrait Order Received! 🐾</h1>
      
      <div style="background: #F6F7F4; padding: 20px; border-radius: 12px; margin: 20px 0;">
        <h2 style="margin-top: 0; color: #3D3D3D;">Order #${order.id.slice(0, 8).toUpperCase()}</h2>
        
        <p><strong>Pet Name:</strong> ${order.petName}</p>
        <p><strong>Style:</strong> ${order.styleName}</p>
        <p><strong>Product:</strong> ${order.productType}${order.productSize ? ` - ${order.productSize}` : ''}</p>
        <p><strong>Price:</strong> $${(order.priceCents / 100).toFixed(0)} NZD</p>
      </div>
      
      <div style="background: #FFFEF7; padding: 20px; border-radius: 12px; margin: 20px 0;">
        <h3 style="margin-top: 0; color: #3D3D3D;">Customer Details</h3>
        <p><strong>Name:</strong> ${order.customerName}</p>
        <p><strong>Email:</strong> <a href="mailto:${order.customerEmail}">${order.customerEmail}</a></p>
        <p><strong>Phone:</strong> ${order.customerPhone}</p>
      </div>
      
      <div style="background: #FCE8E1; padding: 20px; border-radius: 12px; margin: 20px 0;">
        <h3 style="margin-top: 0; color: #3D3D3D;">Delivery</h3>
        <p>${order.requiresShipping ? `
          <strong>Shipping to:</strong><br>
          ${order.customerName}<br>
          ${order.shippingAddress}<br>
          ${order.shippingSuburb}<br>
          ${order.shippingCity} ${order.shippingPostcode}
        ` : 'Digital delivery only - no shipping required'}</p>
      </div>
      
      <p style="color: #6D6D6D;">
        <strong>Pet image location:</strong><br>
        <code style="background: #E7E7E7; padding: 4px 8px; border-radius: 4px;">${order.imagePath}</code>
      </p>
      
      <hr style="border: none; border-top: 1px solid #E7E7E7; margin: 30px 0;">
      
      <p style="color: #888; font-size: 14px;">
        This order was submitted on ${new Date(order.createdAt).toLocaleString('en-NZ', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })}
      </p>
      
      <p style="color: #5F6E4D; font-weight: bold;">
        📧 Check your Gmail Drafts folder for the payment link and follow-up emails!
      </p>
    </div>
  `;
  
  return sendEmail(BUSINESS_EMAIL, subject, html);
}

/**
 * Send order confirmation to customer (AUTO-SENT)
 */
export async function sendCustomerConfirmation(order) {
  const subject = `Your Pawtraits Order Confirmation - ${order.petName}'s Portrait`;
  
  // Determine fulfilment time based on product type
  const fulfilmentTime = order.requiresShipping ? '5–15' : '1–3';
  
  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="text-align: center; padding: 30px 0;">
        <h1 style="color: #5F6E4D; margin: 0;">Pawtraits</h1>
        <p style="color: #6D6D6D; margin: 10px 0 0;">Custom Pet Portraits</p>
      </div>
      
      <h2 style="color: #3D3D3D;">Thank you for your order, ${order.customerName.split(' ')[0]}! 🐾</h2>
      
      <p style="color: #4F4F4F; font-size: 16px; line-height: 1.6;">
        We've received your order request for ${order.petName}'s ${order.styleName.toLowerCase()} portrait. 
        We're excited to create something special for you!
      </p>
      
      <div style="background: #F6F7F4; padding: 24px; border-radius: 12px; margin: 24px 0;">
        <h3 style="margin-top: 0; color: #3D3D3D;">Order Summary</h3>
        <p style="margin: 8px 0;"><strong>Order Reference:</strong> #${order.id.slice(0, 8).toUpperCase()}</p>
        <p style="margin: 8px 0;"><strong>Pet:</strong> ${order.petName}</p>
        <p style="margin: 8px 0;"><strong>Style:</strong> ${order.styleName}</p>
        <p style="margin: 8px 0;"><strong>Product:</strong> ${order.productType}${order.productSize ? ` - ${order.productSize}` : ''}</p>
        <p style="margin: 8px 0; font-size: 18px;"><strong>Total:</strong> $${(order.priceCents / 100).toFixed(0)} NZD</p>
      </div>
      
      <h3 style="color: #3D3D3D;">What happens next?</h3>
      
      <div style="padding-left: 20px; border-left: 3px solid #7A8C62;">
        <p style="margin: 16px 0;"><strong>1. Photo Review</strong><br>
        <span style="color: #6D6D6D;">We'll check your photo is suitable for your chosen style (1–2 business days).</span></p>
        
        <p style="margin: 16px 0;"><strong>2. Payment</strong><br>
        <span style="color: #6D6D6D;">You'll receive a separate email with a secure Stripe payment link.</span></p>
        
        <p style="margin: 16px 0;"><strong>3. Creation</strong><br>
        <span style="color: #6D6D6D;">Your portrait will be created within ${fulfilmentTime} business days after payment.</span></p>
        
        <p style="margin: 16px 0;"><strong>4. Delivery</strong><br>
        <span style="color: #6D6D6D;">${order.requiresShipping 
          ? 'Your print will be shipped to your address with tracking.' 
          : 'Your digital file will be emailed directly to you.'}</span></p>
      </div>
      
      <div style="background: #FFFEF7; padding: 20px; border-radius: 12px; margin: 24px 0; text-align: center;">
        <p style="margin: 0; color: #4F4F4F;">
          Questions? Reply to this email or contact us at<br>
          <a href="mailto:pawtraitshello@gmail.com" style="color: #5F6E4D;">pawtraitshello@gmail.com</a>
        </p>
      </div>
      
      <hr style="border: none; border-top: 1px solid #E7E7E7; margin: 30px 0;">
      
      <p style="color: #888; font-size: 12px; text-align: center;">
        © ${new Date().getFullYear()} Pawtraits. Custom pet portraits made in New Zealand.<br>
        <a href="https://instagram.com/pawtraits_nz" style="color: #5F6E4D;">@pawtraits_nz</a>
      </p>
    </div>
  `;
  
  return sendEmail(order.customerEmail, subject, html);
}

/**
 * Core email sending function using Gmail API
 */
async function sendEmail(to, subject, html) {
  if (!gmailService) {
    console.log('\n--- EMAIL (not sent - Gmail API not configured) ---');
    console.log(`To: ${to}`);
    console.log(`Subject: ${subject}`);
    console.log('--- END EMAIL ---\n');
    return { success: true, simulated: true };
  }
  
  try {
    const message = [
      `From: "Pawtraits" <${BUSINESS_EMAIL}>`,
      `To: ${to}`,
      `Subject: ${subject}`,
      'MIME-Version: 1.0',
      'Content-Type: text/html; charset=utf-8',
      '',
      html
    ].join('\r\n');
    
    const encodedMessage = Buffer.from(message)
      .toString('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
    
    const response = await gmailService.users.messages.send({
      userId: 'me',
      requestBody: {
        raw: encodedMessage
      }
    });
    
    console.log(`✓ Email sent to ${to}: ${response.data.id}`);
    return { success: true, messageId: response.data.id };
    
  } catch (error) {
    console.error(`✗ Failed to send email to ${to}:`, error.message);
    return { success: false, error: error.message };
  }
}

export default {
  initEmailService,
  sendBusinessNotification,
  sendCustomerConfirmation,
};