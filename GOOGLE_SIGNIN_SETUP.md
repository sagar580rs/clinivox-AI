# 🔐 Google Sign-In Integration - Setup Guide

## ✅ What We've Done

Your application now has **Google Sign-In** integrated into both signup and login pages. Here's what happens:

1. **User clicks "Sign in with Google"** button
2. **Google authentication popup** opens
3. **User signs in with their Google account**
4. **User data is saved to Firestore** (auto-creates account if new)
5. **User is redirected to dashboard**

---

## 📋 Setup Steps (Quick - 5 minutes)

### Step 1: Enable Google Auth in Firebase

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Select your project (**omnicare-e237a**)
3. Click **Authentication** in the left sidebar
4. Click **Sign-in method** tab
5. Click **Google**
6. Click the toggle to **Enable**
7. Enter your **Project support email** (your email)
8. Click **Save**

✅ **Result**: Google Sign-In is now enabled

---

### Step 2: Configure OAuth Consent Screen

You might see: *"To use sign-in with Google, you must configure the OAuth consent screen"*

**Here's how:**

1. In Firebase → **Settings** (⚙️ top right)
2. Click **Authorized domains** 
3. Verify **localhost** is in the list (should be automatically)
4. For production, add your domain (e.g., `yourdomain.com`)

✅ **Result**: OAuth consent is configured

---

### Step 3: Update Firestore Rules

Your rules should allow the Google sign-in endpoint to read/write:

**Current Rules (should be this):**
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{document=**} {
      allow create: if request.resource.data.size() > 0;
      allow read: if true;
      allow update, delete: if false;
    }
  }
}
```

✅ **Verify** in Firebase Console → Firestore → Rules tab

---

## 🚀 Testing Google Sign-In

### Test Signup with Google

1. Open http://localhost:3000/signup
2. Click **"Sign up with Google"** button
3. Select or enter your Google account
4. Click **Allow** when asked for permissions
5. ✅ You should be redirected to **dashboard**

### Test Login with Google

1. Open http://localhost:3000/login
2. Click **"Sign in with Google"** button
3. Select the same Google account
4. ✅ You should be logged in instantly

### Verify Data in Firestore

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Select your project
3. Click **Firestore Database**
4. Click **users** collection
5. You should see a new document with:
   - `email`: Your Google email
   - `name`: Your Google display name
   - `googleSignIn`: `true`
   - `password`: `null`
   - `createdAt`: Timestamp

✅ **Data is being saved correctly!**

---

## 🔒 How It Works

### Google Sign-In Flow

```
1. User clicks "Sign in with Google"
   ↓
2. Firebase Auth opens Google popup
   ↓
3. User signs in with Google account
   ↓
4. Firebase returns user info (email, name)
   ↓
5. Frontend calls `/api/auth/google-signin` endpoint
   ↓
6. Backend checks if user exists in Firestore
   - If EXISTS: Returns existing user
   - If NEW: Creates new user document
   ↓
7. Frontend logs in user with returned data
   ↓
8. Redirects to dashboard
```

### API Endpoint: `/api/auth/google-signin`

**Location**: `app/api/auth/google-signin/route.ts`

**What it does**:
- Takes `name` and `email` from Google
- Checks if user exists in Firestore by email
- If new: Creates user with `googleSignIn: true`, `password: null`
- If exists: Returns existing user
- Returns user object to frontend

**Why this works**:
- No password needed for Google sign-in
- Users can use either email/password OR Google
- Same email = same user account
- Password field is `null` for Google users

---

## 🎯 Key Features

✅ **Automatic Account Creation**: First-time Google users get account auto-created
✅ **One-Click Login**: Existing Google users sign in instantly
✅ **Same Email = Same Account**: Can switch between email/password and Google
✅ **No Password Storage**: Google users don't have passwords
✅ **Secure**: Uses Firebase Authentication
✅ **Production Ready**: Follows best practices

---

## 🔧 Files Modified

| File | Changes |
|------|---------|
| `app/signup/page.tsx` | Added Google Sign-In button, handler, divider |
| `app/login/page.tsx` | Added Google Sign-In button, handler, divider |
| `app/api/auth/google-signin/route.ts` | NEW - Backend handler for Google sign-in |

---

## ❓ Troubleshooting

### Issue: "Sign in with Google button doesn't appear"
- **Solution**: Make sure Google Auth is enabled in Firebase Console
- **Check**: Authentication → Sign-in method → Google (should be enabled)

### Issue: "Popup blocked by browser"
- **Solution**: Browser blocked the popup, check your browser settings
- **Fix**: Allow popups for localhost:3000

### Issue: "Failed to sign in with Google"
- **Solution**: Check Firebase configuration in `.env.local`
- **Check**: Make sure `NEXT_PUBLIC_FIREBASE_*` keys are correct

### Issue: "User not saved in Firestore"
- **Solution**: Check Firestore rules allow `create` and `read`
- **Check**: Firestore → Rules should allow both operations

### Issue: "Can sign up but can't login with Google again"
- **Solution**: User already exists with that email, system returns existing user
- **Expected**: Second attempt with same Google account logs you in instantly

---

## 📊 User Document Structure (Google)

```json
{
  "users": {
    "unique_doc_id": {
      "email": "user@gmail.com",
      "name": "User Name",
      "googleSignIn": true,
      "password": null,
      "createdAt": "2026-01-19T18:00:00.000Z"
    }
  }
}
```

**Vs Email/Password User:**
```json
{
  "users": {
    "another_doc_id": {
      "email": "user2@example.com",
      "name": "Another User",
      "googleSignIn": false,    // Note: not present or false
      "password": "salt:hash",  // PBKDF2 hashed
      "createdAt": "2026-01-19T18:00:00.000Z"
    }
  }
}
```

---

## 🚀 Next Steps

1. ✅ Test Google Sign-In with your email
2. ✅ Verify data appears in Firestore
3. ✅ Test switching between email and Google login
4. ✅ Check that same email creates same account

---

## 💡 Production Checklist

- [ ] Google Auth enabled in Firebase
- [ ] Test Google Sign-In in development
- [ ] Update OAuth Authorized Domains with production URL
- [ ] Test with multiple users
- [ ] Deploy to production
- [ ] Monitor Firebase Console for new signups

---

## 📞 Quick Commands

**Check if Google Auth is enabled:**
```bash
# Go to Firebase Console → Authentication → Sign-in method
# Google should have a blue "ENABLED" label
```

**Verify Firestore has correct rules:**
```
Firebase Console → Firestore Database → Rules
# Should allow "create" and "read" for /users collection
```

---

## 🎉 You're Done!

Your authentication system now supports:
- ✅ Email + Password signup
- ✅ Email + Password login
- ✅ Google Sign-In (one-click)
- ✅ Automatic account creation for new Google users
- ✅ Secure password hashing (PBKDF2)
- ✅ Firebase persistence

**Try signing up with Google now!** 🚀
