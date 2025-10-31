# MERN Unsplash Search with OAuth

A full-stack application using MongoDB, Express, React (Vite), Node.js, Passport OAuth, and Unsplash API.

## Features

- **OAuth Authentication**: Login with Google and GitHub using Passport.js
- **Image Search**: Search Unsplash images (authenticated users only)
- **Multi-Select Grid**: 4-column responsive grid with checkbox selection and counter
- **Top Searches Banner**: Displays top 5 most frequent search terms across all users
- **Search History**: Personal search history for each authenticated user
- **Real-time Updates**: Top searches and history update automatically
- **Modern UI/UX**: Dark theme, responsive layout, and polished components

## Project Structure

```
├── client/                 # React frontend (Vite)
│   ├── src/
│   │   ├── App.jsx        # Main application component
│   │   └── main.jsx       # Entry point
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── server/                 # Express backend
│   ├── routes/
│   │   ├── auth.js        # OAuth routes
│   │   └── api.js         # API endpoints
│   ├── passport/
│   │   └── index.js       # Passport strategies
│   ├── schemas/
│   │   ├── User.js        # User model
│   │   └── Search.js      # Search model
│   ├── index.js           # Server entry point
│   └── package.json
└── README.md
```

## Prerequisites

- Node.js 18+
- MongoDB Atlas account (or local MongoDB)
- Unsplash Developer account
- OAuth apps for Google, GitHub

## Setup Instructions

### 1. Clone and Install Dependencies

```bash
# Clone the repository
git clone <your-repo-url>
cd mern-unsplash-search

# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 2. Environment Configuration

Create `server/.env` with the following variables:

```env
PORT=5000
CLIENT_URL=http://localhost:5173
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/database_name?retryWrites=true&w=majority&appName=AppName
SESSION_SECRET=your-long-random-session-secret

# Unsplash API
UNSPLASH_ACCESS_KEY=your_unsplash_access_key

# OAuth Credentials (optional - configure as needed)
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
```

### 3. OAuth Provider Setup

#### Google OAuth
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized redirect URI: `http://localhost:5000/auth/google/callback`

#### GitHub OAuth
1. Go to GitHub Settings → Developer settings → OAuth Apps
2. Create new OAuth App
3. Set Authorization callback URL: `http://localhost:5000/auth/github/callback`

### 4. Unsplash API Setup
1. Go to [Unsplash Developers](https://unsplash.com/developers)
2. Create new application
3. Copy the Access Key to your `.env` file

### 5. Run the Application

```bash
# Terminal 1: Start backend server
cd server
npm run dev

# Terminal 2: Start frontend development server
cd client
npm run dev
```

Or from the project root without changing directories:

```bash
# Install dependencies
npm --prefix server install
npm --prefix client install

# Run dev servers (use two terminals)
npm --prefix server run dev
npm --prefix client run dev
```

The application will be available at:
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000

## API Endpoints

### Authentication
- `GET /auth/me` - Get current user info
- `POST /auth/logout` - Logout user
- `GET /auth/google` - Google OAuth login
- `GET /auth/github` - GitHub OAuth login

### Search & Data
- `GET /api/top-searches` - Get top 5 search terms across all users
- `POST /api/search` - Search Unsplash images (requires authentication)
- `GET /api/history` - Get user's search history (requires authentication)

## Technologies Used

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database (via Mongoose)
- **Passport.js** - Authentication middleware
- **Express Session** - Session management
- **Axios** - HTTP client for Unsplash API

### Frontend
- **React** - UI library
- **Vite** - Build tool and dev server
- **Axios** - HTTP client
- **React Router DOM** - Client-side routing

### Authentication Providers
- **Google OAuth 2.0**
- **GitHub OAuth 2.0**

## Features Implemented

✅ **Authentication**
- OAuth login with Google, GitHub
- Session-based authentication
- Protected routes (search and history require login)

✅ **Search Functionality**
- Unsplash API integration
- Search term storage in MongoDB
- 4-column responsive grid layout
- Image multi-select with counter

✅ **Top Searches Banner**
- Real-time aggregation of search terms
- Top 5 most frequent searches display
- Auto-refresh after new searches

✅ **User Search History**
- Personal search history per user
- Timestamp tracking
- Recent searches display

✅ **UI/UX**
- Clean, responsive design
- Multi-select functionality
- Real-time counters
- Error handling (including image fallback and API timeouts)

## Notes

- Search is restricted to authenticated users by design.
- Top searches aggregate terms from logged-in users' history.
- In development, the frontend proxies `/api` and `/auth` to the backend via Vite.

## Development Notes

- Sessions are stored in MongoDB using `connect-mongo`
- CORS is configured for development with credentials
- All API requests include credentials for session management

## License

This project is for educational purposes. Please ensure you comply with Unsplash's API terms of service and OAuth provider policies.