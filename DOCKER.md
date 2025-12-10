# Docker Setup Guide

Complete guide for running KABS 3D AI Design Tool with Docker.

## Prerequisites

- Docker Desktop installed (or Docker + Docker Compose)
- At least 4GB RAM available
- Ports 80, 8000, and 5432 available

## Quick Start

1. **Clone the repository:**
   ```bash
   git clone https://github.com/RahulSGosavi/KABS-Editor-suit.git
   cd KABS-Editor-suit
   ```

2. **Create environment file:**
   ```bash
   cp .env.example .env
   ```

3. **Edit `.env` file:**
   ```env
   # Database
   POSTGRES_USER=kabuser
   POSTGRES_PASSWORD=your-secure-password-here
   POSTGRES_DB=kabdb

   # Backend
   JWT_SECRET=your-very-long-random-secret-key-minimum-32-characters
   JWT_EXPIRES_IN=7d
   CORS_ORIGIN=http://localhost
   NODE_ENV=production

   # API Keys (get these from respective services)
   GEMINI_API_KEY=your-gemini-api-key
   LEONARDO_API_KEY=your-leonardo-api-key
   VITE_GOOGLE_API_KEY=your-google-api-key
   VITE_GOOGLE_CLIENT_ID=your-google-client-id

   # Frontend
   VITE_API_URL=http://localhost:8000
   ```

4. **Start all services:**
   ```bash
   docker-compose up -d
   ```

5. **Wait for services to be ready** (first startup may take 2-3 minutes):
   ```bash
   docker-compose logs -f
   ```
   Press `Ctrl+C` to stop watching logs.

6. **Access the application:**
   - Frontend: http://localhost
   - Backend API: http://localhost:8000
   - API Docs: http://localhost:8000/docs

## Docker Commands

### Start Services
```bash
# Start in background
docker-compose up -d

# Start with logs visible
docker-compose up

# Rebuild and start
docker-compose up -d --build
```

### Stop Services
```bash
# Stop services (keeps data)
docker-compose stop

# Stop and remove containers
docker-compose down

# Stop, remove containers, and delete volumes (fresh start)
docker-compose down -v
```

### View Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f db
```

### Execute Commands
```bash
# Run migration manually
docker-compose exec backend python -m app.db.migrate

# Access database
docker-compose exec db psql -U kabuser -d kabdb

# Access backend shell
docker-compose exec backend bash

# Access frontend container
docker-compose exec frontend sh
```

## Service Details

### PostgreSQL Database
- **Container**: `kab-db`
- **Port**: `5432`
- **Data**: Persisted in Docker volume `postgres_data`
- **Credentials**: Set in `.env` file

### Backend API
- **Container**: `kab-backend`
- **Port**: `8000`
- **Framework**: FastAPI
- **Auto-migrations**: Runs on startup
- **Health Check**: http://localhost:8000/health

### Frontend
- **Container**: `kab-frontend`
- **Port**: `80`
- **Server**: Nginx
- **Build**: Multi-stage Docker build
- **Assets**: Optimized and cached

## Troubleshooting

### Database Connection Issues

If backend can't connect to database:
```bash
# Check database is running
docker-compose ps

# Check database logs
docker-compose logs db

# Restart database
docker-compose restart db
```

### Port Already in Use

If ports 80, 8000, or 5432 are already in use:
1. Edit `docker-compose.yml` to change port mappings
2. Update `VITE_API_URL` in `.env` if changing backend port
3. Rebuild: `docker-compose up -d --build`

### Build Failures

If build fails:
```bash
# Clean build (no cache)
docker-compose build --no-cache

# Check build logs
docker-compose build --progress=plain
```

### Database Migrations

If migrations fail:
```bash
# Run migrations manually
docker-compose exec backend python -m app.db.migrate

# Check database schema
docker-compose exec db psql -U kabuser -d kabdb -c "\dt"
```

### Frontend Not Loading

1. Check frontend logs: `docker-compose logs frontend`
2. Verify build completed: `docker-compose exec frontend ls -la /usr/share/nginx/html`
3. Check Nginx config: `docker-compose exec frontend nginx -t`
4. Rebuild frontend: `docker-compose up -d --build frontend`

## Production Considerations

### Security
1. **Change default passwords** in `.env`
2. **Use strong JWT_SECRET** (minimum 32 characters)
3. **Set proper CORS_ORIGIN** for your domain
4. **Use secrets management** (Docker secrets, env files not in git)

### Performance
1. **Increase resources** in Docker Desktop settings
2. **Use production database** (managed PostgreSQL service)
3. **Enable caching** in Nginx (already configured)
4. **Use CDN** for static assets

### Monitoring
- Backend health: `curl http://localhost:8000/health`
- Database: `docker-compose exec db pg_isready`
- Container stats: `docker stats`

## Backup Database

```bash
# Backup
docker-compose exec db pg_dump -U kabuser kabdb > backup.sql

# Restore
docker-compose exec -T db psql -U kabuser kabdb < backup.sql
```

## Clean Slate

To completely reset everything:
```bash
# Stop and remove everything
docker-compose down -v

# Remove images
docker-compose down --rmi all

# Remove volumes
docker volume prune

# Start fresh
docker-compose up -d --build
```

## Development vs Production

For development, you may want to:
- Mount source code as volumes for hot reload
- Use different environment variables
- Enable debug logging

Edit `docker-compose.yml` to add volumes:
```yaml
backend:
  volumes:
    - ./backend:/app
    - /app/__pycache__  # Exclude cache
```

For production:
- Remove volume mounts
- Use optimized builds
- Enable all security features
- Use production database

## Support

For issues:
1. Check logs: `docker-compose logs`
2. Check container status: `docker-compose ps`
3. Verify environment variables: `docker-compose config`
4. Review documentation in project README

