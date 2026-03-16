# EduCMS - Educational Content Management System

Full-featured CMS for educational institutions: courses, articles, announcements, role-based access, content versioning, and analytics.

## Features

- **Auth**: JWT login/register, roles (Admin, Editor, Author, Subscriber)
- **Content**: CRUD posts, categories, tags, comments; drafts & publishing
- **Media**: Upload and manage images/documents
- **SEO**: Meta title, description, keywords
- **Analytics**: Dashboard with post/user/comment stats
- **REST API**: Express.js backend with PostgreSQL

## Tech Stack

- **Backend**: Node.js, Express, PostgreSQL, Redis (optional), JWT, Multer, express-validator
- **Frontend**: React, Vite, Material-UI (MUI)

## Requirements

- Node.js 16+
- PostgreSQL 13+
- Redis 6+ (optional, for caching)

## Setup

### 1. Database

Create a database and run the schema:

```bash
psql -U postgres -d educms_db -f backend/database.sql
```

Default seed users (password: **admin123**):

- admin@educms.com (admin)
- editor@educms.com (editor)
- author@educms.com (author)

### 2. Backend

```bash
cd backend
cp .env.example .env
# Edit .env: set DB_PASSWORD, JWT_SECRET
npm install
npm run dev
```

API runs at **http://localhost:5000**.

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

App runs at **http://localhost:3000**. Proxy forwards `/api` and `/uploads` to the backend.

## API Overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/login | Login |
| POST | /api/auth/register | Register |
| GET | /api/auth/me | Current user (auth) |
| GET | /api/posts | List posts (query: status, page, limit, search) |
| GET | /api/posts/slug/:slug | Get published post by slug (public) |
| GET | /api/posts/:id | Get post by ID |
| POST | /api/posts | Create post (auth: author+) |
| PUT | /api/posts/:id | Update post |
| DELETE | /api/posts/:id | Delete post |
| GET/POST/PUT/DELETE | /api/categories | Categories CRUD |
| GET/POST/PUT/DELETE | /api/tags | Tags CRUD |
| GET | /api/comments/post/:postId | Comments for post |
| GET/POST | /api/comments | List/create comments |
| PUT | /api/comments/:id/status | Approve/reject comment |
| GET/POST | /api/media | List/upload media |
| GET | /api/analytics/dashboard | Dashboard stats (admin/editor) |

## Project Structure

```
EduCMS/
├── backend/
│   ├── src/
│   │   ├── config/      # database, redis
│   │   ├── controllers/
│   │   ├── middleware/  # auth, upload, errorHandler
│   │   ├── models/
│   │   ├── routes/
│   │   ├── utils/       # helper, logger
│   │   └── validators/
│   ├── database.sql
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── context/     # AuthContext
│   │   ├── layout/
│   │   ├── pages/
│   │   ├── api.js
│   │   ├── App.jsx
│   │   └── theme.js
│   └── package.json
└── README.md
```

## License

MIT
