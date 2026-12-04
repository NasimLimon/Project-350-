# Software Society, SUST — Full-Stack Web Application

Full-stack web application for **Software Society, SUST** built with **HTML/CSS/JavaScript**, **Node.js**, **Express.js**, and **MySQL**.

## Project Structure

```
├── database/
│   └── schema.sql            # MySQL schema (9 tables including media_assets)
├── public/                   # Frontend HTML, CSS, client JS, and static images
├── server/
│   ├── config/db.js          # MySQL connection pool (supports SSL)
│   ├── db/
│   │   ├── init.js           # Creates database and tables from schema.sql
│   │   ├── seed.js           # Seeds admin, notices, events, jobs, achievements, committee, gallery
│   │   ├── media.js          # MySQL LONGBLOB image storage helpers
│   │   └── import-images.js  # Imports local images into MySQL media_assets
│   ├── middleware/
│   │   ├── auth.js           # JWT httpOnly cookie authentication
│   │   ├── rateLimit.js      # Sliding-window rate limiter for login & contact form
│   │   └── upload.js         # Multer file & image upload handlers
│   ├── routes/               # Express REST API routes (/api/*)
│   ├── utils/validate.js     # Input validation helpers
│   └── server.js             # Express application entry point
├── uploads/                  # Uploaded study resource files (resources/)
├── Dockerfile                # Production container definition
├── .env.example              # Environment configuration template
└── package.json
```

## Local Setup & Running

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment**
   Copy `.env.example` to `.env` and update your MySQL credentials (`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`) and `JWT_SECRET`.

3. **Initialize, seed & import images into MySQL**
   Make sure your MySQL Server is running, then run:
   ```bash
   npm run setup
   ```
   This creates the `swe_society` database, all 9 tables, the initial admin account (`admin` / `admin123`), sample notices/events/jobs, initial achievements/committee/gallery albums, and imports images from `public/images` and `uploads` into MySQL `media_assets`.
   - Initial achievement and committee records are seeded only when their tables are empty, so rerunning `npm run db:seed` preserves all admin edits.

4. **Start the server**
   ```bash
   npm start
   ```
   Visit `http://localhost:3000` for the public website and `http://localhost:3000/admin` (or `/admin-login.html`) for the admin portal.

## Production Deployment Checklist

1. **Environment Variables:**
   - Set `NODE_ENV=production`
   - Set `JWT_SECRET` to a long random string (`openssl rand -hex 32`) — the server refuses to start in production with the placeholder/dev secret.
   - Set `CORS_ORIGIN` to your public origin (e.g. `https://swesociety.sust.edu`), and set `COOKIE_SECURE=true` when serving over HTTPS.
   - If using a managed cloud MySQL provider, set `DB_SSL=true`.
2. **Admin Password:** Log in to `/admin` after seeding and use the **Password** button in the top bar to replace the default `admin123` password.
3. **Database & Media Initialization:** Run `npm run setup` once against your production MySQL database.
4. **Persistent Storage:** Mount `/app/uploads/resources` as a persistent volume if deploying via Docker/PaaS so uploaded PDF/slide files persist across redeploys (images are stored directly in MySQL `media_assets`).
5. **Reverse Proxy / Docker:**
   ```bash
   docker build -t swe-society-site .
   docker run -d -p 3000:3000 --env-file .env -v swe_resources:/app/uploads/resources swe-society-site
   ```
   Or behind Nginx/PM2 with `TRUST_PROXY=1`. Health check endpoint: `GET /api/health`.

## Main API Endpoints

- `GET /api/health` — Server and MySQL status check
- `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `POST /api/auth/change-password`
- `GET /api/home` — Home page latest notice, featured event, recent achievements, featured photos, and stats
- `GET/POST/PUT/DELETE /api/content` — Notices, Events, Jobs
- `GET/POST/PUT/DELETE /api/resources` & `GET /api/resources/:id/download`
- `GET /api/gallery`, `GET /api/gallery/photos`, `POST/PUT/DELETE /api/gallery/albums`, `POST/DELETE /api/gallery/photos`, `PATCH /api/gallery/photos/:id/feature`
- `GET/POST/PUT/DELETE /api/achievements`
- `GET/POST/PUT/DELETE /api/committee`
- `POST /api/contact`, `GET /api/contact`, `PATCH /api/contact/:id/read`, `DELETE /api/contact/:id`
