# 🔑 Clinivox Environment Configuration

## Overview

This file documents all environment variables needed for Clinivox to function properly.

---

## 📋 Where to Get Credentials

### 1. Groq API Key 🤖

**Step 1**: Visit https://console.groq.com
**Step 2**: Create account or login
**Step 3**: Navigate to "Keys" section
**Step 4**: Click "Create API Key"
**Step 5**: Copy the key (starts with `gsk_`)

**Format**: 
```
GROQ_API_KEY=gsk_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

**Note**: Keep this secret! Never commit to git.

---

### 2. Supabase Configuration 🗄️

**Step 1**: Visit https://supabase.com
**Step 2**: Create account or login
**Step 3**: Create new project (or use existing)
**Step 4**: Go to Project Settings → API
**Step 5**: Copy three different keys:

#### a) Project URL
```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
```
- Public URL (can be in code)
- From "Project URL" field

#### b) Anon Key
```
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```
- Public key (can be in code)
- From "anon public" field
- Longer JWT token

#### c) Service Role Key
```
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```
- Secret key (never commit!)
- From "service_role secret" field
- Even longer JWT token
- Use only on backend

**Note**: Keep service role key secret!

---

### 3. Resend API Key 📧

**Prerequisites**: Resend account with API access

1. Go to https://resend.com and log in or create an account.
2. Navigate to the "API Keys" section in your dashboard.
3. Generate a new API key.
4. Copy the key (starts with `re_`) and store it securely.

**Format**:
```
RESEND_API_KEY=your_resend_api_key
# optional override
# RESEND_EMAIL_FROM=no-reply@clinivox.com
```

**Note**: Keep your key private; do not commit `.env.local` to git.

---

## 📝 Complete .env.local Template

Create or update `.env.local` file in project root:

```env
# ═══════════════════════════════════════════════════════
# EXISTING FIREBASE CONFIGURATION (Already configured)
# ═══════════════════════════════════════════════════════

NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abcdef1234567890


# ═══════════════════════════════════════════════════════
# NEW CLINIVOX CONFIGURATION (Fill in with your keys)
# ═══════════════════════════════════════════════════════

# 🤖 GROQ AI CONFIGURATION
# Get from: https://console.groq.com/keys
GROQ_API_KEY=gsk_your_groq_api_key_here
# 🧠 GEMINI AI CONFIGURATION
# Get from: https://aistudio.google.com/app/apikey
GEMINI_API_KEY=your_gemini_api_key_here
# 🗄️ SUPABASE CONFIGURATION
# Get from: https://supabase.com → Project Settings → API
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# 📧 EMAIL SERVICE (Resend)
# Obtain API key from https://resend.com
RESEND_API_KEY=your_resend_api_key
# Optional sender address override
# RESEND_EMAIL_FROM=no-reply@clinivox.com

# 📬 SMTP CONFIGURATION (Alternative method)
# (Not used in current Resend-based setup; kept for reference only)
# SMTP_HOST=smtp.gmail.com
# SMTP_PORT=587
# SMTP_USER=your-email@gmail.com
# SMTP_PASS=aaaa bbbb cccc dddd
```

---

## ✅ Configuration Checklist

- [ ] Have Groq API key ready
- [ ] Have Supabase URL ready
- [ ] Have Supabase Anon Key ready
- [ ] Have Supabase Service Role Key ready
- [ ] Resend API key obtained
- [ ] Created .env.local file
- [ ] Copied all values into .env.local
- [ ] Restarted dev server after adding .env

---

## 🔍 Verify Configuration

### Check Groq API

```bash
# In your terminal (dev server running):
curl -X POST https://api.groq.com/analyze \
  -H "Authorization: Bearer gsk_YOUR_KEY" \
  -H "Content-Type: application/json" \
  -d '{"test": true}'
```

Should get response (not authentication error).

### Check Supabase Connection

```javascript
// In browser console (dev server running):
// Go to /api/doctors and check Network tab
```

Should return list of doctors (if table exists).

### Check Email Configuration

Book a test appointment and check if email arrives.

---

## 🚨 Common Configuration Issues

### "Invalid GROQ_API_KEY"
- [ ] Copy entire key including `gsk_` prefix
- [ ] No extra spaces or quotes
- [ ] Verify key is active on console.groq.com

### "Invalid supabaseUrl"
- [ ] URL must start with `https://`
- [ ] URL must end with `.supabase.co`
- [ ] No trailing slash: `.supabase.co` ✅ vs `.supabase.co/` ❌

### "anon key is invalid"
- [ ] Should be long JWT token (starts with `eyJ`)
- [ ] From "anon public" field, NOT "service_role"
- [ ] Update .env and restart dev server

### "Email not sending"
- [ ] `RESEND_API_KEY` is present and correct
- [ ] No typos in `.env.local` value
- [ ] Check inbox/spam for resend emails
- [ ] Optionally verify `RESEND_EMAIL_FROM` if used

---

## 🔐 Security Best Practices

### DO ✅
- ✅ Keep .env.local in `.gitignore`
- ✅ Never commit .env.local to git
- ✅ Use API keys securely (keep them secret)
- ✅ Rotate keys quarterly
- ✅ Use different keys for dev/prod
- ✅ Restrict API keys to specific domains/IPs

### DON'T ❌
- ❌ Share .env.local with others
- ❌ Commit .env.local to repository
- ❌ Commit keys to version control
- ❌ Post keys in chat/email
- ❌ Store any real account passwords or credentials in code or env files
- ❌ Hardcode keys in source files

---

## 🔄 Environment Variables by Tier

### Development (.env.local)
```env
GROQ_API_KEY=gsk_XX...
NEXT_PUBLIC_SUPABASE_URL=https://dev-xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
RESEND_API_KEY=rmk_XXXXXXXXXXXXXXXX
# Optional: RESEND_EMAIL_FROM=your-email@domain.com
```

### Production (Vercel/Hosting)
1. Go to deployment platform settings
2. Add same variables to "Environment Variables"
3. Delete .env.local from repository
4. Deploy

**Example (Vercel)**:
```
Settings → Environment Variables → Add
KEY: GROQ_API_KEY
VALUE: gsk_XX...
[Add]
```

---

## 📊 Variables Required by Service

### Groq AI Service
```env
GROQ_API_KEY ← Required
```

### Supabase Database
```env
NEXT_PUBLIC_SUPABASE_URL ← Required
NEXT_PUBLIC_SUPABASE_ANON_KEY ← Required
SUPABASE_SERVICE_ROLE_KEY ← Required (for server)
```

### Email Service
```env
RESEND_API_KEY ← Required
# Optional: RESEND_EMAIL_FROM ← Default sender address
```

### Legacy SMTP Settings (no longer needed)
```env
# SMTP_HOST ← smtp.gmail.com
# SMTP_PORT ← 587
# SMTP_USER ← your-email@gmail.com
# SMTP_PASS ← app-password
```

---

## 🧪 Test Configuration

### Test 1: Groq API
```bash
npm run dev
# Then in browser console:
fetch('/api/analyze-symptoms', {
  method: 'POST',
  headers: {'Content-Type': 'application/json'},
  body: JSON.stringify({symptom_text: 'fever'})
}).then(r => r.json()).then(console.log)
```

Should return AI analysis, not auth error.

### Test 2: Supabase
```bash
npm run dev
# Then visit:
http://localhost:3000/api/doctors
```

Should return JSON with doctors list.

### Test 3: Email
1. Go to `/book-appointment`
2. Book test appointment
3. Check email inbox
4. Confirm email arrives (sent via Resend)

---

## 🆘 Troubleshooting Steps

### Step 1: Verify .env.local exists
```bash
# In terminal:
cat .env.local
```

Should show all variables.

### Step 2: Verify key formats
```
GROQ_API_KEY ← Must start with "gsk_"
SUPABASE_URL ← Must start with "https://"
SUPABASE_ANON_KEY ← Must start with "eyJ"
SUPABASE_SERVICE_ROLE_KEY ← Must start with "eyJ"
RESEND_API_KEY ← Must start with "rmk_"
```

### Step 3: Restart dev server
```bash
# Kill: Ctrl+C
# Restart: npm run dev
```

Changes to .env.local require restart.

### Step 4: Check console for errors
- Open Browser DevTools (F12)
- Go to Console tab
- Look for error messages
- Search for "401 Unauthorized" or similar

### Step 5: Check network requests
- Browser DevTools → Network tab
- Make API request (book appointment, load doctors)
- Click on request
- Check Response tab for error details

---

## 📚 Additional Resources

### Groq Configuration
- API Keys: https://console.groq.com/keys
- Documentation: https://console.groq.com/docs
- Rate Limits: https://console.groq.com/account

### Supabase Configuration
- Project Settings: https://app.supabase.com → Project Settings
- API Documentation: https://supabase.com/docs/reference/javascript
- Dashboard: https://app.supabase.com

### Resend Configuration
- Sign up: https://resend.com
- API Keys: https://resend.com/dashboard
- Documentation: https://resend.com/docs

---

## ✨ Final Checklist

Before running `npm run dev`:

- [ ] .env.local file created
- [ ] GROQ_API_KEY added
- [ ] NEXT_PUBLIC_SUPABASE_URL added
- [ ] NEXT_PUBLIC_SUPABASE_ANON_KEY added
- [ ] SUPABASE_SERVICE_ROLE_KEY added
- [ ] RESEND_API_KEY added
- [ ] (optional) RESEND_EMAIL_FROM added
- [ ] No typos in any key
- [ ] File saved
- [ ] Dev server ready to start

**Ready?** Run: `npm run dev` 🚀

---

## 🎯 Next Steps

1. **Gather Credentials** (20 min):
   - [ ] Get Groq API key
   - [ ] Get Supabase keys
   - [ ] Obtain Resend API key

2. **Configure .env.local** (5 min):
   - [ ] Create file
   - [ ] Add all variables
   - [ ] Save

3. **Restart Dev Server** (1 min):
   - [ ] `npm run dev`

4. **Verify Setup** (5 min):
   - [ ] Check doctors list loads
   - [ ] Test email sends
   - [ ] Check browser console for errors

5. **Test Full Workflow** (10 min):
   - [ ] Patient login
   - [ ] Book appointment
   - [ ] Receive confirmation email

**Total Time: ~45 minutes to fully configured system!**

---

**Happy coding with Clinivox! 🎉**
