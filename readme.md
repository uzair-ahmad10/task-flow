# Task Flow

A full-stack MERN (MongoDB, Express, React, Node.js) task management application with JWT cookie-based authentication, Google OAuth, email notifications, an analytics dashboard, and cloud-hosted profile avatars.

## Features

- **Authentication & Authorization**
  - Email/password signup and login with `bcryptjs` password hashing.
  - Google OAuth sign-in via `@react-oauth/google` and `google-auth-library`.
  - HTTP-only JWT cookie sessions (`jsonwebtoken`, `cookie-parser`).
  - Welcome email sent upon registration using `nodemailer`.
- **Dashboard & Analytics**
  - Task summary metrics (total, completed, in-progress/pending, completion rate).
  - Interactive weekly bar chart and status breakdown pie chart powered by `recharts`.
- **Task Catalog (CRUD)**
  - Create, view, update, and delete tasks with `title`, `description`, `status` (`Pending`, `Progress`, `Completed`), `category`, and `priority` (`Low`, `Medium`, `High`).
  - Filter tasks by status.
- **User Profile**
  - View account details and upload profile avatars (up to 3MB) stored via ImageKit (`@imagekit/nodejs`).
- **Security & Middleware**
  - CORS configured with credentials support.
  - API rate limiting via `express-rate-limit` (100 requests per 15 minutes per IP).

## Tech Stack

**Client (`client/`)**
- React 19, Vite 8, React Router DOM 7
- Tailwind CSS v4 (`@tailwindcss/vite`)
- Zustand (auth state management)
- Axios, Recharts, Lucide React, Motion, React Hot Toast, `@react-oauth/google`

**Server (`server/`)**
- Node.js, Express 5
- MongoDB & Mongoose 9
- JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `cookie-parser`
- `google-auth-library`, `nodemailer`, `@imagekit/nodejs`, `express-rate-limit`

## Project Structure

```text
task-flow/
├── client/                 # React + Vite frontend
│   ├── src/
│   │   ├── components/     # Dashboard, Catalog, User, Header, Sidebar, PageLoader
│   │   ├── pages/          # Login, Signup, TaskPage, NotFound
│   │   ├── store/          # Zustand auth store (useAuthStore.js)
│   │   └── utils/          # Axios instance configuration
│   ├── package.json
│   └── vercel.json
├── server/                 # Express + MongoDB backend
│   ├── src/
│   │   ├── controllers/    # auth.controller.js, task.controller.js
│   │   ├── middlewares/    # auth.middleware.js
│   │   ├── models/         # User.js, Task.js
│   │   ├── routes/         # auth.route.js, task.route.js
│   │   ├── utils/          # db.js, generateToken.js, sendEmail.js, etc.
│   │   └── index.js        # Express app entry point
│   ├── package.json
│   └── vercel.json
└── readme.md
```

## Prerequisites

- Node.js (v18+ recommended)
- MongoDB database (local or MongoDB Atlas)
- Google Cloud OAuth Client ID (for Google Sign-In)
- ImageKit account (for avatar uploads)
- SMTP credentials (for welcome emails)

## Environment Variables

### Server (`server/.env`)

```env
PORT=3000
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:5173
FRONTEND_URL=http://localhost:5173

GOOGLE_CLIENT_ID=your_google_oauth_client_id

IMAGEKIT_PUBLIC_KEY=your_imagekit_public_key
IMAGEKIT_PRIVATE_KEY=your_imagekit_private_key
IMAGEKIT_URL_ENDPOINT=your_imagekit_url_endpoint

SMTP_HOST=your_smtp_host
SMTP_SERVICE=your_smtp_service
SMTP_PORT=your_smtp_port
SMTP_MAIL=your_smtp_email
SMTP_PASSWORD=your_smtp_password
```

### Client (`client/.env`)

```env
VITE_API_URL=http://localhost:3000
VITE_GOOGLE_CLIENT_ID=your_google_oauth_client_id
```

## API Endpoints

### Health Check
- `GET /` — Returns `{ status: "ok", message: "API is running" }`

### Auth (`/auth`)
- `POST /auth/signup` — Register a new user
- `POST /auth/login` — Log in with email and password
- `POST /auth/logout` — Clear auth cookie and log out
- `POST /auth/google` — Authenticate with Google OAuth token
- `GET /auth/check` — Verify current authenticated user *(protected)*
- `PUT /auth/update-profile` — Update user profile / avatar *(protected)*

### Tasks (`/task`) *(all protected)*
- `GET /task/get-all-tasks` — Fetch all tasks for the authenticated user
- `POST /task/create-task` — Create a new task
- `PUT /task/update-task/:id` — Update a task by ID
- `DELETE /task/delete-task/:id` — Delete a task by ID
