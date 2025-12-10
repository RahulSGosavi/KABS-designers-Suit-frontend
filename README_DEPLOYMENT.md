# Quick Deployment Checklist

## Before Deploying

- [ ] Push code to GitHub
- [ ] Have database ready (Supabase or Render PostgreSQL)
- [ ] Prepare environment variables (see below)

## Deployment Steps

### 1. Deploy Backend (FastAPI)

1. Go to [Render Dashboard](https://dashboard.render.com/)
2. **New +** → **Web Service**
3. Connect GitHub repo
4. Settings:
   - Root Directory: `backend`
   - Build: `pip install -r requirements.txt`
   - Start: `uvicorn main:app --host 0.0.0.0 --port $PORT --workers 1`
   - Python Version: 3.11

5. **Environment Variables**:
```env
DATABASE_URL=your-database-url
JWT_SECRET=your-random-secret-32-chars-min
CORS_ORIGIN=https://kab-frontend.onrender.com
```

6. Save and deploy

### 2. Deploy Frontend (React)

1. **New +** → **Static Site**
2. Connect same GitHub repo
3. Settings:
   - Build: `npm install && npm run build`
   - Publish: `dist`

4. **Environment Variable**:
```env
VITE_API_URL=https://kab-backend.onrender.com/api
```

5. Save and deploy

### 3. Update CORS

1. Get frontend URL from Render
2. Update backend `CORS_ORIGIN` to frontend URL
3. Backend will auto-redeploy

## Generate JWT Secret

Run this command to generate a secure JWT secret:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Or use: https://randomkeygen.com/

## Test Deployment

1. Backend health: `https://your-backend.onrender.com/health`
2. Frontend: Visit your frontend URL
3. Register and create a project

## Common Issues

**CORS errors**: Make sure `CORS_ORIGIN` in backend matches frontend URL exactly

**API not found**: Make sure `VITE_API_URL` ends with `/api`

**Database errors**: Verify `DATABASE_URL` format and that tables exist

## Full Documentation

See `DEPLOYMENT.md` for detailed instructions.

