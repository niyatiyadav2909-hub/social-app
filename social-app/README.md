# SocialSpark ✨ — Mini Social Post App

A full-stack social media application built with React.js, Node.js/Express, and MongoDB.

## Features

- 🔐 **Authentication** — Signup/Login with JWT tokens
- 📝 **Create Posts** — Text, image, or both
- 📰 **Public Feed** — All posts from all users, newest first
- ❤️ **Like/Unlike** — Toggle likes with real-time UI update
- 💬 **Comments** — Add/delete comments with instant updates
- 📄 **Pagination** — Efficient "Load More" pagination
- 📱 **Responsive** — Works on mobile and desktop

---

## Tech Stack

| Layer     | Technology                          |
|-----------|-------------------------------------|
| Frontend  | React.js + Material UI (MUI)        |
| Backend   | Node.js + Express.js                |
| Database  | MongoDB Atlas (2 collections only)  |
| Images    | Cloudinary                          |
| Auth      | JWT (JSON Web Tokens)               |
| Deploy FE | Vercel / Netlify                    |
| Deploy BE | Render                              |

---

## Project Structure

```
social-app/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.js        # MongoDB connection
│   │   │   └── cloudinary.js      # Cloudinary + Multer setup
│   │   ├── middleware/
│   │   │   └── auth.js            # JWT protect middleware
│   │   ├── models/
│   │   │   ├── User.js            # Users collection
│   │   │   └── Post.js            # Posts collection
│   │   ├── routes/
│   │   │   ├── auth.js            # /api/auth/*
│   │   │   └── posts.js           # /api/posts/*
│   │   └── index.js               # Express app entry
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── Navbar.js          # Top navigation bar
    │   │   ├── CreatePost.js      # Post creation form
    │   │   └── PostCard.js        # Individual post with like/comment
    │   ├── context/
    │   │   └── AuthContext.js     # Global auth state
    │   ├── pages/
    │   │   ├── Feed.js            # Main feed page
    │   │   ├── Login.js           # Login page
    │   │   └── Signup.js          # Signup page
    │   ├── utils/
    │   │   └── api.js             # Axios instance + all API calls
    │   ├── App.js                 # Routes + Theme
    │   └── index.js
    ├── .env.example
    └── package.json
```

---

## MongoDB Collections (Only 2)

### `users`
```json
{
  "_id": "ObjectId",
  "username": "string (unique)",
  "email": "string (unique)",
  "password": "string (hashed)",
  "avatar": "string (URL)",
  "bio": "string",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

### `posts`
```json
{
  "_id": "ObjectId",
  "author": "ObjectId (ref: User)",
  "text": "string",
  "image": "string (Cloudinary URL)",
  "likes": [{ "user": "ObjectId", "username": "string" }],
  "comments": [{ "user": "ObjectId", "username": "string", "text": "string", "createdAt": "Date" }],
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

---

## Local Setup

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (free tier)
- Cloudinary account (free tier)

### 1. Clone the repo
```bash
git clone https://github.com/YOUR_USERNAME/social-app.git
cd social-app
```

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Fill in your .env values (see below)
npm run dev
```

Backend runs on `http://localhost:5000`

### 3. Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env
# Set REACT_APP_API_URL=http://localhost:5000/api
npm start
```

Frontend runs on `http://localhost:3000`

### Environment Variables (Backend `.env`)

```
PORT=5000
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/social-app
JWT_SECRET=your_random_long_secret_string
JWT_EXPIRES_IN=7d
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
FRONTEND_URL=http://localhost:3000
```

---

## API Endpoints

### Auth
| Method | Endpoint         | Description        | Auth |
|--------|------------------|--------------------|------|
| POST   | /api/auth/signup | Register user      | No   |
| POST   | /api/auth/login  | Login user         | No   |
| GET    | /api/auth/me     | Get current user   | Yes  |

### Posts
| Method | Endpoint                              | Description          | Auth |
|--------|---------------------------------------|----------------------|------|
| GET    | /api/posts?page=1&limit=10            | Get feed (paginated) | No   |
| POST   | /api/posts                            | Create post          | Yes  |
| DELETE | /api/posts/:id                        | Delete own post      | Yes  |
| PUT    | /api/posts/:id/like                   | Like/unlike post     | Yes  |
| POST   | /api/posts/:id/comment                | Add comment          | Yes  |
| DELETE | /api/posts/:postId/comment/:commentId | Delete comment       | Yes  |

---

## Deployment

### Backend → Render
1. Push code to GitHub
2. Go to [render.com](https://render.com) → New Web Service
3. Connect your repo, set Root Directory to `backend`
4. Add all environment variables from `.env`
5. Deploy — copy the live URL

### Frontend → Vercel
1. Go to [vercel.com](https://vercel.com) → New Project
2. Import your repo, set Root Directory to `frontend`
3. Add environment variable: `REACT_APP_API_URL=https://your-render-url.onrender.com/api`
4. Deploy

### Database → MongoDB Atlas
1. Create free cluster at [cloud.mongodb.com](https://cloud.mongodb.com)
2. Create a database user
3. Whitelist all IPs (0.0.0.0/0) for Render
4. Copy the connection string to `MONGODB_URI`

---

## Submission Checklist
- [x] GitHub public repo with separate frontend/backend folders
- [x] MongoDB Atlas (cloud database)
- [x] Backend deployed on Render
- [x] Frontend deployed on Vercel/Netlify
- [x] Signup → Login → Create Post → View Feed flow
- [x] Like/unlike with instant UI update
- [x] Comments with count display
- [x] Usernames saved for likes and comments
- [x] Only 2 MongoDB collections (users, posts)
- [x] Pagination on feed
- [x] Responsive design

---

Built with ❤️ for 3W Full Stack Internship Assignment
