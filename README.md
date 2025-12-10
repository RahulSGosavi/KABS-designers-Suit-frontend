# KABS 3D AI Design Tool

A comprehensive 3D design tool with AI-powered features for creating kitchen and bathroom designs. Built with React, TypeScript, Three.js, and FastAPI.

## Features

- **AI Designer**: Generate design variations using AI (Leonardo API)
  - AI Drawings with prompt-based generation
  - AI Suggestions
  - Pricing AI integration
- **3D Designer**: Interactive 3D floor plan creation and visualization
- **Interior Designer**: Furniture placement and room design
- **Planner5D Integration**: Advanced planning and cost estimation
- **Project Management**: Save, organize, and manage multiple design projects
- **Export Options**: Export designs as PDF or save to Google Drive

## Tech Stack

### Frontend
- React 19.2
- TypeScript
- Vite
- Tailwind CSS
- Three.js / React Three Fiber
- Zustand (State Management)
- Konva (2D Canvas)

### Backend
- FastAPI (Python)
- PostgreSQL
- JWT Authentication
- Leonardo AI Integration
- Google Drive API Integration

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Python 3.9+
- PostgreSQL database
- Environment variables configured (see `env.example`)

### Installation

1. Clone the repository:
```bash
git clone https://github.com/RahulSGosavi/KABS-Editor-suit.git
cd KABS-Editor-suit
```

2. Install frontend dependencies:
```bash
npm install
```

3. Install backend dependencies:
```bash
cd backend
pip install -r requirements.txt
```

4. Set up environment variables:
   - Copy `env.example` to `.env` in the root directory
   - Copy `backend/env.sample` to `backend/.env`
   - Fill in all required values

5. Set up the database:
```bash
cd backend
python -m app.db.migrate
```

6. Start the development servers:

Frontend:
```bash
npm run dev
```

Backend:
```bash
cd backend
uvicorn main:app --reload
```

## Project Structure

```
├── backend/              # FastAPI backend
│   ├── app/             # Application code
│   │   ├── routers/     # API routes
│   │   ├── middleware/  # Auth & error handling
│   │   ├── config/      # Configuration
│   │   └── db/          # Database migrations
│   ├── main.py          # FastAPI application entry
│   └── requirements.txt # Python dependencies
├── src/                 # React frontend
│   ├── components/      # React components
│   │   ├── AIDesigner/  # AI Designer components
│   │   ├── NewAIDesigner/ # New AI Designer UI
│   │   ├── 3DDesigner/  # 3D design components
│   │   └── ...
│   ├── services/        # API services
│   ├── state/           # Zustand stores
│   └── types/           # TypeScript types
├── docker-compose.yml   # Docker Compose configuration
├── Dockerfile           # Frontend Dockerfile
├── nginx.conf           # Nginx configuration
├── render.yaml          # Render deployment config
└── package.json         # Node dependencies
```

## Docker Deployment

The easiest way to run the full stack is using Docker Compose:

### Prerequisites
- Docker and Docker Compose installed
- Environment variables configured

### Quick Start with Docker

1. **Create environment file:**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration (API keys, secrets, etc.)
   ```

2. **Start all services:**
   ```bash
   docker-compose up -d
   ```

3. **View logs:**
   ```bash
   docker-compose logs -f
   ```

4. **Stop services:**
   ```bash
   docker-compose down
   ```

5. **Stop and remove all data (fresh start):**
   ```bash
   docker-compose down -v
   ```

### Access the Application

- **Frontend**: http://localhost
- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/docs
- **Database**: localhost:5432

### Docker Services

The `docker-compose.yml` includes:
- **PostgreSQL Database**: Persistent data storage
- **Backend API**: FastAPI application with auto-migrations
- **Frontend**: React app served via Nginx

### Environment Variables

Create a `.env` file in the root directory with:
```env
POSTGRES_USER=kabuser
POSTGRES_PASSWORD=your-secure-password
POSTGRES_DB=kabdb
JWT_SECRET=your-very-long-random-secret-key-minimum-32-characters
CORS_ORIGIN=http://localhost
VITE_API_URL=http://localhost:8000
LEONARDO_API_KEY=your-leonardo-key
GEMINI_API_KEY=your-gemini-key
VITE_GOOGLE_API_KEY=your-google-api-key
VITE_GOOGLE_CLIENT_ID=your-google-client-id
```

## Cloud Deployment

This project is also configured for deployment on Render. See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed deployment instructions.

### Quick Deploy to Render

1. Push your code to GitHub
2. Connect your repository to Render
3. Render will automatically detect `render.yaml`
4. Configure environment variables
5. Deploy!

For more details, see:
- [DEPLOYMENT.md](DEPLOYMENT.md) - Full deployment guide
- [RENDER_DEPLOYMENT.md](RENDER_DEPLOYMENT.md) - Render-specific instructions
- [DEPLOYMENT_CHECKLIST.md](DEPLOYMENT_CHECKLIST.md) - Pre-deployment checklist

## Environment Variables

### Frontend (.env)
- `VITE_API_URL` - Backend API URL
- `VITE_GOOGLE_API_KEY` - Google API Key
- `VITE_GOOGLE_CLIENT_ID` - Google OAuth Client ID

### Backend (backend/.env)
- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` - Secret key for JWT tokens
- `LEONARDO_API_KEY` - Leonardo AI API key
- `CORS_ORIGIN` - Allowed CORS origins
- `PORT` - Server port (default: 8000)

See `env.example` and `backend/env.sample` for full lists.

## Available Scripts

### Frontend
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run typecheck` - Type check TypeScript

### Backend
- `cd backend && uvicorn main:app --reload` - Start development server
- `cd backend && python -m app.db.migrate` - Run database migrations

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is proprietary software. All rights reserved.

## Support

For issues and questions, please open an issue on GitHub.

## Acknowledgments

- Leonardo AI for image generation
- Three.js for 3D rendering
- React Three Fiber for React integration
- Render for hosting infrastructure
