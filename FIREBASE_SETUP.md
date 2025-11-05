# 🚀 Firebase Push Notifications Setup Guide

## Step 1: Enable Firebase Cloud Messaging

1. **Go to Firebase Console**
   - Visit: https://console.firebase.google.com/
   - Select your project: **pubcam-a9f71**

2. **Enable Cloud Messaging API**
   - Go to **Project Settings** (gear icon)
   - Click **"Cloud Messaging"** tab
   - Under **"Web Push certificates"**, click **"Generate key pair"**
   - Copy the generated **VAPID key**

3. **Update Environment Variables**
   - Replace the VAPID key in `.env.local`:
   ```bash
   NEXT_PUBLIC_FIREBASE_VAPID_KEY=YOUR_ACTUAL_VAPID_KEY_HERE
   ```

## Step 2: Enable Required APIs (Google Cloud Console)

1. **Go to Google Cloud Console**
   - Visit: https://console.cloud.google.com/
   - Select project: **pubcam-a9f71**

2. **Enable APIs**
   - Go to **APIs & Services** > **Library**
   - Search and enable:
     - ✅ **Firebase Cloud Messaging API**
     - ✅ **Firebase Installations API** 
     - ✅ **Cloud Firestore API** (should already be enabled)

## Step 3: Verify Domain Authorization

1. **In Firebase Console**
   - Go to **Authentication** > **Settings** > **Authorized domains**
   - Make sure these domains are added:
     - `localhost` (for development)
     - Your production domain (when you deploy)

## Step 4: Test Push Notifications

1. **Start your development server**
   ```bash
   npm run dev
   ```

2. **Test the notification flow**
   - Visit http://localhost:3001
   - Look for the notification permission prompt
   - Click "Enable Notifications"
   - Use the test panel in bottom-right to test notifications

## Step 5: Server-Side Notifications (Production)

For sending notifications from your server, you'll need:

1. **Firebase Admin SDK** (for production)
   - Download service account key from Firebase Console
   - Install: `npm install firebase-admin`

2. **Send test notification from Firebase Console**
   - Go to **Cloud Messaging** in Firebase Console
   - Click **"Send your first message"**
   - Test with your FCM token

## 🔧 Current Status

✅ Firebase project configured  
✅ Web app registered  
✅ Service worker setup  
✅ FCM client code ready  
⏳ **NEED**: VAPID key from Firebase Console  
⏳ **NEED**: FCM API enabled in Google Cloud Console  

## 🐛 Troubleshooting

**"Firebase: Error (auth/api-key-not-valid)"**
- Check your API key in `.env.local`

**"FCM registration token retrieval failed"**
- Make sure FCM API is enabled
- Check VAPID key is correct
- Verify domain is authorized

**"Service worker registration failed"**
- Check browser dev tools Console tab
- Make sure `/firebase-messaging-sw.js` is accessible

**Notifications not showing**
- Check browser notification permissions
- Look for errors in browser dev tools
- Test with different browsers
