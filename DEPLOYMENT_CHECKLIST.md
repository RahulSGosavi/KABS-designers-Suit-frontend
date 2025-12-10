# Deployment Checklist for Render

## Pre-Deployment

- [ ] Code pushed to GitHub repository
- [ ] Database created (Supabase or Render PostgreSQL)
- [ ] Database schema created (run `backend/src/db/schema.sql`)
- [ ] JWT_SECRET generated (32+ character random string)
- [ ] All API keys ready (Leonardo AI, Gemini, Google Drive - optional)

## Files Created for Deployment

✅ `render.yaml` - Blueprint configuration
✅ `backend/Procfile` - Process file for Python
✅ `backend/runtime.txt` - Python version specification
✅ `DEPLOYMENT.md` - Full deployment guide
✅ `README_DEPLOYMENT.md` - Quick reference

## Environment Variables to Set

### Backend (Required)
- [ ] `DATABASE_URL` - PostgreSQL connection string
- [ ] `JWT_SECRET` - Strong random secret (32+ chars)
- [ ] `CORS_ORIGIN` - Frontend URL (set after frontend deploys)

### Backend (Optional)
- [ ] `GEMINI_API_KEY` - For AI features
- [ ] `LEONARDO_API_KEY` - For image generation
- [ ] `NODE_ENV=production` - Already in render.yaml

### Frontend (Required)
- [ ] `VITE_API_URL` - Backend URL ending with `/api`

### Frontend (Optional)
- [ ] `VITE_GOOGLE_API_KEY` - For Google Drive
- [ ] `VITE_GOOGLE_CLIENT_ID` - For Google Drive

## Deployment Steps

1. [ ] Deploy backend using render.yaml or manually
2. [ ] Wait for backend to be healthy
3. [ ] Deploy frontend
4. [ ] Update backend `CORS_ORIGIN` with frontend URL
5. [ ] Update frontend `VITE_API_URL` with backend URL
6. [ ] Test health endpoint: `https://backend.onrender.com/health`
7. [ ] Test frontend loads correctly
8. [ ] Test user registration
9. [ ] Test project creation
10. [ ] Test AI Designer features

## Post-Deployment

- [ ] Verify HTTPS is working (automatic on Render)
- [ ] Test all major features
- [ ] Check error logs for any issues
- [ ] Monitor first few requests for errors
- [ ] Update any hardcoded URLs if needed

## Quick Commands

### Generate JWT Secret:
```bash
# Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Python
python -c "import secrets; print(secrets.token_urlsafe(32))"

# Online
https://randomkeygen.com/
```

### Test Backend Health:
```bash
curl https://your-backend.onrender.com/health
```

### Check Logs:
- Render Dashboard → Your Service → Logs

## Troubleshooting

If deployment fails:
1. Check Render logs
2. Verify all env vars are set
3. Check build commands are correct
4. Verify file paths match
5. Check database connectivity

## Notes

- Free tier services sleep after 15 min of inactivity
- First request after sleep takes 30-60 seconds
- Consider paid plan for production
- Keep environment variables secure
- Never commit secrets to Git

