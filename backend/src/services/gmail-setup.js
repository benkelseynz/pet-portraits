/**
 * Gmail OAuth Setup Script
 * 
 * Run this script to get your refresh token for the Gmail API.
 * 
 * Prerequisites:
 * 1. Go to https://console.cloud.google.com/
 * 2. Create a new project or select an existing one
 * 3. Enable the Gmail API:
 *    - Go to "APIs & Services" > "Enable APIs and Services"
 *    - Search for "Gmail API" and enable it
 * 4. Create OAuth credentials:
 *    - Go to "APIs & Services" > "Credentials"
 *    - Click "Create Credentials" > "OAuth client ID"
 *    - If prompted, configure the OAuth consent screen first:
 *      - Choose "External" user type
 *      - Fill in app name, user support email, developer email
 *      - Add scope: https://www.googleapis.com/auth/gmail.compose
 *      - Add your email as a test user
 *    - For application type, select "Desktop app"
 *    - Download the JSON file
 * 5. Copy the client_id and client_secret from the downloaded JSON
 * 6. Run this script: node src/services/gmail-setup.js
 * 7. Follow the prompts to authorize and get your refresh token
 * 8. Add the credentials to your .env file
 * 
 * Usage:
 *   node src/services/gmail-setup.js <client_id> <client_secret>
 */

import { google } from 'googleapis';
import * as readline from 'readline';

const SCOPES = ['https://www.googleapis.com/auth/gmail.compose'];

async function main() {
  const args = process.argv.slice(2);
  
  if (args.length < 2) {
    console.log(`
╔══════════════════════════════════════════════════════════════════╗
║           Gmail API OAuth Setup for Pawtraits                    ║
╠══════════════════════════════════════════════════════════════════╣
║                                                                  ║
║  This script helps you get a refresh token for Gmail drafts.     ║
║                                                                  ║
║  STEP 1: Create Google Cloud credentials                         ║
║  ─────────────────────────────────────────                       ║
║  1. Go to: https://console.cloud.google.com/                     ║
║  2. Create a new project (or use existing)                       ║
║  3. Go to "APIs & Services" > "Enable APIs"                      ║
║  4. Search for "Gmail API" and enable it                         ║
║  5. Go to "APIs & Services" > "Credentials"                      ║
║  6. Click "Create Credentials" > "OAuth client ID"               ║
║  7. Configure OAuth consent screen if prompted:                  ║
║     - User type: External                                        ║
║     - Add scope: gmail.compose                                   ║
║     - Add your email as test user                                ║
║  8. Select "Desktop app" as application type                     ║
║  9. Note down the Client ID and Client Secret                    ║
║                                                                  ║
║  STEP 2: Run this script                                         ║
║  ────────────────────────                                        ║
║  node src/services/gmail-setup.js <client_id> <client_secret>    ║
║                                                                  ║
╚══════════════════════════════════════════════════════════════════╝
`);
    process.exit(1);
  }
  
  const [clientId, clientSecret] = args;
  
  const oauth2Client = new google.auth.OAuth2(
    clientId,
    clientSecret,
    'urn:ietf:wg:oauth:2.0:oob'
  );
  
  // Generate the authorization URL
  const authUrl = oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: SCOPES,
    prompt: 'consent' // Force to get refresh token
  });
  
  console.log(`
╔══════════════════════════════════════════════════════════════════╗
║           Gmail API OAuth Setup - Step 2                         ║
╠══════════════════════════════════════════════════════════════════╣
║                                                                  ║
║  1. Open this URL in your browser:                               ║
║                                                                  ║
╚══════════════════════════════════════════════════════════════════╝

${authUrl}

╔══════════════════════════════════════════════════════════════════╗
║  2. Sign in with your Gmail account (${process.env.GMAIL_USER || 'pawtraitshello@gmail.com'})
║  3. Grant the requested permissions                              ║
║  4. Copy the authorization code and paste it below               ║
╚══════════════════════════════════════════════════════════════════╝
`);
  
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });
  
  rl.question('Enter the authorization code: ', async (code) => {
    rl.close();
    
    try {
      const { tokens } = await oauth2Client.getToken(code);
      
      console.log(`
╔══════════════════════════════════════════════════════════════════╗
║                     ✓ SUCCESS!                                   ║
╠══════════════════════════════════════════════════════════════════╣
║                                                                  ║
║  Add these lines to your .env file:                              ║
║                                                                  ║
╚══════════════════════════════════════════════════════════════════╝

GOOGLE_CLIENT_ID=${clientId}
GOOGLE_CLIENT_SECRET=${clientSecret}
GOOGLE_REFRESH_TOKEN=${tokens.refresh_token}

╔══════════════════════════════════════════════════════════════════╗
║  Then restart your server. Draft emails will now be created in   ║
║  your Gmail Drafts folder automatically when orders are placed!  ║
╚══════════════════════════════════════════════════════════════════╝
`);
      
    } catch (error) {
      console.error('Error getting tokens:', error.message);
      process.exit(1);
    }
  });
}

main();
