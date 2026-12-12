# Software Society, SUST — Full-Stack Web Application

Full-stack web application for **Software Society, SUST** built with **HTML/CSS/JavaScript**, **Node.js**, **Express.js**, and **MySQL**.

## Project Structure

```
├── database/
│   └── schema.sql            # MySQL schema (10 tables including media_assets & resource_chunks)
├── public/                   # Frontend HTML, CSS, client JS, and static images
├── server/
│   ├── config/db.js          # MySQL connection pool (supports SSL)
│   ├── db/
│   │   ├── init.js           # Creates database and tables from schema.sql
│   │   ├── seed.js           # Seeds admin, notices, events, jobs, achievements, committee, gallery
│   │   ├── media.js          # MySQL LONGBLOB image storage helpers
│   │   ├── import-images.js  # Imports local images into MySQL media_assets
│   │   └── import-resources.js # Registers uploads/resources files in MySQL resources
│   ├── middleware/
│   │   ├── auth.js           # JWT httpOnly cookie authentication
│   │   ├── rateLimit.js      # Sliding-window rate limiter for login & contact form
│   │   └── upload.js         # Multer file & image upload handlers
│   ├── routes/               # Express REST API routes (/api/*)
│   ├── utils/
│   │   ├── mappers.js        # Shared response mappers
│   │   └── validate.js       # Input validation helpers
│   └── server.js             # Express application entry point
├── uploads/                  # Uploaded study resource files (resources/)
├── Dockerfile                # Production container definition (non-root)
├── docker-compose.yml        # Full-stack Docker Compose setup (app + MySQL)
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
   This creates the `swe_society` database, all 10 tables, the initial admin account (`admin` / `admin123`), sample notices/events/jobs, initial achievements/committee/gallery albums, imports images from `public/images` into MySQL `media_assets`, and stores study resource files from `uploads/resources` into MySQL `resource_chunks`.
   - Initial records are seeded only when their tables are empty, so rerunning `npm run db:seed` preserves all admin edits.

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
   - `APP_TIMEZONE_OFFSET` defaults to `+06:00` (Bangladesh Standard Time) for server-side event countdown selection.
2. **Admin Password:** Log in to `/admin` after seeding and use the **Password** button in the top bar to replace the default `admin123` password.
3. **Database & Media Initialization:** Run `npm run setup` once against your production MySQL database.
4. **Persistent Storage:** All images (`media_assets`) and study resources (`resource_chunks`) are stored directly in MySQL, so the app container is stateless once `npm run setup` has run. Optionally mount `/app/uploads/resources` as a volume if you import bulk files from disk inside the container.
5. **Docker Compose (App + MySQL):**
   ```bash
   # Ensure .env has strong DB_PASSWORD and JWT_SECRET
   docker compose up -d --build
   docker compose exec app npm run setup
   ```
6. **Standalone Docker / Reverse Proxy:**
   ```bash
   docker build -t swe-society-site .
   docker run -d -p 3000:3000 --env-file .env -v swe_resources:/app/uploads/resources swe-society-site
   ```
   Or behind Nginx/PM2 with `TRUST_PROXY=1`. Health check endpoint: `GET /api/health`.
