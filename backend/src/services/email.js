/**
 * Email Service
 * 
 * Handles sending order notification emails using Nodemailer.
 * 
 * Auto-sent emails:
 * 1. Business notification (to pawtraitshello@gmail.com)
 * 2. Customer confirmation (to customer)
 * 
 * Draft emails are created separately using the Gmail API.
 * See gmail-drafts.js for draft email functionality.
 * 
 * Configuration:
 * - Uses Gmail SMTP with App Password
 * - Set GMAIL_APP_PASSWORD in .env file
 * 
 * To set up Gmail App Password:
 * 1. Enable 2FA on your Google account
 * 2. Go to Security > App passwords
 * 3. Create new app password for "Mail"
 * 4. Copy the 16-character password to .env
 */

import nodemailer from 'nodemailer';

const BUSINESS_EMAIL = 'pawtraitshello@gmail.com';

// Create reusable transporter
let transporter = null;

/**
 * Initialise the email transporter
 */
export function initEmailService() {
  const appPassword = process.env.GMAIL_APP_PASSWORD;
  
  if (!appPassword) {
    console.log('⚠ GMAIL_APP_PASSWORD not set - emails will be logged but not sent');
    return false;
  }
  
  transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: BUSINESS_EMAIL,
      pass: appPassword,
    },
  });
  
  console.log('✓ Email service initialised');
  return true;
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
  
  const text = `
NEW ORDER RECEIVED

Order #${order.id.slice(0, 8).toUpperCase()}

Pet Name: ${order.petName}
Style: ${order.styleName}
Product: ${order.productType}${order.productSize ? ` - ${order.productSize}` : ''}
Price: $${(order.priceCents / 100).toFixed(0)} NZD

CUSTOMER DETAILS:
Name: ${order.customerName}
Email: ${order.customerEmail}
Phone: ${order.customerPhone}

${shippingSection}

Pet image: ${order.imagePath}

Check your Gmail Drafts folder for the payment link and follow-up emails!
  `;
  
  return sendEmail(BUSINESS_EMAIL, subject, text, html);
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
  
  const text = `
Thank you for your order, ${order.customerName.split(' ')[0]}!

We've received your order request for ${order.petName}'s ${order.styleName.toLowerCase()} portrait.

ORDER SUMMARY
-------------
Order Reference: #${order.id.slice(0, 8).toUpperCase()}
Pet: ${order.petName}
Style: ${order.styleName}
Product: ${order.productType}${order.productSize ? ` - ${order.productSize}` : ''}
Total: $${(order.priceCents / 100).toFixed(0)} NZD

WHAT HAPPENS NEXT?
------------------
1. Photo Review - We'll check your photo is suitable (1-2 business days)
2. Payment - You'll receive an email with a secure Stripe payment link
3. Creation - Your portrait will be created within ${fulfilmentTime} business days
4. Delivery - ${order.requiresShipping ? 'Shipped to your address with tracking' : 'Emailed directly to you'}

Questions? Contact us at pawtraitshello@gmail.com

---
Pawtraits - Custom pet portraits made in New Zealand
@pawtraits_nz
  `;
  
  return sendEmail(order.customerEmail, subject, text, html);
}

/**
 * Core email sending function
 */
async function sendEmail(to, subject, text, html) {
  // If transporter not configured, log the email instead
  if (!transporter) {
    console.log('\n--- EMAIL (not sent - GMAIL_APP_PASSWORD not configured) ---');
    console.log(`To: ${to}`);
    console.log(`Subject: ${subject}`);
    console.log(`Text preview: ${text.slice(0, 200)}...`);
    console.log('--- END EMAIL ---\n');
    return { success: true, simulated: true };
  }
  
  try {
    const info = await transporter.sendMail({
      from: `"Pawtraits" <${BUSINESS_EMAIL}>`,
      to,
      subject,
      text,
      html,
    });
    
    console.log(`✓ Email sent to ${to}: ${info.messageId}`);
    return { success: true, messageId: info.messageId };
    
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
