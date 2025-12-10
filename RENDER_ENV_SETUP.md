# Render Environment Variables Setup Guide

After deploying to Render, you **MUST** configure the following environment variables for the frontend and backend to communicate properly.

## ⚠️ Important: Required After Deployment

When you deploy using Docker or Static Site on Render, you need to manually set these environment variables in the Render Dashboard.

## Frontend Environment Variables

Go to **Frontend Service** → **Environment** tab in Render Dashboard:

```env
# REQUIRED: Your backend API URL (must include /api)
# Replace with your actual backend URL after deployment
VITE_API_URL=https://kab-backend.onrender.com/api

# Optional: For Google Drive integration
VITE_GOOGLE_API_KEY=your-google-api-key
VITE_GOOGLE_CLIENT_ID=your-google-client-id
```

**Important Notes:**
- The `VITE_API_URL` **must end with `/api`**
- After setting this, **redeploy the frontend** for changes to take effect
- For Docker deployments, this is used during build time
- For static site deployments, this is used during build time

## Backend Environment Variables

Go to **Backend Service** → **Environment** tab in Render Dashboard:

```env
# REQUIRED: Database connection
DATABASE_URL=postgresql://user:password@host:port/database

# REQUIRED: JWT secret (generate a long random string, 32+ characters)
JWT_SECRET=your-very-long-random-secret-key-minimum-32-characters

# REQUIRED: Frontend URL for CORS (update after frontend is deployed)
CORS_ORIGIN=https://kab-frontend.onrender.com

# Optional: For multiple origins, use comma-separated list
# CORS_ORIGIN=https://kab-frontend.onrender.com,https://www.yourdomain.com

# Optional: JWT expiration (default: 7d)
JWT_EXPIRES_IN=7d

# Optional: AI service keys
GEMINI_API_KEY=your-gemini-api-key
LEONARDO_API_KEY=your-leonardo-api-key

# Optional: Rate limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

## Step-by-Step Configuration

### 1. Deploy Backend First

1. Deploy the backend service (from `render.yaml` or manually)
2. Note the backend URL (e.g., `https://kab-backend.onrender.com`)
3. Configure backend environment variables:
   - Set `DATABASE_URL` (from Supabase or Render PostgreSQL)
   - Set `JWT_SECRET` (generate a secure random string)
   - **Temporarily** set `CORS_ORIGIN` to `*` for testing, or your frontend URL if you know it

### 2. Deploy Frontend

1. Deploy the frontend service
2. Note the frontend URL (e.g., `https://kab-frontend.onrender.com`)

### 3. Update Frontend Environment Variable

1. Go to Frontend service → Environment
2. Add `VITE_API_URL` with your backend URL + `/api`:
   ```
   VITE_API_URL=https://kab-backend.onrender.com/api
   ```
3. **Important**: Trigger a new deployment (or push a commit) for the change to take effect
   - Docker deployments: The env var is used at build time
   - Static site deployments: The env var is used at build time

### 4. Update Backend CORS_ORIGIN

1. Go to Backend service → Environment
2. Update `CORS_ORIGIN` to your frontend URL:
   ```
   CORS_ORIGIN=https://kab-frontend.onrender.com
   ```
3. Save (this will automatically redeploy the backend)

### 5. Verify Connection

1. Open your frontend URL
2. Check browser console for any CORS errors
3. Try to register/login to verify backend connection

## Common Issues

### ❌ "Cannot connect to backend server"

**Cause**: `VITE_API_URL` is not set or incorrect

**Fix**:
1. Check Frontend service → Environment variables
2. Ensure `VITE_API_URL` is set to: `https://your-backend-url.onrender.com/api`
3. **Redeploy the frontend** (environment variables are baked into the build)

### ❌ CORS Error

**Cause**: `CORS_ORIGIN` in backend doesn't match frontend URL

**Fix**:
1. Go to Backend service → Environment
2. Update `CORS_ORIGIN` to exactly match your frontend URL
3. Save (triggers redeploy)

### ❌ Frontend shows old API URL

**Cause**: Environment variable was set after build, or frontend wasn't redeployed

**Fix**:
- For Docker/Static deployments: Environment variables are used at **build time**
- You **must redeploy** the frontend after changing `VITE_API_URL`
- Either:
  - Push a new commit to trigger redeploy
  - Or manually trigger a redeploy in Render Dashboard

## Testing Locally

For local development, create a `.env` file in the root directory:

```env
VITE_API_URL=http://localhost:3001/api
```

This will override the default and use your local backend.

## Quick Reference

| Variable | Service | When Set | Required |
|----------|---------|----------|----------|
| `VITE_API_URL` | Frontend | Build time | ✅ Yes |
| `CORS_ORIGIN` | Backend | Runtime | ✅ Yes |
| `DATABASE_URL` | Backend | Runtime | ✅ Yes |
| `JWT_SECRET` | Backend | Runtime | ✅ Yes |

## Docker Deployment Notes

When using Docker for frontend:
- Environment variables are used during the Docker build process
- Changing environment variables requires rebuilding the Docker image
- Make sure to set environment variables **before** the first build, or trigger a new build after changing them

## Static Site Deployment Notes

When using static site deployment:
- Environment variables are used during the build command (`npm run build`)
- Changing environment variables requires a new build
- Set environment variables in Render Dashboard before deployment

