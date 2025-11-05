# Environment Configuration Guide

## Overview
IntegrationDirector uses multiple environment files for different purposes:
- `.env` - Backend (Python/FastAPI) configuration
- `.env.local` - Frontend (Next.js) configuration
- Vercel Environment Variables - Production deployment

## 📁 Environment Files Structure

### `.env` (Backend Configuration)
**Location:** Project root
**Loaded by:** `backend/api/database.py` and `backend/api/main.py`
**Purpose:** Python/FastAPI backend configuration

**Current Status:** ✅ Configured with production Supabase credentials

```bash
# Core Supabase credentials
SUPABASE_URL=https://evllxrejudhifvsllqho.supabase.co
SUPABASE_KEY=<service_role_key>  # Has admin privileges, bypasses RLS
SUPABASE_JWT_SECRET=<needs_configuration>

# CORS settings
ALLOWED_ORIGINS=http://localhost:3000,https://your-frontend-domain.vercel.app

# App metadata
ENVIRONMENT=development
APP_VERSION=0.5.0
```

### `.env.local` (Frontend Configuration)
**Location:** Project root
**Loaded by:** Next.js automatically
**Purpose:** Client-side React/Next.js configuration

**Current Status:** ⚠️ Needs anon key

```bash
# Public Supabase credentials (safe for client-side)
NEXT_PUBLIC_SUPABASE_URL=https://evllxrejudhifvsllqho.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<needs_anon_key>  # NOT service_role!

# API endpoint
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1  # Local dev

# App version for UI display
NEXT_PUBLIC_APP_VERSION=0.5.0
```

## 🔑 Key Differences: Service Role vs Anon Key

### Service Role Key (Backend)
- ✅ Used in `.env` for backend
- ✅ Has admin privileges
- ✅ Bypasses Row Level Security (RLS)
- ⚠️ **NEVER expose to frontend/client**
- 📍 Currently configured from `start-backend.ps1`

### Anon Key (Frontend)
- ✅ Used in `.env.local` for frontend
- ✅ Safe for client-side code
- ✅ Respects Row Level Security (RLS)
- ⚠️ **Required for frontend to work**
- 📍 **Action Required:** Get from Supabase dashboard

## 🎯 Action Required

### Get the Anon Key
1. Go to: https://supabase.com/dashboard/project/evllxrejudhifvsllqho/settings/api
2. Copy the "anon" / "public" key (NOT service_role)
3. Update `.env.local`:
   ```bash
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<paste_anon_key_here>
   ```

### Get the JWT Secret (Optional)
1. Same dashboard page as above
2. Copy the JWT Secret
3. Update `.env`:
   ```bash
   SUPABASE_JWT_SECRET=<paste_jwt_secret_here>
   ```

## 🚀 Vercel Deployment Configuration

### Required Environment Variables in Vercel Dashboard

Navigate to: Vercel Project Settings → Environment Variables

#### Production Environment Variables:
```bash
# Backend (API) - These are NOT prefixed with NEXT_PUBLIC_
SUPABASE_URL=https://evllxrejudhifvsllqho.supabase.co
SUPABASE_KEY=<service_role_key>
SUPABASE_JWT_SECRET=<jwt_secret>
APP_VERSION=0.5.0
ALLOWED_ORIGINS=https://your-production-domain.vercel.app
ENVIRONMENT=production

# Frontend - These ARE prefixed with NEXT_PUBLIC_
NEXT_PUBLIC_SUPABASE_URL=https://evllxrejudhifvsllqho.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon_key>
NEXT_PUBLIC_API_URL=https://your-production-domain.vercel.app/api
NEXT_PUBLIC_APP_VERSION=0.5.0

# Optional integrations (configure when ready)
SLACK_WEBHOOK_URL=<slack_webhook>
CRON_SECRET=<random_secret_token>
SLACK_SIGNING_SECRET=<slack_signing_secret>
XAI_API_KEY=<xai_api_key>
PYTHONANYWHERE_API_URL=http://vdc-vessey.pythonanywhere.com/api/companies/export
```

## 📊 Environment Loading Flow

### Backend (FastAPI)
1. `api/index.py` (Vercel entry point) loads `backend/api/main.py`
2. `main.py` calls `load_dotenv()` (line 53)
3. `database.py` also loads `.env` from project root (lines 16-18)
4. Environment variables available via `os.getenv()`

### Frontend (Next.js)
1. Next.js automatically loads `.env.local` at build time
2. Only `NEXT_PUBLIC_*` variables are exposed to browser
3. Variables used in `next.config.js` (lines 9-10)
4. Available via `process.env.NEXT_PUBLIC_*`

## 🔒 Security Best Practices

### ✅ Current Good Practices:
- Service role key only in backend (`.env`)
- `.env` and `.env.local` in `.gitignore`
- Example files (`.env.example`, `.env.local.example`) committed for reference

### ⚠️ Security Note:
- `start-backend.ps1` contains credentials - this is acceptable for personal projects
- For team projects, consider moving credentials to `.env` only
- Never commit actual `.env` or `.env.local` files to GitHub

## 🧪 Testing Environment Configuration

### Local Development:
```bash
# Terminal 1 - Backend
source venv/bin/activate  # or: ./venv/bin/activate
python -m uvicorn api.main:app --reload --port 8000
# Alternatively: ./start-backend.ps1 (if on Windows)

# Terminal 2 - Frontend
npm run dev
# Runs on http://localhost:3000
```

### Verify Configuration:
```bash
# Check backend health (should show version and "connected" database)
curl http://localhost:8000/health

# Check frontend can load
open http://localhost:3000
```

## 📦 Environment Files Summary

| File | Purpose | Git Tracked | Status |
|------|---------|-------------|--------|
| `.env` | Backend config | ❌ No | ✅ Configured |
| `.env.local` | Frontend config | ❌ No | ⚠️ Needs anon key |
| `.env.example` | Backend template | ✅ Yes | ✅ Reference |
| `.env.local.example` | Frontend template | ✅ Yes | ✅ Reference |
| `start-backend.ps1` | Dev helper script | ✅ Yes | ✅ Working |

## 🔄 Next Steps

1. **Immediate:** Get anon key from Supabase dashboard and update `.env.local`
2. **Optional:** Get JWT secret and update `.env`
3. **Before Vercel Deploy:** Configure all environment variables in Vercel dashboard
4. **Update CORS:** Change `ALLOWED_ORIGINS` in `.env` to include production domain
5. **Update API URL:** Change `NEXT_PUBLIC_API_URL` in Vercel to production URL

## 📞 Integration-Specific Variables

### Slack (Daily Updates - Feature #6)
```bash
SLACK_WEBHOOK_URL=<webhook_url>
CRON_SECRET=<random_token>
SLACK_SIGNING_SECRET=<signing_secret>
```

### Twilio (SMS/Voice)
Configure in Vercel when implementing SMS/Voice features.

### XAI (Universal AI Copilot - Feature #11)
```bash
XAI_API_KEY=<your_key>
XAI_MODEL=grok-beta
XAI_API_BASE_URL=https://api.x.ai/v1
```

### Pythonanywhere (JSON Data Ingestion - Feature #8)
```bash
PYTHONANYWHERE_API_URL=http://vdc-vessey.pythonanywhere.com/api/companies/export
```
(Already configured with default value)

---

**Last Updated:** 2025-11-04
**Project Version:** 0.5.0
