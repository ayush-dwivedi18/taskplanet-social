# TaskPlanet Social — Mini Social Post Application

A clean, modern, mobile-first full-stack social post application built for the **3W – Full Stack Internship Assignment (Task 1)**, inspired by the **Social Page** in the TaskPlanet app.

Users can sign up, log in, publish **text**, **image**, or **text + image** posts, explore the public feed, search/filter posts, like and comment with **instant optimistic UI updates**, and inspect the exact usernames of everyone who liked or commented.

---

## Features

- **Account Creation & Auth**
  - Signup and login with email and password (plus unique username).
  - Passwords hashed with `bcryptjs` and stateless JWT authentication (`Authorization: Bearer <token>`).
  - Session restore on page reload via `GET /api/auth/me` and editable profile bio (`PATCH /api/auth/me`).
- **Flexible Post Creation**
  - Publish **text only**, **image only**, or **both** — neither field is mandatory individually (at least one is required).
  - Supports **image file upload** (drag-and-drop or file picker with automatic client-side Canvas compression) **and** **image URL paste**.
  - Images are stored as validated base64 data URIs or `http(s)` URLs directly inside the `posts` document so uploads persist cleanly on Render's ephemeral disk without creating extra GridFS collections.
  - Also accepts standard `multipart/form-data` image uploads via `multer` on `POST /api/posts`.
- **Public Social Feed**
  - Visible to all visitors (guests can browse freely and are prompted smoothly to sign in when creating, liking, or commenting).
  - Displays `@username`, avatar, relative timestamp, text/image (with click-to-zoom lightbox), **total likes**, **total comments**, **liked-by username summary + modal**, and **expandable comments**.
- **Instant Like & Comment Interactions**
  - Atomic MongoDB like toggle (`$push` / `$pull`) preventing duplicate likes even on rapid double-clicks.
  - Comment creation and deletion (by comment author or post author).
  - **Every like and comment saves the user's `username`** directly inside the post document.
  - **Optimistic UI updates** reflect likes and comments instantly in the browser and roll back cleanly if a request fails.
- **Bonus Polish**
  - Responsive mobile-first UI inspired by TaskPlanet's bottom navigation bar (Feed, Popular, `+` Create, Mine, Profile) + 3-column desktop layout with live Community Pulse & Top Voices widgets.
  - Efficient **cursor-based pagination** (composite `{ createdAt, _id }` cursor backed by a compound index) for chronological feeds (`Latest`, `Photos`, `My Posts`, `Liked`), and **page-based aggregation** for `Most Liked`.
  - Infinite scroll trigger (`IntersectionObserver`) with explicit **Load More** fallback button.
  - Debounced search across post text and usernames + creator filter chips.
  - Styled with **Material UI (MUI v6)** + pure custom CSS variables (**no TailwindCSS**).

---

## Strictly Two MongoDB Collections

| Collection | Model | Purpose |
| --- | --- | --- |
| `users` | [`backend/src/models/User.js`](backend/src/models/User.js) | User accounts (`username`, `email`, hashed `password`, `bio`, timestamps) |
| `posts` | [`backend/src/models/Post.js`](backend/src/models/Post.js) | Posts (`author`, `username`, `text`, `image`, embedded `likes[]` with `username`, embedded `comments[]` with `username`, timestamps) |

You can confirm the active collections at any time via `GET /api/health`.

---

## Tech Stack

- **Frontend:** React 18, Vite, React Router v7, Material UI (MUI v6), Axios, Pure CSS (no TailwindCSS)
- **Backend:** Node.js, Express, Mongoose 9, JWT, bcryptjs, Multer 2, Helmet, CORS, express-rate-limit, Morgan
- **Database:** MongoDB / MongoDB Atlas (strictly `users` & `posts` collections)

---

## Project Structure

```text
mini-social-post-app/
├── backend/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── server.js
│       ├── app.js
│       ├── config/db.js
│       ├── models/
│       │   ├── User.js
│       │   └── Post.js
│       ├── middleware/
│       │   ├── auth.js
│       │   ├── upload.js
│       │   └── errorHandler.js
│       ├── controllers/
│       │   ├── authController.js
│       │   └── postController.js
│       ├── routes/
│       │   ├── authRoutes.js
│       │   └── postRoutes.js
│       └── utils/
│           ├── jwt.js
│           ├── validation.js
│           └── serializePost.js
├── frontend/
│   ├── .env.example
│   ├── index.html
│   ├── vite.config.js
│   ├── vercel.json
│   ├── netlify.toml
│   ├── package.json
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── theme.js
│       ├── styles/app.css
│       ├── api/
│       ├── context/
│       ├── hooks/
│       ├── utils/
│       ├── components/
│       │   ├── common/
│       │   ├── layout/
│       │   └── posts/
│       └── pages/
│           ├── FeedPage.jsx
│           ├── LoginPage.jsx
│           ├── SignupPage.jsx
│           └── ProfilePage.jsx
├── render.yaml
└── README.md
```

---

## Local Development Setup

### Prerequisites
- Node.js `>= 18`
- A local MongoDB server **or** a free MongoDB Atlas cluster URI

### 1. Start the Backend
```bash
cd backend
cp .env.example .env
# Edit .env with your MONGODB_URI and a strong JWT_SECRET
npm install
npm run dev
```
The API runs at `http://localhost:5000` (health check: `http://localhost:5000/api/health`).

### 2. Start the Frontend
```bash
cd frontend
cp .env.example .env
# Keep VITE_API_URL=http://localhost:5000/api for local dev (or rely on the Vite /api proxy)
npm install
npm run dev
```
The app opens at `http://localhost:5173`.

---

## API Reference

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Server health, DB status, and active collection names |
| `POST` | `/api/auth/signup` | Public | Create user account (`username`, `email`, `password`) |
| `POST` | `/api/auth/login` | Public | Log in with `email` and `password` |
| `GET` | `/api/auth/me` | Required | Fetch current authenticated user profile |
| `PATCH` | `/api/auth/me` | Required | Update current user's short bio |
| `GET` | `/api/posts` | Optional | Paginated feed (`filter`, `search`, `author`, `limit`, `cursor`, `page`) |
| `GET` | `/api/posts/stats` | Public | Community totals & Top Voices leaderboard |
| `GET` | `/api/posts/:id` | Optional | Fetch a single post |
| `POST` | `/api/posts` | Required | Create post (`text` and/or `image` via JSON or `multipart/form-data`) |
| `DELETE` | `/api/posts/:id` | Required | Delete own post |
| `POST` | `/api/posts/:id/like` | Required | Toggle like/unlike atomically (stores `username`) |
| `POST` | `/api/posts/:id/comments` | Required | Add comment (stores `username`) |
| `DELETE` | `/api/posts/:id/comments/:commentId` | Required | Delete own comment (or comment on own post) |

---

## Deployment Guide

### 1. Database — MongoDB Atlas
1. Create a free M0 cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a database user and allow network access (`0.0.0.0/0` for Render).
3. Copy your connection string (append `/taskplanet_social` before `?retryWrites=true&w=majority`).

### 2. Backend — Render
1. Push this repository to a **public GitHub repository**.
2. Create a **New Web Service** on [Render](https://render.com) connected to your repo (or use the included [`render.yaml`](render.yaml) Blueprint).
3. Settings:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
4. Environment Variables:
   - `NODE_ENV` = `production`
   - `MONGODB_URI` = your MongoDB Atlas URI
   - `JWT_SECRET` = strong random secret (32+ chars)
   - `JWT_EXPIRES_IN` = `7d`
   - `CLIENT_URL` = your deployed Vercel/Netlify URL (e.g. `https://your-app.vercel.app`)

### 3. Frontend — Vercel (or Netlify)
1. Import the same GitHub repository into [Vercel](https://vercel.com) or [Netlify](https://www.netlify.com).
2. Settings:
   - **Root Directory:** `frontend`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Environment Variable:
   - `VITE_API_URL` = `https://<your-render-service>.onrender.com/api`
4. SPA routing configs are already included:
   - [`frontend/vercel.json`](frontend/vercel.json)
   - [`frontend/netlify.toml`](frontend/netlify.toml)
5. After deployment, update `CLIENT_URL` on Render to match your exact frontend URL (comma-separated if you want to allow multiple origins).

---

## Assignment Compliance Checklist

- [x] Separate `frontend/` and `backend/` folders
- [x] React.js frontend + Node.js/Express backend + MongoDB
- [x] Material UI (MUI) + custom CSS (**zero TailwindCSS**)
- [x] Strictly two MongoDB collections (`users` and `posts`)
- [x] Signup & login with email and password
- [x] Create post with text, image, or both (either one is sufficient)
- [x] Public feed showing username, post content, likes count, and comments count
- [x] Like and comment on any post, saving usernames of likers and commenters
- [x] Instant optimistic UI updates for likes and comments
- [x] Deployment-ready configs for Render, Vercel/Netlify, and MongoDB Atlas
