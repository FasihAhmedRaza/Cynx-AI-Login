# 🔐 Environment Variables Deployment Guide

## ⚠️ CRITICAL SECURITY WARNING

**NEVER commit `.env` or `.env.local` files to Git/GitHub!**

Your current `.env` files contain sensitive API keys that should NEVER be public:
- ❌ OpenAI API Key (costs money if stolen)
- ❌ Clerk Secret Key (can compromise authentication)
- ❌ Cloudinary API Secret (unauthorized access)
- ❌ Gemini API Key (costs money if stolen)

---

## 📁 Understanding Your Current Setup

You have **2 environment files**:

### 1. `.env` (Main environment file)
Contains both frontend AND backend variables:
- Frontend: Supabase credentials (safe to use in frontend)
- Backend: API keys that should NEVER be in frontend code

### 2. `.env.local` (Local overrides)
Contains:
- Clerk publishable key
- App access code

**Problem:** Your `.env` file has backend secrets mixed with frontend variables. This is dangerous!

---

## 🔧 Fixing Your Environment Setup

### Step 1: Separate Frontend from Backend Variables

**Frontend variables (safe in browser):**
- `VITE_CLERK_PUBLISHABLE_KEY` ✅
- `VITE_SUPABASE_URL` ✅
- `VITE_SUPABASE_KEY` ✅
- `VITE_APP_ACCESS_CODE` ✅

**Backend variables (NEVER expose to frontend):**
- `CLOUDINARY_API_SECRET` ❌
- `CLERK_SECRET_KEY` ❌
- `OPENAI_API_KEY` ❌
- `GEMINI_API_KEY` ❌

### Step 2: Clean Up Your `.env` File

Create a new `.env` file with **ONLY frontend variables**:

```env
# Frontend Variables Only (Prefix with VITE_)
VITE_CLERK_PUBLISHABLE_KEY=pk_test_ZXhjaXRpbmctYnVubnktNTEuY2xlcmsuYWNjb3VudHMuZGV2JA
VITE_SUPABASE_URL=https://tdvxebnxmgihvydanljc.supabase.co
VITE_SUPABASE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
VITE_APP_ACCESS_CODE=1234
```

### Step 3: Backend Variables Go to Railway

All backend variables (Cloudinary, OpenAI, Gemini, Clerk Secret) should be configured in your **Railway backend**, not in your frontend:

1. Go to Railway Dashboard
2. Select your backend service
3. Go to Variables tab
4. Add these variables:
   - `CLOUDINARY_API_KEY`
   - `CLOUDINARY_API_SECRET`
   - `CLOUDINARY_CLOUD_NAME`
   - `OPENAI_API_KEY`
   - `GEMINI_API_KEY`
   - `CLERK_SECRET_KEY`
   - All other backend settings

---

## 🚀 How to Deploy Environment Variables to Vercel

### Method 1: Vercel Dashboard (Recommended)

1. **Go to Vercel Dashboard**
   - https://vercel.com/dashboard
   - Select your project

2. **Navigate to Environment Variables**
   - Go to: Settings → Environment Variables

3. **Add Each Variable**
   
   Click "Add New" and enter:

   **Variable 1:**
   - Name: `VITE_CLERK_PUBLISHABLE_KEY`
   - Value: `pk_test_ZXhjaXRpbmctYnVubnktNTEuY2xlcmsuYWNjb3VudHMuZGV2JA`
   - Environment: ✅ Production ✅ Preview ✅ Development

   **Variable 2:**
   - Name: `VITE_SUPABASE_URL`
   - Value: `https://tdvxebnxmgihvydanljc.supabase.co`
   - Environment: ✅ Production ✅ Preview ✅ Development

   **Variable 3:**
   - Name: `VITE_SUPABASE_KEY`
   - Value: `your_supabase_key`
   - Environment: ✅ Production ✅ Preview ✅ Development

   **Variable 4:**
   - Name: `VITE_APP_ACCESS_CODE`
   - Value: `1234` (or your preferred code)
   - Environment: ✅ Production ✅ Preview ✅ Development

4. **Save and Redeploy**
   - After adding variables, go to Deployments
   - Click the ••• menu on latest deployment
   - Click "Redeploy"

### Method 2: Vercel CLI

```bash
# Install Vercel CLI
npm install -g vercel

# Login
vercel login

# Add environment variables
vercel env add VITE_CLERK_PUBLISHABLE_KEY
# Paste value when prompted

vercel env add VITE_SUPABASE_URL
# Paste value when prompted

vercel env add VITE_SUPABASE_KEY
# Paste value when prompted

vercel env add VITE_APP_ACCESS_CODE
# Paste value when prompted

# Deploy with new variables
vercel --prod
```

### Method 3: Import from .env file

```bash
# Pull existing environment variables
vercel env pull .env.production

# Or push local variables (carefully!)
vercel env add < .env
```

---

## 📝 Step-by-Step: From Local to Vercel

### Current Situation:
- ✅ `.env` and `.env.local` work locally
- ❓ How to make them work on Vercel?

### Solution:

**1. Keep Using Locally (Development)**
```
Your current setup:
.env         → Loaded by Vite
.env.local   → Overrides .env (loaded by Vite)
```

**2. For Vercel (Production)**
```
DO NOT commit .env files!
Instead:
Vercel Dashboard → Add each variable manually
```

**3. Workflow:**

```bash
# 1. Make sure .env files are in .gitignore (already done ✅)
git status
# Should NOT show .env or .env.local

# 2. Commit your code (without .env)
git add .
git commit -m "Ready for deployment"
git push origin main

# 3. Go to Vercel Dashboard
# 4. Add environment variables manually (see Method 1 above)
# 5. Deploy or Redeploy

# 6. Test your deployment
# Visit: https://your-app.vercel.app
```

---

## 🔍 How to Verify Variables Are Set

### On Vercel Dashboard:
1. Go to your project
2. Settings → Environment Variables
3. You should see all 4 variables listed

### Test in Deployed App:
Open browser console on your deployed site:
```javascript
// This will show if variables are loaded
console.log('Clerk Key:', import.meta.env.VITE_CLERK_PUBLISHABLE_KEY ? 'Set ✅' : 'Missing ❌')
console.log('Supabase URL:', import.meta.env.VITE_SUPABASE_URL ? 'Set ✅' : 'Missing ❌')
console.log('Access Code:', import.meta.env.VITE_APP_ACCESS_CODE ? 'Set ✅' : 'Missing ❌')
```

---

## ⚠️ Common Mistakes to Avoid

### ❌ Mistake 1: Committing .env to Git
```bash
# Check if accidentally committed:
git log --all --full-history -- .env

# If found, remove from Git history:
git rm --cached .env
git rm --cached .env.local
git commit -m "Remove env files from git"
git push
```

### ❌ Mistake 2: Forgetting VITE_ Prefix
```env
# ❌ WRONG - Won't work in Vite
CLERK_KEY=abc123

# ✅ CORRECT - Works in Vite
VITE_CLERK_KEY=abc123
```

### ❌ Mistake 3: Not Redeploying After Adding Variables
- Adding variables doesn't auto-redeploy
- You MUST trigger a new deployment

### ❌ Mistake 4: Using Backend Secrets in Frontend
```javascript
// ❌ NEVER DO THIS in frontend code
const secret = import.meta.env.VITE_CLERK_SECRET_KEY // DANGER!
const apiKey = import.meta.env.VITE_OPENAI_API_KEY   // DANGER!

// ✅ These are safe for frontend
const publishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY // ✅
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL // ✅
```

---

## 🔐 Security Best Practices

### 1. **Never Commit Secrets**
```bash
# Make absolutely sure:
git status
# Should NOT show .env files

# If it does:
git reset .env
git reset .env.local
```

### 2. **Use .env.example**
Created a `.env.example` file with fake values as a template:
```bash
# Safe to commit
git add .env.example
git commit -m "Add env template"
```

### 3. **Rotate Compromised Keys**
If you accidentally committed secrets:
1. ❌ Delete from Git history
2. 🔄 Regenerate ALL exposed API keys
3. 🔐 Update in Vercel Dashboard
4. ✅ Verify old keys are deactivated

### 4. **Different Keys for Production/Development**
Consider using separate API keys for:
- Development (your local machine)
- Production (Vercel)
- Staging/Preview (Vercel preview deployments)

---

## 📋 Quick Checklist

Before deploying:
- [ ] `.env` files are in `.gitignore` ✅ (already done)
- [ ] No secrets in Git history
- [ ] Backend variables moved to Railway
- [ ] Frontend variables documented
- [ ] All Vercel environment variables added
- [ ] Variables set for Production, Preview, Development
- [ ] Tested locally with `.env` file
- [ ] Ready to push to GitHub (without .env files)

After deploying:
- [ ] Verify variables in Vercel Dashboard
- [ ] Test deployed app functionality
- [ ] Check browser console for errors
- [ ] Verify authentication works
- [ ] Verify database connections work

---

## 🆘 Troubleshooting

### Problem: Variables Not Working on Vercel
**Solution:**
1. Verify variables are added in Vercel Dashboard
2. Check spelling and VITE_ prefix
3. Redeploy the project
4. Clear browser cache

### Problem: App Works Locally but Not on Vercel
**Solution:**
1. Check browser console for errors
2. Verify all environment variables are set
3. Check that backend API allows Vercel domain
4. Verify Clerk and Supabase domains are whitelisted

### Problem: "import.meta.env.X is undefined"
**Solution:**
1. Add VITE_ prefix to variable name
2. Restart dev server: `npm run dev`
3. For Vercel: Redeploy after adding variable

---

## 📞 Need Help?

**Vercel Documentation:**
- https://vercel.com/docs/environment-variables

**Vite Environment Variables:**
- https://vitejs.dev/guide/env-and-mode.html

**Security Best Practices:**
- https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html

---

## ✅ Summary

**Local Development (Your Computer):**
```
.env + .env.local → Works automatically
```

**Production (Vercel):**
```
Vercel Dashboard → Add variables manually
Each variable: Name + Value + Environment
Then: Redeploy
```

**Remember:**
- 🚫 NEVER commit .env files to Git
- 🔒 Backend secrets go to Railway
- 🌐 Frontend variables go to Vercel
- ♻️ Always redeploy after adding variables

Good luck! 🚀
