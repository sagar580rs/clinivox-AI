# 🔥 Complete Firestore Setup Guide - Step by Step

## ✅ STEP 1: Create Firebase Project (5 minutes)

### 1.1 Go to Firebase Console
1. Open: https://console.firebase.google.com
2. Click **"Create a project"** (or **"Add project"**)
3. Project name: Enter any name (e.g., "MedicalAI", "OmniCare")
4. Click **Continue**

### 1.2 Configure Firestore Settings
1. Choose **Analytics** - Select **Disable** for now (can enable later)
2. Click **Create Project**
3. Wait 1-2 minutes for setup...

### 1.3 Create Firestore Database
1. In left menu, click **Build** → **Firestore Database**
2. Click **Create Database**
3. Choose **Start in test mode** (for development)
4. Select location: **United States** (or your region)
5. Click **Create**

### 1.4 Create Firestore Collections
1. Once database is created, click **Start Collection**
2. Collection name: **users**
3. Click **Next**
4. Click **Save** (skip document for now)

✅ **Firestore is now ready!**

---

## ✅ STEP 2: Get Firebase Credentials

### 2.1 Get Web Config
1. In Firebase Console, click **Project Settings** (⚙️ icon)
2. Go to **General** tab
3. Scroll down to **Your apps** section
4. Click on your **Web app** (if none, click **Web** to create)
5. Copy the config object that looks like:
```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID",
  measurementId: "YOUR_MEASUREMENT_ID"
};
```

### 2.2 Update .env.local File
Open `.env.local` and update with your credentials:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=YOUR_API_KEY
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=YOUR_PROJECT.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=YOUR_PROJECT_ID
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=YOUR_PROJECT.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=YOUR_SENDER_ID
NEXT_PUBLIC_FIREBASE_APP_ID=YOUR_APP_ID
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=YOUR_MEASUREMENT_ID
```

✅ **Credentials are now configured!**

---

## ✅ STEP 3: Update Auth Service to Use Firestore

The code has been updated to connect to Firestore. It will:
- Store users in Firestore database
- Hash passwords securely
- Verify credentials on login

---

## ✅ STEP 4: Test Sign Up

### 4.1 Go to Signup Page
1. Open: http://localhost:3000/signup
2. Fill in:
   - Name: "Test User"
   - Email: "test@gmail.com"
   - Password: "password123"
   - Confirm: "password123"
3. Click **Sign up**

### 4.2 Check Firestore Console
1. Open Firebase Console
2. Go to **Firestore Database**
3. Click **users** collection
4. You should see your new user document!

✅ **Data is now stored in Firestore!**

---

## ✅ STEP 5: Test Login

### 5.1 Go to Login Page
1. Open: http://localhost:3000/login
2. Fill in:
   - Email: "test@gmail.com"
   - Password: "password123"
3. Click **Sign in**

### 5.2 Verify Login
- Should see success message
- Should be redirected to `/dashboard`
- Check browser console for "Login successful"

✅ **Login is working with Firestore!**

---

## ✅ STEP 6: Verify Data in Firestore

### 6.1 Check User Document
In Firebase Console > Firestore Database > users collection:

You should see documents with:
```
{
  name: "Test User",
  email: "test@gmail.com",
  password: "hashed_password_string",
  createdAt: timestamp
}
```

### 6.2 Password Security Check
- Passwords are **hashed** (not plain text)
- Each password has unique **salt**
- Uses **PBKDF2** with **SHA-512**
- Safe to store in database

✅ **Everything is secure and working!**

---

## 📊 Firestore Rules (Security)

For production, update Firestore Rules:

1. Go to **Firestore Database** → **Rules**
2. Replace with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Only authenticated users can read/write
    match /users/{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

3. Click **Publish**

---

## 🎯 Common Issues & Fixes

### Issue: "Cannot connect to Firestore"
**Fix**: Make sure `NEXT_PUBLIC_FIREBASE_PROJECT_ID` is correct in .env.local

### Issue: "Quota exceeded"
**Fix**: Firestore free tier has limits. Check Firebase Console for usage.

### Issue: "Permission denied"
**Fix**: Update Firestore Rules to allow test mode access

### Issue: "User already exists but can't login"
**Fix**: Password might not match. Check capitalization.

---

## 🚀 Next Steps

1. ✅ Create Firebase project
2. ✅ Get credentials
3. ✅ Update .env.local
4. ✅ Test signup
5. ✅ Test login
6. ✅ Verify in Firestore

**Then you'll have a complete production-ready authentication system!**

---

## 📝 Summary

Your system will:
- ✅ Store users in Firestore
- ✅ Hash passwords securely
- ✅ Verify on login
- ✅ Show clear errors
- ✅ Handle duplicates
- ✅ Work offline (with caching)

**Time to complete: ~10 minutes**

**Once done, your app is ready for deployment!** 🎉
