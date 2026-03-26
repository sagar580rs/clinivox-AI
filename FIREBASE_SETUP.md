# Firebase Integration Setup Guide

## Overview

Your OmniCare AI application is now connected to Firebase for:
- User authentication and management
- Password reset data storage
- User profiles and data persistence
- Cloud storage for medical records

## Current Setup Status

✅ **Installed:**
- firebase (client SDK)
- firebase-admin (server SDK)

✅ **Configured:**
- Client-side Firebase (uses NEXT_PUBLIC_FIREBASE_* variables)
- Firebase configuration files created

⚠️ **Pending:**
- Firebase Admin credentials (server-side)

## Environment Variables

Your `.env.local` already has client-side credentials configured:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyDfKEvdz_9bZT6g-6A1aJxdJ3NbVMeD-20
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=omnicare-ai.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=omnicare-ai
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=omnicare-ai.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=1082341753119
NEXT_PUBLIC_FIREBASE_APP_ID=1:1082341753119:web:7e121c0b50fa4d8598302a
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=G-GYHYYCSKS2
```

## Setting Up Firebase Admin (Server-Side)

For full Firebase integration, you need admin credentials:

### Step 1: Get Firebase Admin Key

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: **omnicare-ai**
3. Go to **Project Settings** (⚙️ icon)
4. Click **Service Accounts** tab
5. Click **Generate New Private Key**
6. A JSON file will download

### Step 2: Extract Credentials

Open the downloaded JSON file and find these values:

```json
{
  "project_id": "your-project-id",
  "client_email": "firebase-adminsdk-xxxxx@xxxxx.iam.gserviceaccount.com",
  "private_key": "-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
}
```

### Step 3: Add to .env.local

Add these to your `.env.local` file:

```env
FIREBASE_PROJECT_ID=omnicare-ai
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@xxxxx.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

**Note:** Make sure to:
- Wrap `FIREBASE_PRIVATE_KEY` in quotes
- Keep the `\n` in the key (don't replace with actual newlines)
- Never commit `.env.local` to version control

## Firestore Database Setup

The app uses Firestore collections for:

### 1. `users` Collection

Stores user profile information:

```javascript
{
  id: string,           // User ID
  email: string,        // User email
  name: string,         // User display name
  createdAt: Date,      // Account creation date
  updatedAt: Date,      // Last update date
  passwordHash: string, // Hashed password
}
```

**Create manually in Firebase Console:**
1. Go to **Firestore Database**
2. Click **Create Database**
3. Use "Start in test mode"
4. Create collection: **users**

### 2. `password_resets` Collection

Stores password reset requests:

```javascript
{
  email: string,        // User email
  otp: string,          // 6-digit OTP
  expiresAt: Date,      // OTP expiration time
  attempts: number,     // Failed attempt count
  completed: boolean,   // Whether reset was completed
  completedAt: Date,    // When reset was completed
  createdAt: Date,      // When request was created
}
```

**Create manually:**
1. Go to **Firestore Database**
2. Create collection: **password_resets**

## Features Now Using Firebase

### 1. Password Reset with OTP

- OTP requests stored in `password_resets` collection
- Automatic fallback to in-memory storage if Firebase unavailable
- Full audit trail of reset attempts

### 2. User Management

Location: `lib/firebase/users.ts`

Functions available:
- `createUser()` - Create new user
- `getUserById()` - Retrieve user by ID
- `getUserByEmail()` - Retrieve user by email
- `updateUserPassword()` - Update password hash
- `updateUserProfile()` - Update user information
- `createPasswordReset()` - Store password reset request
- `getPasswordReset()` - Retrieve reset request
- `updatePasswordResetAttempts()` - Track failed attempts
- `deletePasswordReset()` - Mark reset as completed

## Testing Firebase Connection

After setting up admin credentials:

```bash
npm run dev
```

Check console logs for:
```
[Firebase] Password reset request stored for user@example.com
```

If Firebase is not available, you'll see:
```
Firebase not available, using in-memory storage
```

## File Structure

```
lib/firebase/
├── config.ts         # Client-side Firebase configuration
├── admin.ts          # Server-side Firebase Admin setup
└── users.ts          # User management utilities
```

## API Routes Using Firebase

1. **POST /api/auth/forgot-password**
   - Generates OTP
   - Stores in Firebase password_resets collection
   - Falls back to in-memory if unavailable

2. **POST /api/auth/verify-otp**
   - Verifies OTP against Firebase data
   - Tracks failed attempts

3. **POST /api/auth/reset-password**
   - Updates user password in Firebase
   - Marks reset as completed

## Security Features

✅ **Data Encryption:**
- Sensitive data encrypted in transit (HTTPS only in production)
- Password hashes stored (never plain text)

✅ **OTP Security:**
- 10-minute expiration
- Max 5 verification attempts
- Secure token generation

✅ **Rate Limiting:**
- Implement in production with Cloud Functions

## Next Steps

1. **Get Firebase Admin Key** (see instructions above)
2. **Add credentials to .env.local**
3. **Create Firestore collections** (users, password_resets)
4. **Test password reset flow** (already working with fallback)
5. **Enable Firestore Security Rules** (see below)

## Firestore Security Rules

After setting up, add these rules in Firebase Console:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only read/write their own user document
    match /users/{userId} {
      allow read, write: if request.auth.uid == userId;
    }
    
    // Password resets are write-only for authenticated users
    match /password_resets/{document=**} {
      allow write: if request.auth != null;
      allow read: if false;
    }
  }
}
```

## Troubleshooting

### Firebase Admin Not Initializing

**Error:** "Firebase Admin not initialized"

**Solution:**
- Check if FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY are set
- Verify values in `.env.local`
- App will fall back to in-memory storage automatically

### Firestore Collection Not Found

**Error:** "Collection not found"

**Solution:**
- Create collections manually in Firebase Console
- Collections: `users`, `password_resets`

### Private Key Format Error

**Error:** "Invalid private key"

**Solution:**
- Ensure FIREBASE_PRIVATE_KEY includes `\n` characters
- Do not replace `\n` with actual newlines
- Wrap entire value in quotes

## Advanced Configuration

### Custom Claims for Roles

```javascript
// In Firebase Admin
await adminAuth.setCustomUserClaims(uid, {
  admin: true,
  role: 'doctor',
  department: 'cardiology'
})
```

### Firestore Indexes

For complex queries, create indexes in Firebase Console:
- Email lookups (already automatic)
- Date range queries

### Cloud Functions

Deploy background functions for:
- Email notifications
- Data cleanup
- Audit logging

## Documentation

- [Firebase Web SDK](https://firebase.google.com/docs/web/setup)
- [Firebase Admin SDK](https://firebase.google.com/docs/admin/setup)
- [Firestore Documentation](https://firebase.google.com/docs/firestore)
- [Firebase Authentication](https://firebase.google.com/docs/auth)

## Support

For Firebase issues:
1. Check [Firebase Console](https://console.firebase.google.com/)
2. Review [Firebase Status Page](https://status.firebase.google.com/)
3. Check application logs for detailed errors
