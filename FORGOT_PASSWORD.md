# Forgot Password & OTP Feature

## Overview

This feature implements a secure password reset flow using OTP (One-Time Password) verification. Users can request a password reset through their email address and receive a 6-digit OTP code to verify their identity.

## User Flow

```
1. User clicks "Forgot Password" → /forgot-password
2. User enters email → OTP sent to email
3. User receives OTP → /verify-otp
4. User enters 6-digit OTP → Token generated
5. User creates new password → /reset-password
6. Password updated → Redirected to /login
```

## File Structure

### Frontend Pages

- **[app/forgot-password/page.tsx](../app/forgot-password/page.tsx)** - Email request page
- **[app/verify-otp/page.tsx](../app/verify-otp/page.tsx)** - OTP entry page
- **[app/reset-password/page.tsx](../app/reset-password/page.tsx)** - New password page

### API Routes

- **[app/api/auth/forgot-password/route.ts](../app/api/auth/forgot-password/route.ts)** - Generate & send OTP
- **[app/api/auth/verify-otp/route.ts](../app/api/auth/verify-otp/route.ts)** - Verify OTP & generate token
- **[app/api/auth/reset-password/route.ts](../app/api/auth/reset-password/route.ts)** - Update password

### Utilities

- **[lib/otp-utils.ts](../lib/otp-utils.ts)** - OTP and password validation helpers

## Features

### Security

✅ **OTP Expiration** - 10-minute validity window
✅ **Rate Limiting** - Max 5 verification attempts before lockout
✅ **Tokens** - Secure verification tokens expire after 15 minutes
✅ **Password Strength** - Enforced requirements:
  - Minimum 8 characters
  - At least one uppercase letter
  - At least one lowercase letter
  - At least one number

### User Experience

✅ **Real-time Timer** - Shows countdown for OTP expiration
✅ **Resend Option** - Users can request a new OTP
✅ **Clear Feedback** - Error messages and attempt counts
✅ **Demo Credentials** - Test with demo@clinivox.ai

## API Endpoints

### POST /api/auth/forgot-password

**Request:**
```json
{
  "email": "user@example.com"
}
```

**Response:**
```json
{
  "message": "OTP sent successfully",
  "email": "user@example.com",
  "demo_otp": "123456" // Only in development
}
```

### POST /api/auth/verify-otp

**Request:**
```json
{
  "email": "user@example.com",
  "otp": "123456"
}
```

**Response:**
```json
{
  "message": "OTP verified successfully",
  "token": "encrypted_token",
  "email": "user@example.com"
}
```

### POST /api/auth/reset-password

**Request:**
```json
{
  "email": "user@example.com",
  "token": "encrypted_token",
  "password": "NewPassword123"
}
```

**Response:**
```json
{
  "message": "Password reset successfully",
  "email": "user@example.com"
}
```

## Configuration

### Environment Variables

Add these to `.env.local` for email configuration:

```env
# Email Service (Example with Resend)
RESEND_API_KEY=your_resend_api_key

# Or use your preferred email service
SENDGRID_API_KEY=your_sendgrid_key
MAILGUN_API_KEY=your_mailgun_key
```

### OTP Settings

Current settings (in API routes):

```typescript
const OTP_EXPIRY = 10 * 60 * 1000      // 10 minutes
const TOKEN_EXPIRY = 15 * 60 * 1000    // 15 minutes
const MAX_ATTEMPTS = 5                  // Max OTP verification attempts
```

## Email Template (To Be Implemented)

When implementing real email service, use a template like:

```html
<h2>Password Reset Request</h2>
<p>Your verification code is:</p>
<h1>{{ otp }}</h1>
<p>This code will expire in 10 minutes.</p>
<p>If you didn't request this, please ignore this email.</p>
```

## Testing

### Demo Credentials

```
Email: demo@clinivox.ai
Password: demo123
```

### Development Mode

In development, the OTP is returned in the API response as `demo_otp` for testing purposes.

### Test Cases

1. **Valid OTP Flow**
   - Enter email → Receive OTP → Enter correct OTP → Reset password

2. **Invalid OTP**
   - Enter email → Receive OTP → Enter wrong OTP (test 5 times for lockout)

3. **Expired OTP**
   - Request OTP → Wait 10 minutes → Try to verify (should fail)

4. **Resend OTP**
   - Request OTP → Request again → Use new OTP (old OTP should be invalid)

5. **Password Validation**
   - Try weak password (should show requirements)
   - Try matching password with confirm password

## Implementation Checklist

- [x] Forgot password page (email request)
- [x] OTP verification page with timer
- [x] Reset password page with validation
- [x] OTP generation and storage
- [x] Token-based verification
- [x] Rate limiting and attempt tracking
- [x] Password strength validation
- [ ] Email integration (configure Resend/SendGrid/etc)
- [ ] Database integration (replace in-memory storage)
- [ ] OTP delivery confirmation
- [ ] Admin dashboard for password resets
- [ ] Account lockout after failed attempts

## Production Considerations

### Database Integration

Replace in-memory storage in these files:

1. **forgot-password/route.ts** - Use database to store OTP
2. **verify-otp/route.ts** - Persist verification tokens
3. **reset-password/route.ts** - Update user password in DB

Example with Prisma:

```typescript
// Generate OTP
const passwordReset = await db.passwordReset.create({
  data: {
    email,
    otp,
    expiresAt: new Date(Date.now() + OTP_EXPIRY),
  },
})

// Verify OTP
const reset = await db.passwordReset.findFirst({
  where: { email, otp },
})

// Reset password
await db.user.update({
  where: { email },
  data: { passwordHash: hashedPassword },
})
```

### Email Service Integration

Update `sendOTPEmail()` in forgot-password/route.ts:

```typescript
// Using Resend
import { Resend } from "resend"

const resend = new Resend(process.env.RESEND_API_KEY)

async function sendOTPEmail(email: string, otp: string): Promise<boolean> {
  try {
    const res = await resend.emails.send({
      from: "noreply@clinivox.ai",
      to: email,
      subject: "Your Password Reset Code",
      html: `<p>Your password reset code is: <strong>${otp}</strong></p>
             <p>This code expires in 10 minutes.</p>`,
    })
    return !res.error
  } catch (error) {
    console.error("Email error:", error)
    return false
  }
}
```

### Security Enhancements

1. **Hash OTPs** - Don't store plain OTPs, use bcrypt
2. **Rate Limiting** - Implement per-IP rate limiting
3. **Audit Logging** - Log all password reset attempts
4. **Email Verification** - Confirm email before reset
5. **Device Verification** - Add device fingerprinting
6. **2FA** - Implement two-factor authentication

## Troubleshooting

### OTP Not Received

- Check email configuration
- Verify email is not in spam folder
- Check email service API key
- Review email service logs

### Token Expired Error

- OTP token has 15-minute validity
- User must verify OTP before navigating to reset page
- Implement auto-redirect if token expires

### Password Doesn't Meet Requirements

- Check password has all required character types
- Ensure password is at least 8 characters
- Confirm no typos in confirmation field

## Related Documentation

- [Authentication System](../SECURITY.md)
- [Login Flow](../app/login)
- [User Management](../lib/auth-context.tsx)
