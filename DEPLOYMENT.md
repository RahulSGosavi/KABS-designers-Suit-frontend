# Deployment Guide - KABS 3D AI Design Tool

This document provides step-by-step instructions for deploying the application to Render.

## Prerequisites

- GitHub account with the repository pushed
- Render account (free tier works)
- Database (Supabase PostgreSQL or Render PostgreSQL)
- API keys for AI services (optional but recommended)

## Quick Deployment (Recommended)

### Using Render Blueprint

1. Go to [Render Dashboard](https://dashboard.render.com/)
2. Click **"New +"** → **"Blueprint"**
3. Connect your GitHub repository
4. Render will automatically detect `render.yaml`
5. Review the services and click **"Apply"**
6. Configure environment variables (see below)
7. Click **"Create Web Service"** and **"Create Static Site"**

## Manual Deployment Steps

### Step 1: Deploy Backend

1. In Render Dashboard: **"New +"** → **"Web Service"**
2. Connect GitHub repository
3. Configure:
   - **Name**: `kab-backend`
   - **Root Directory**: `backend`
   - **Environment**: `Python 3`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT --workers 1`
   - **Plan**: Free

4. **Set Environment Variables**:

```env
PORT=10000
NODE_ENV=production
DATABASE_URL=postgresql://user:password@host:port/dbname
JWT_SECRET=your-very-long-random-secret-key-minimum-32-characters
JWT_EXPIRES_IN=7d
CORS_ORIGIN=https://kab-frontend.onrender.com
```

5. Click **"Create Web Service"**
6. Wait for deployment to complete
7. Note your backend URL (e.g., `https://kab-backend.onrender.com`)

### Step 2: Deploy Frontend

1. In Render Dashboard: **"New +"** → **"Static Site"**
2. Connect GitHub repository
3. Configure:
   - **Name**: `kab-frontend`
   - **Build Command**: `npm install && npm run build`
   - **Publish Directory**: `dist`
   - **Plan**: Free

4. **Set Environment Variables**:

```env
VITE_API_URL=https://kab-backend.onrender.com/api
```

5. Click **"Create Static Site"**
6. Wait for deployment to complete
7. Note your frontend URL (e.g., `https://kab-frontend.onrender.com`)

### Step 3: Update CORS in Backend

1. Go back to Backend service
2. Open **Environment** tab
3. Update `CORS_ORIGIN` to match your frontend URL:
   ```
   CORS_ORIGIN=https://kab-frontend.onrender.com
   ```
4. Save changes (will trigger redeploy)

## Environment Variables

### Backend Required

| Variable | Description | How to Get |
|----------|-------------|------------|
| `DATABASE_URL` | PostgreSQL connection string | From Supabase or Render PostgreSQL |
| `JWT_SECRET` | Secret for JWT tokens | Generate random 32+ char string |
| `CORS_ORIGIN` | Frontend URL | Your Render frontend URL |

### Backend Optional (for AI features)

| Variable | Description |
|----------|-------------|
| `GEMINI_API_KEY` | Google Gemini API key |
| `LEONARDO_API_KEY` | Leonardo AI API key |

### Frontend Required

| Variable | Description |
|----------|-------------|
| `VITE_API_URL` | Backend API URL (must end with `/api`) |

### Frontend Optional

| Variable | Description |
|----------|-------------|
| `VITE_GOOGLE_API_KEY` | For Google Drive integration |
| `VITE_GOOGLE_CLIENT_ID` | For Google Drive integration |

## Database Setup

### Using Supabase (Recommended)

1. Create account at [supabase.com](https://supabase.com)
2. Create new project
3. Go to Settings → Database
4. Copy Connection String (URI format)
5. Use as `DATABASE_URL`

### Database Schema

After setting up database, run the schema:

1. Connect to your database
2. Run SQL from `backend/src/db/schema.sql`
3. Or use a database client like pgAdmin

## Testing Deployment

1. **Backend Health**: Visit `https://your-backend.onrender.com/health`
2. **Backend Docs**: Visit `https://your-backend.onrender.com/docs`
3. **Frontend**: Visit your frontend URL
4. **Test Flow**: Register → Login → Create Project → Use AI Designer

## Troubleshooting

### Backend won't start
- Check logs in Render Dashboard
- Verify `requirements.txt` is correct
- Ensure `main.py` exists in `backend/` directory
- Check all required env vars are set

### Frontend can't connect to backend
- Verify `VITE_API_URL` ends with `/api`
- Check backend CORS_ORIGIN includes frontend URL
- Check browser console for errors
- Verify backend is running (check health endpoint)

### Database connection fails
- Verify DATABASE_URL format: `postgresql://user:pass@host:port/db`
- Check database allows external connections
- For Supabase: Check connection pooling settings
- Verify database tables exist

## Production Checklist

- [ ] Changed JWT_SECRET to strong random value
- [ ] Set NODE_ENV=production
- [ ] Configured CORS_ORIGIN correctly
- [ ] Database is set up and accessible
- [ ] All environment variables are set
- [ ] Tested registration and login
- [ ] Tested AI Designer features
- [ ] Verified HTTPS is working (automatic on Render)
- [ ] Checked error logs for issues

## Performance Tips

- Free tier services sleep after 15 min inactivity
- First request may take 30-60 seconds to wake up
- Consider paid plan for production use
- Enable auto-scaling if needed

## Support

For issues:
1. Check Render logs in Dashboard
2. Check browser console for frontend errors
3. Verify all environment variables
4. Test API endpoints directly using `/docs`

