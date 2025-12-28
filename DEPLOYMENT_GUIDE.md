# 🚀 Vercel Deployment Guide

## Pre-Deployment Checklist

### ✅ Essential Files to Include
- [x] `package.json` - Contains dependencies and build scripts
- [x] `vite.config.js` - Vite configuration
- [x] `index.html` - Entry HTML file
- [x] `src/` directory - All source code
- [x] `public/` directory - Static assets
- [x] `.gitignore` - Properly configured

### ❌ Files/Folders to EXCLUDE (Already in .gitignore)
- `node_modules/` - Dependencies (Vercel installs these)
- `dist/` - Build output (Vercel generates this)
- `.env` files - Environment variables (configure in Vercel)
- `.vercel/` - Vercel configuration cache
- `*.log` - Log files
- `.DS_Store`, `Thumbs.db` - OS-specific files

---

## 📋 Step-by-Step Deployment Process

### Step 1: Prepare Your Repository

1. **Check your .gitignore file**
   - ✅ Already updated with necessary exclusions

2. **Commit all changes to GitHub**
   ```bash
   git add .
   git commit -m "Prepare for Vercel deployment"
   git push origin main
   ```

### Step 2: Environment Variables Setup

Your app uses these services that require environment variables:

#### **Clerk Authentication**
- `VITE_CLERK_PUBLISHABLE_KEY` - Your Clerk publishable key

#### **Supabase**
- `VITE_SUPABASE_URL` - Your Supabase project URL
- `VITE_SUPABASE_ANON_KEY` - Your Supabase anonymous key

#### **Backend API** (Optional)
- `VITE_API_BASE_URL` - Your backend API URL

**⚠️ Important:** Never commit `.env` files to GitHub!

### Step 3: Deploy on Vercel

#### Option A: Through Vercel Dashboard (Recommended)

1. **Go to Vercel**
   - Visit https://vercel.com
   - Sign in with your GitHub account

2. **Import Project**
   - Click "Add New..." → "Project"
   - Select your GitHub repository: `ice-frontend-login`
   - Click "Import"

3. **Configure Project**
   - **Framework Preset:** Vite (auto-detected)
   - **Root Directory:** `./`
   - **Build Command:** `npm run build` (auto-detected)
   - **Output Directory:** `dist` (auto-detected)
   - **Install Command:** `npm install` (auto-detected)

4. **Add Environment Variables**
   - Click "Environment Variables"
   - Add each variable:
     ```
     VITE_CLERK_PUBLISHABLE_KEY = your_clerk_key_here
     VITE_SUPABASE_URL = your_supabase_url_here
     VITE_SUPABASE_ANON_KEY = your_supabase_key_here
     VITE_API_BASE_URL = https://web-production-22cb.up.railway.app/
     ```
   - Apply to: **Production, Preview, and Development**

5. **Deploy**
   - Click "Deploy"
   - Wait for deployment to complete (usually 1-2 minutes)

#### Option B: Using Vercel CLI

```bash
# Install Vercel CLI globally
npm install -g vercel

# Login to Vercel
vercel login

# Deploy
vercel

# For production deployment
vercel --prod
```

---

## ⚠️ Critical Things to Watch Out For

### 1. **Environment Variables**
- ❌ **NEVER** commit `.env` files to Git
- ✅ Always prefix Vite env vars with `VITE_`
- ✅ Set all env vars in Vercel Dashboard
- ⚠️ After adding/changing env vars, redeploy the project

### 2. **API Proxy Configuration**
Your `vite.config.js` has proxy settings that work in development but **NOT in production**. Options:

**Solution A: Use Environment Variable (Recommended)**
```javascript
// In your code, replace hardcoded API calls with:
const API_URL = import.meta.env.VITE_API_BASE_URL || 'https://web-production-22cb.up.railway.app/';
```

**Solution B: Configure CORS on Backend**
- Ensure your Railway backend allows requests from your Vercel domain
- Add your Vercel domain to CORS whitelist

### 3. **Build Errors**
- Test build locally before deploying:
  ```bash
  npm run build
  npm run preview
  ```
- Fix all ESLint errors (Vercel may fail on warnings)
- Check for missing dependencies

### 4. **Clerk Authentication**
- Add your Vercel domain to Clerk's allowed domains:
  - Go to Clerk Dashboard → Your Application → Domains
  - Add: `your-app.vercel.app` and `*.vercel.app`

### 5. **Supabase Configuration**
- Add your Vercel domain to Supabase allowed origins:
  - Supabase Dashboard → Settings → API
  - Add to "Site URL" list

### 6. **Static Asset Paths**
- Use relative paths for static assets
- Avoid absolute paths starting with `/` if possible
- Test that images and assets load correctly after deployment

### 7. **Backend API CORS**
Your Railway backend must allow requests from:
- `https://your-app.vercel.app`
- `https://your-app-*.vercel.app` (for preview deployments)

---

## 🔄 Continuous Deployment

Once set up, Vercel automatically:
- ✅ Deploys every push to `main` branch (Production)
- ✅ Creates preview deployments for pull requests
- ✅ Runs builds and tests
- ✅ Provides unique URLs for each deployment

### Preview Deployments
- Each PR gets a unique preview URL
- Test features before merging to production
- Share with team for review

---

## 🛠️ Post-Deployment Tasks

### 1. **Test Your Deployment**
- [ ] Visit your Vercel URL
- [ ] Test user authentication (Clerk)
- [ ] Test API calls to backend
- [ ] Test image generation features
- [ ] Test on mobile devices
- [ ] Check browser console for errors

### 2. **Configure Custom Domain (Optional)**
- Vercel Dashboard → Your Project → Settings → Domains
- Add your custom domain
- Update DNS records as instructed
- Update Clerk & Supabase allowed domains

### 3. **Monitor Performance**
- Use Vercel Analytics (free)
- Check build logs for warnings
- Monitor error rates

### 4. **Update Backend CORS**
Add your Vercel URL to Railway backend CORS configuration

---

## 🔍 Troubleshooting Common Issues

### Build Fails
```bash
# Test locally first
npm run build

# Check for:
- Missing dependencies
- ESLint errors
- TypeScript errors (if using TS)
- Import path issues
```

### Environment Variables Not Working
- Ensure they start with `VITE_`
- Redeploy after adding new variables
- Check variable names (case-sensitive)
- Access via `import.meta.env.VITE_YOUR_VAR`

### API Calls Failing
- Check CORS settings on Railway backend
- Verify API_BASE_URL is correct
- Check network tab in browser dev tools
- Ensure backend is running

### Authentication Issues
- Verify Clerk domain is whitelisted
- Check Clerk env variables are correct
- Clear browser cache and cookies

### Assets Not Loading
- Check asset paths are relative
- Verify files exist in `public/` or `src/assets/`
- Check browser console for 404 errors

---

## 📝 Quick Reference Commands

```bash
# Test build locally
npm run build
npm run preview

# Git commands
git status
git add .
git commit -m "your message"
git push origin main

# Vercel CLI (optional)
vercel login
vercel                 # Deploy preview
vercel --prod          # Deploy production
vercel env ls          # List environment variables
vercel logs            # View deployment logs
```

---

## 🔗 Useful Links

- [Vercel Documentation](https://vercel.com/docs)
- [Vite Deployment Guide](https://vitejs.dev/guide/static-deploy.html)
- [Clerk Deployment Guide](https://clerk.com/docs/deployments/overview)
- [Supabase CORS Guide](https://supabase.com/docs/guides/api/cors)

---

## ✨ Final Checklist Before First Deployment

- [ ] All code committed and pushed to GitHub
- [ ] `.gitignore` properly configured
- [ ] Environment variables documented
- [ ] Build tested locally (`npm run build`)
- [ ] Clerk publishable key ready
- [ ] Supabase credentials ready
- [ ] Backend API URL confirmed
- [ ] No sensitive data in code (passwords, API secrets, etc.)

---

**Good luck with your deployment! 🎉**
