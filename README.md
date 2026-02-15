# RSW Survey App

Field survey app for Roof Window Specialists with HubSpot integration.

## Features

- 📋 View today's surveys (from HubSpot deals)
- 👥 Browse all contacts by area
- 📱 One-tap Call, WhatsApp, Directions
- 🔢 VELUX pricing calculator with all window sizes
- 📸 Photo & video capture on-site
- ☁️ Submits deal + line items + files to HubSpot
- 📍 Nearby contacts shown for each survey location

## Quick Deploy to Vercel (Recommended)

### Step 1: Push to GitHub

1. Create a new repository on GitHub (private is fine)
2. Push this folder to the repo:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/rsw-survey-app.git
   git push -u origin main
   ```

### Step 2: Deploy on Vercel

1. Go to [vercel.com](https://vercel.com) and sign in with GitHub
2. Click "New Project"
3. Import your `rsw-survey-app` repository
4. **Add Environment Variable:**
   - Name: `HUBSPOT_ACCESS_TOKEN`
   - Value: `[YOUR HUBSPOT TOKEN - the pat-eu1-... one you created]`
5. Click "Deploy"

### Step 3: Test It

1. Open the Vercel URL on your phone
2. You should see "Connecting to HubSpot..."
3. Then your contacts and deals will load

### Step 4: Add to Home Screen (PWA)

On Mark's phone:
1. Open the app URL in Safari (iPhone) or Chrome (Android)
2. Tap Share → "Add to Home Screen"
3. It now looks like a native app

## Local Development

```bash
npm install
cp .env.example .env.local
# Add your HubSpot token to .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## HubSpot Setup

The app needs these custom properties on Deals:
- `survey_date` (date)
- `survey_time` (text)
- `address` (text)
- `town` (text)
- `postcode` (text)

And these on Contacts:
- `address` (text) 
- `city` (text) - used as "town"
- `zip` (text) - used as "postcode"

## Support

Built by Scale 8 Digital - [scale8.co](https://scale8.co)
