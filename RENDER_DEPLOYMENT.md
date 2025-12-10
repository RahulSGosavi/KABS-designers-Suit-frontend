# Render Deployment Guide

This guide will help you deploy the KABS 3D AI Design Tool to Render.

## Architecture

This application consists of two services:

1. **Frontend** (React + Vite) - Static Site
2. **Backend** (FastAPI + Python + PostgreSQL) - Web Service

## Quick Start (Using Blueprint)

1. Go to [Render Dashboard](https://dashboard.render.com/)
2. Click **"New +"** → **"Blueprint"**
3. Connect your GitHub repository
4. Render will detect `render.yaml` and create both services automatically
5. Configure environment variables (see below)
6. Deploy!

## Manual Deployment

### 1. Backend Service (Web Service)

1. Go to [Render Dashboard](https://dashboard.render.com/)
2. Click **"New +"** → **"Web Service"**
3. Connect your GitHub repository
4. Configure the service:
   - **Name**: `kab-backend` (or your preferred name)
   - **Root Directory**: `backend`
   - **Environment**: `Python 3`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT --workers 1`
   - **Plan**: Free or Starter

5. **Environment Variables** (Add in Render Dashboard):
   ```env
   PORT=10000
   NODE_ENV=production
   
   # Database (Required)
   DATABASE_URL=postgresql://user:password@host:port/database
   
   # JWT Configuration (Required - CHANGE IN PRODUCTION!)
   JWT_SECRET=your-super-secret-jwt-key-change-in-production-min-32-chars-long-random-string
   JWT_EXPIRES_IN=7d
   
   # CORS (Required - Update after frontend deploys)
   CORS_ORIGIN=https://your-frontend-url.onrender.com
   
   # AI Providers (Optional)
   GEMINI_API_KEY=your-gemini-api-key
   LEONARDO_API_KEY=your-leonardo-api-key
   LEONARDO_MODEL_ID=1e60896f-3c26-4296-8ecc-53e2afecc132
   LEONARDO_API_URL=https://cloud.leonardo.ai/api/rest/v1
   
   # Rate Limiting (Optional)
   RATE_LIMIT_WINDOW_MS=900000
   RATE_LIMIT_MAX_REQUESTS=100
   ```

6. Click **"Create Web Service"**

### 2. Frontend Service (Static Site)

1. In Render Dashboard, click **"New +"** → **"Static Site"**
2. Connect your GitHub repository
3. Configure the service:
   - **Name**: `kab-frontend` (or your preferred name)
   - **Root Directory**: `.` (root)
   - **Build Command**: `npm install && npm run build`
   - **Publish Directory**: `dist`
   - **Plan**: Free

4. **Environment Variables** (Add in Render Dashboard):
   ```env
   # Required - Update with your backend URL
   VITE_API_URL=https://kab-backend.onrender.com
   
   # Optional - For Google Drive integration
   VITE_GOOGLE_API_KEY=your-google-api-key
   VITE_GOOGLE_CLIENT_ID=your-google-client-id
   ```

5. Click **"Create Static Site"**

### 3. Update Environment Variables After Deployment

**Important**: After both services are deployed, you need to update:

1. **Backend CORS_ORIGIN**:
   - Go to Backend service → Environment
   - Update `CORS_ORIGIN` to your frontend URL: `https://kab-frontend.onrender.com`

2. **Frontend VITE_API_URL**:
   - Go to Frontend service → Environment  
   - Update `VITE_API_URL` to your backend URL: `https://kab-backend.onrender.com/api`

## Database Setup

### Option 1: Use Supabase (Recommended)

1. Create a Supabase project at [supabase.com](https://supabase.com)
2. Get your database connection string
3. Set `DATABASE_URL` in backend environment variables

### Option 2: Use Render PostgreSQL

1. In Render Dashboard, click **"New +"** → **"PostgreSQL"**
2. Create a new database
3. Copy the Internal Database URL
4. Set `DATABASE_URL` in backend environment variables

### Run Database Migrations

The database schema needs to be set up. You can:

1. Connect to your database directly and run `backend/src/db/schema.sql`
2. Or use a database migration tool
3. Or create the tables manually using the SQL schema file

## Environment Variables Reference

### Backend Required Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `PORT` | Server port (Render sets this automatically) | `10000` |
| `NODE_ENV` | Environment mode | `production` |
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://...` |
| `JWT_SECRET` | Secret for JWT tokens (CHANGE THIS!) | Random 32+ char string |
| `CORS_ORIGIN` | Allowed frontend origin | `https://kab-frontend.onrender.com` |

### Backend Optional Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `JWT_EXPIRES_IN` | JWT token expiration | `7d` |
| `GEMINI_API_KEY` | Google Gemini API key | - |
| `LEONARDO_API_KEY` | Leonardo AI API key | - |
| `RATE_LIMIT_WINDOW_MS` | Rate limit window | `900000` |
| `RATE_LIMIT_MAX_REQUESTS` | Max requests per window | `100` |

### Frontend Required Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_API_URL` | Backend API URL | `https://kab-backend.onrender.com/api` |

### Frontend Optional Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_GOOGLE_API_KEY` | Google API key for Drive | - |
| `VITE_GOOGLE_CLIENT_ID` | Google OAuth client ID | - |

## Security Checklist

- [ ] Change `JWT_SECRET` to a strong random string (32+ characters)
- [ ] Use environment variables for all secrets (never commit to Git)
- [ ] Enable HTTPS (automatic on Render)
- [ ] Configure CORS to only allow your frontend domain
- [ ] Set `NODE_ENV=production` in production
- [ ] Use strong database passwords
- [ ] Keep API keys secure and rotate them periodically

## Testing Deployment

### 1. Backend Health Check

Visit: `https://your-backend-url.onrender.com/health`

Should return:
```json
{
  "status": "ok",
  "timestamp": "2025-12-10T..."
}
```

### 2. API Documentation

Visit: `https://your-backend-url.onrender.com/docs`

FastAPI auto-generated Swagger documentation.

### 3. Frontend

1. Visit your frontend URL
2. Try registering a new user
3. Create a project
4. Test AI Designer features

## Troubleshooting

### Backend Issues

**Problem**: Service fails to start
- Check Render logs for errors
- Verify `requirements.txt` is correct
- Ensure `main.py` is in the `backend` directory
- Check that all environment variables are set

**Problem**: Database connection fails
- Verify `DATABASE_URL` is correct
- Check if database is accessible from Render
- Ensure database tables are created (run migrations)

**Problem**: CORS errors
- Verify `CORS_ORIGIN` matches your frontend URL exactly
- Check that frontend URL doesn't have trailing slash
- Ensure backend allows your frontend origin

### Frontend Issues

**Problem**: API calls fail
- Verify `VITE_API_URL` is correct (should end with `/api`)
- Check browser console for CORS errors
- Ensure backend CORS is configured correctly

**Problem**: Build fails
- Check Node.js version compatibility
- Verify all dependencies in `package.json`
- Check build logs for specific errors

### Database Issues

**Problem**: Tables don't exist
- Run the schema SQL manually: `backend/src/db/schema.sql`
- Or use a migration tool
- Verify connection string format

**Problem**: Connection timeout
- Check if database allows connections from Render IPs
- Verify connection string is correct
- For Supabase, check if IP whitelist is configured

## Render URLs

After deployment, you'll get URLs like:
- Backend: `https://kab-backend.onrender.com`
- Frontend: `https://kab-frontend.onrender.com`

**Important**: Free tier services on Render spin down after 15 minutes of inactivity. First request may take 30-60 seconds to wake up.

## Continuous Deployment

Render automatically deploys when you push to your connected branch (usually `main` or `master`).

To disable auto-deploy:
1. Go to service settings
2. Uncheck "Auto-Deploy"

## Monitoring

- **Logs**: View in Render Dashboard → Your Service → Logs
- **Metrics**: Available in Render Dashboard for paid plans
- **Health Checks**: Configure in service settings

## Support

- Render Documentation: https://render.com/docs
- Render Status: https://status.render.com
- Application Logs: Render Dashboard → Logs

## Notes

- Free tier has limitations (sleep after inactivity, slower cold starts)
- For production, consider upgrading to a paid plan
- Always test thoroughly after deployment
- Keep environment variables secure
- Regularly update dependencies for security patches
