# 📰 News Management API

A robust, production-ready **RESTful API** for news management, built with **Node.js**, **Express**, and **PostgreSQL** via **Prisma ORM**. Features JWT-based authentication, user profiles, full news CRUD with offset pagination and response transforms, image uploads, Redis-backed response caching, rate limiting, secure HTTP headers, email sending with a BullMQ background queue (ioredis), Winston logging, Swagger documentation, and Docker support.

---

## 🚀 Features

- 🔐 **JWT Authentication** — Secure register & login with bcrypt password hashing
- 👤 **User Profile Management** — View and update profile with image upload support
- 📰 **News CRUD** — Full news lifecycle: **Create** (`POST /api/news`), **Show** (`GET /api/news/:id`), **Update** (`PUT /api/news/:id`), and **Delete** (`DELETE /api/news/:id`)
- 📄 **Offset Pagination** — Page/limit based listing with rich page metadata
- 🔄 **Response Transformation** — Clean, consistent API responses via a transform layer
- 🖼️ **Image Uploads** — News & profile images with type/size validation, UUID filenames, and automatic cleanup of replaced images
- 🛡️ **Author Authorization** — News update/delete restricted to the article's author (`401 Unauthorized`)
- 🗃️ **Not-Found Handling** — Consistent `404 Not Found` responses for missing news records
- 📄 **Swagger UI Docs** — Interactive API documentation auto-generated at `/api-docs`
- 🐘 **PostgreSQL + Prisma ORM** — Type-safe database access
- 🐳 **Docker Ready** — One-command setup with Docker Compose (PostgreSQL + Redis + RedisInsight + Adminer)
- 🚀 **API Caching** — Redis-backed response caching for `GET /api/news` and `GET /api/news/:id` (1-hour TTL, invalidated on create)
- 🧱 **Rate Limiting** — 100 requests per hour per IP via `express-rate-limit`
- 🛡️ **Secure HTTP Headers** — Hardened responses via `helmet`
- 🌐 **CORS Enabled** — Cross-origin requests allowed via `cors`
- 🖼️ **Static File Serving** — Uploaded images served from `/images` via `express.static("public")`
- 📧 **Email Delivery** — Nodemailer + open-source **Mailpit** SMTP server (test-email endpoint at `GET /api/send-email`)
- 📬 **Background Email Queue** — BullMQ worker (`jobs/`) processes email jobs asynchronously with retries and exponential backoff
- 🔌 **ioredis** — High-performance Redis client used for BullMQ queue connections
- 📝 **Logging** — Winston logger writing to `error.log` (errors only) and `logs.log` (all levels)
- ✅ **Request Validation** — Schema-based validation using VineJS with a custom error reporter

---

## 🛠️ Tech Stack

| Layer        | Technology                         |
|--------------|------------------------------------|
| Runtime      | Node.js (ESM)                      |
| Framework    | Express.js v5                      |
| Database     | PostgreSQL 15                      |
| ORM          | Prisma v7 (with `@prisma/adapter-pg`) |
| Auth         | JWT (`jsonwebtoken`) + bcryptjs    |
| Validation   | VineJS                             |
| File Upload  | express-fileupload                 |
| API Docs     | Swagger UI + swagger-autogen       |
| Caching      | express-redis-cache + Redis        |
| Security     | Helmet + CORS                      |
| Rate Limiting| express-rate-limit                |
| Email        | Nodemailer + Mailpit (open-source SMTP) |
| Queue        | BullMQ                             |
| Redis Client | ioredis                            |
| Logging      | Winston                            |
| Dev Tools    | tsx, nodemon                       |
| Container    | Docker + Docker Compose            |

---

## 📁 Project Structure

```
news-mgmt/
├── controller/
│   ├── auth.controller.js            # Register & Login logic
│   ├── news.controller.js            # News CRUD + pagination logic
│   └── profile.controller.js         # Profile operations
├── middleware/
│   ├── Authentication.middleware.js  # JWT verification
│   └── cache.middleware.js           # Pre-built Redis cache middleware
├── routes/
│   └── api.js                        # All API route definitions
├── jobs/
│   ├── index.js                      # BullMQ queue + email worker
│   └── SendEmail.job.js              # Email job definition
├── transform/
│   └── news.transform.js             # News response transformer
├── prisma/
│   ├── schema.prisma                 # Database schema
│   └── migrations/                   # Database migration history
├── validations/
│   ├── auth.validation.js            # Auth VineJS schemas
│   ├── news.validation.js            # News VineJS schema
│   └── CustomErrorReporter.js        # Custom validation error format
├── utils/
│   └── helper.js                     # Image validate/upload/remove + helpers
├── DB/
│   ├── db.config.js                  # Prisma client instance
│   └── redis.config.js               # Redis cache client (express-redis-cache)
├── config/                           # App configuration
│   ├── filesystem.js                 # Supported MIME types
│   ├── logger.js                     # Winston logger (error.log / logs.log)
│   ├── mailer.js                     # Nodemailer SMTP transport + sendEmail()
│   ├── queue.js                      # BullMQ Redis connection + job defaults
│   └── ratelimiter.js                # express-rate-limit config
├── public/
│   └── images/                       # Uploaded profile & news images
├── generated/
│   └── prisma/                       # Auto-generated Prisma client
├── server.js                         # App entry point
├── swagger.js                        # Swagger autogen script
├── swagger-output.json               # Generated Swagger spec
├── docker-compose.yml                # Docker services config
├── .env.example                      # Environment variable template
└── package.json
```

---

## ⚙️ Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [Docker](https://www.docker.com/) & Docker Compose (for database)
- npm

---

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/news-mgmt.git
cd news-mgmt
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Copy the example environment file and fill in your values:

```bash
cp .env.example .env
```

```env
PORT=3000
JWT_SECRET="your-super-secret-key"
APP_URL="http://localhost"
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/news_mgmt?schema=public

# Email (SMTP) — Mailpit (open-source local mail catcher)
SMTP_HOST=localhost
SMTP_PORT=1025
SMTP_SECURE=false
SMTP_USER=
SMTP_PASS=
FROM_EMAIL=noreply@news-mgmt.local

# Redis (caching + BullMQ email queue)
REDIS_HOST=localhost
REDIS_PORT=6379
```

> `config/mailer.js` reads these SMTP variables to build the Nodemailer transport. Credentials are optional — Mailpit needs none. For a real relay, set `SMTP_USER` / `SMTP_PASS` and point `SMTP_HOST` / `SMTP_PORT` at your provider.

> `config/queue.js` reads `REDIS_HOST` / `REDIS_PORT` for the BullMQ queue connection.

> `APP_URL` + `PORT` are used to build the public image URLs returned by the News API.

### 4. Start the Database (Docker)

```bash
docker compose up -d
```

This spins up:

- **PostgreSQL** on port `5432`
- **Redis** on port `6379`
- **Adminer** (DB GUI) on port `8080` → http://localhost:8080

### 5. Run Database Migrations

```bash
npx prisma migrate dev
```

### 6. Generate Prisma Client

```bash
npm run db:generate
```

### 7. Start the Server

```bash
#ifdef Development (with auto-reload + Swagger regeneration)
npm run nodemon

# Production
npm start
#endif
```

Server runs at → **http://localhost:3000** (or your configured `PORT`)

---

## 📖 API Documentation

Interactive Swagger UI is available at:

> **http://localhost:3000/api-docs**

Swagger docs are regenerated from the annotated controllers each time the server starts (`npm start`).

---

## 🔌 API Endpoints

| Category | Method | Endpoint             | Access   | Description                        |
|----------|--------|----------------------|----------|------------------------------------|
| Health   | GET    | `/`                  | Public   | Server health check                |
| Auth     | POST   | `/api/auth/register` | Public   | Register a new user                |
| Auth     | POST   | `/api/auth/login`    | Public   | Login & get JWT token              |
| Auth     | GET    | `/api/send-email`    | Public   | Send a test email (SMTP check)     |
| Profile  | GET    | `/api/profile`       | Private  | Get authenticated user profile     |
| Profile  | PUT    | `/api/profile/:id`   | Private  | Update profile image               |
| News     | GET    | `/api/news`          | Public   | List all news (paginated)          |
| News     | GET    | `/api/news/:id`      | Public   | Get a single news article          |
| News     | POST   | `/api/news`          | Private  | Create news                        |
| News     | PUT    | `/api/news/:id`      | Private  | Update news (author only)          |
| News     | DELETE | `/api/news/:id`      | Private  | Delete news (author only)          |

> 🔒 **Private** endpoints require the header: `Authorization: Bearer <jwt_token>`

---

### 🏥 Health Check

| Method | Endpoint | Description          |
|--------|----------|----------------------|
| GET    | `/`      | Server health check  |

**Response `200`:**

```json
{
  "status": 200,
  "message": "Server is running successfully!!!!"
}
```

---

### 🔐 Authentication (Public)

#### Register — `POST /api/auth/register`

**Request Body:**

```json
{
  "name": "John Doe",
  "email": "johndoe@example.com",
  "password": "password123",
  "password_confirmation": "password123"
}
```

**Response `201`:**

```json
{
  "message": "User created successfully",
  "newUser": {
    "id": "uuid",
    "name": "John Doe",
    "email": "johndoe@example.com",
    "createdAt": "2026-08-19T00:00:00.000Z"
  }
}
```

#### Login — `POST /api/auth/login`

**Request Body:**

```json
{
  "email": "johndoe@example.com",
  "password": "password123"
}
```

**Response `200`:**

```json
{
  "message": "Login successful",
  "access_token": "Bearer <jwt_token>"
}
```

> ⏱ Tokens expire after **1 hour**.

#### Send Test Email — `GET /api/send-email`

Sends a test HTML email through the configured SMTP transport (`config/mailer.js`) to verify email delivery.

**Query Parameters:**

| Parameter | Type     | Required | Description                  |
|-----------|----------|----------|------------------------------|
| `email`   | `string` | Yes      | Recipient email address      |

**Example:**

```
GET /api/send-email?email=johndoe@example.com
```

**Response `200`:**

```json
{
  "status": 200,
  "message": "Email sent successfully!"
}
```

**Response `500`:**

```json
{
  "message": "Something went wrong.pls try agian later."
}
```

> 📝 Errors from this endpoint are written to the Winston logger (`error.log`).

---

### 👤 Profile (Protected)

#### Get Profile — `GET /api/profile`

**Response `200`:**

```json
{
  "status": 200,
  "user": {
    "id": "uuid",
    "name": "John Doe",
    "email": "johndoe@example.com",
    "profile": "image.png",
    "createdAt": "2026-08-19T00:00:00.000Z"
  }
}
```

#### Update Profile Image — `PUT /api/profile/:id`

**Headers:** `Authorization: Bearer <token>` · `multipart/form-data`

**Form Data:**

| Field     | Type   | Required | Description              |
|-----------|--------|----------|--------------------------|
| `profile` | `file` | Yes      | Profile image (PNG/JPG)  |

**Response `200`:**

```json
{
  "status": 200,
  "message": "Profile updated successfully!"
}
```

---

### 📰 News

#### List News — `GET /api/news`

**Query Parameters:**

| Parameter | Type    | Default | Range     | Description            |
|-----------|---------|---------|-----------|------------------------|
| `page`    | integer | `1`     | ≥ 1       | Page number            |
| `limit`   | integer | `10`    | 1 – 100   | Records per page       |

**Response `200`:**

```json
{
  "news": [
    {
      "id": "uuid",
      "heading": "Breaking News 😎",
      "news": "Here is the Content! ❤",
      "image": "http://localhost:3000/images/<uuid>.jpg",
      "created_at": "2026-10-23T14:25:24.596Z",
      "reporter": {
        "id": "uuid",
        "name": "John Doe",
        "profile": "http://localhost:3000/images/<uuid>.png"
      }
    }
  ],
  "metadata": {
    "totalPages": 1,
    "currentPage": 1,
    "currentLimit": 10,
    "totalRecords": 3,
    "hasNextPage": false,
    "hasPrevPage": false,
    "nextPage": null,
    "prevPage": null
  }
}
```

#### Show News — `GET /api/news/:id`

Returns the same transformed shape as above. `404` if not found.

#### Create News — `POST /api/news`

**Headers:** `Authorization: Bearer <token>` · `multipart/form-data`

**Form Data:**

| Field     | Type     | Required | Description                                      |
|-----------|----------|----------|--------------------------------------------------|
| `title`   | `string` | Yes      | 5 – 190 characters                               |
| `content` | `string` | Yes      | 10 – 30,000 characters                           |
| `image`   | `file`   | Yes      | PNG/JPG/JPEG/SVG/WEBP/GIF, max **2 MB**          |

**Response `201`:**

```json
{
  "message": "News created successfully!",
  "news": {
    "id": "uuid",
    "author_id": "uuid",
    "title": "News Title",
    "content": "News content",
    "image": "<uuid>.png",
    "created_at": "2026-10-26T12:36:09.118Z",
    "updated_at": "2026-10-26T12:36:09.118Z"
  }
}
```

#### Update News — `PUT /api/news/:id`

Same form data as create, but `image` is **optional** (when provided, the old image file is deleted from disk and replaced). Only the **author** may update.

**Response `200`:**

```json
{
  "message": "News updated successfully!"
}
```

#### Delete News — `DELETE /api/news/:id`

Deletes the news record **and** its image file from disk. Only the **author** may delete.

**Response `200`:**

```json
{
  "message": "News deleted successfully!"
}
```

**Other responses:** `401 Unauthorized` (not the author) · `404 Not Found` · `422 Validation Error`:

```json
{
  "errors": {
    "title": "The title field must have a minimum length of 5 characters",
    "image": "Image size must be less than 2 MB"
  }
}
```

---

## 🗃️ Database Schema

```prisma
model User {
  id        String   @id @default(uuid())
  name      String   @db.VarChar(255)
  email     String   @unique @db.VarChar(255)
  password  String
  profile   String?
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")
  news      News[]
}

model News {
  id         String   @id @default(uuid())
  author_id  String
  title      String   @db.VarChar(255)
  content    String
  image      String?
  created_at DateTime @default(now())
  updated_at DateTime @updatedAt
  author     User     @relation(fields: [author_id], references: [id])
}
```

---

## 📦 Image Uploads

All images are stored under **`public/images/`** with UUID filenames:

- Validated by type (`image/png`, `image/jpg`, `image/jpeg`, `image/svg`, `image/gif`, `image/webp`) and size (max **2 MB**)
- News/profile **update**: the previous image is automatically removed when a new one is uploaded
- News **delete**: the associated image is removed from disk
- Public image URLs are built from `APP_URL` + `PORT` by the response transformer
- The `public/` folder is served statically by Express, so image URLs resolve directly (e.g. `http://localhost:3000/images/<uuid>.png`)

---

## 🚀 API Caching & Rate Limiting

### Redis Response Caching

Install the cache package:

```bash
npm i express-redis-cache
```

Public news endpoints are cached in Redis for **1 hour** using `express-redis-cache`:

| Route | Cache |
|-------|-------|
| `GET /api/news` | ✅ Cached |
| `GET /api/news/:id` | ✅ Cached |

- Cache prefix: `news_mgmt`
- Cache connection: `localhost:6379` (see `DB/redis.config.js`)
- `POST /api/news` **invalidates** the cached `/api/news` entry
- The cache middleware is pre-built in `middleware/cache.middleware.js` and passed to routes as a plain identifier:

```js
// middleware/cache.middleware.js
export const newsCache = redisCache.route();

// routes/api.js
router.get("/news", newsCache, NewsController.index);
```

> ⚠️ **swagger-autogen tip:** don't call `redisCache.route()` inline inside `router.get(...)`. The static parser can't resolve it and silently drops every route defined after it — which is why the news endpoints disappeared from Swagger. Always hoist factory middleware into a variable/export first.

> Requires Redis to be running (`docker compose up -d redis`).

### Rate Limiting

Install the rate-limit package:

```bash
npm i express-rate-limit
```

Every IP is limited to **100 requests per hour** via `express-rate-limit`, applied globally in `server.js`:

```js
export const limiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  limit: 100,
  standardHeaders: "draft-7",
  legacyHeaders: false,
});
```

Exceeding the limit returns `429 Too Many Requests` with `RateLimit-*` headers.

---

## 📧 Email & 📝 Logging

### Email (Nodemailer)

Install the mailer package:

```bash
npm i nodemailer
```

- Transport configured in `config/mailer.js` (SMTP host/port + optional user/pass + `FROM_EMAIL`)
- Auth is only added when `SMTP_USER` / `SMTP_PASS` are set, so Mailpit works without credentials
- `sendEmail(toMail, subject, body)` sends HTML emails
- Default dev target: **Mailpit** at `localhost:1025` → view messages at http://localhost:8025
- Try it: `GET /api/send-email?email=you@example.com`

### Email Queue (BullMQ + ioredis)

Install the queue packages:

```bash
npm i bullmq ioredis

# or install ioredis on its own
npm install ioredis
```

**What is ioredis?**

`ioredis` is a robust, high-performance **Redis client for Node.js**. BullMQ uses it internally to talk to Redis, so it's the connection layer between your queue and the Redis server.

- Queue & worker: `jobs/index.js`
- Job definitions: `jobs/SendEmail.job.js`
- Connection + default job options: `config/queue.js`

```js
// config/queue.js
export const redisConnection = {
  host: process.env.REDIS_HOST,
  port: process.env.REDIS_PORT,
};

export const defaultQueueConfig = {
  removeOnComplete: { count: 100, age: 60 * 60 * 24 },
  attempts: 3,
  backoff: { type: "exponential", delay: 1000 },
};
```

- Queue name: `email-queue`
- Failed jobs retry up to **3 attempts** with exponential backoff
- Worker logs completed/failed jobs through Winston
- The worker is started when the server boots (`import "./jobs/index.js"` in `server.js`)
- Requires Redis to be running (`docker compose up -d redis`)

> 💡 **Note:** `ioredis` and the `redis` client (used internally by `express-redis-cache`) are separate clients, both connecting to the same Redis instance.

### Logging (Winston)

Install the logger package:

```bash
npm i winston
```

- Configured in `config/logger.js`
- `error.log` — errors only
- `logs.log` — all levels (`info` and above)
- Wired into controller error handling (e.g. news create failures)

---

## 🐳 Docker Services

| Service       | Image                 | Port        | Purpose                              |
|---------------|-----------------------|-------------|--------------------------------------|
| postgresql    | postgres:15-alpine    | 5432        | Primary database                     |
| redis         | redis:alpine          | 6379        | Caching / BullMQ queues              |
| mailpit       | axllent/mailpit       | 1025 / 8025 | Open-source SMTP server + web inbox  |
| adminer       | adminer               | 8080        | Database GUI (Postgres only)         |

```bash
# Start all services
docker compose up -d

# Start only the mail stack
docker compose up -d mailpit redis

# Stop all services
docker compose down

# View logs
docker compose logs -f
```

### 📬 Viewing Captured Emails (Mailpit)

Mailpit is a free, open-source SMTP server that captures outgoing mail instead of delivering it — perfect for development.

1. Start it: `docker compose up -d mailpit`
2. Emails sent by the app land in the web inbox: **http://localhost:8025**
3. SMTP endpoint for the app: `localhost:1025` (no auth)

> Nothing is delivered to real inboxes. For production, point `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` at a real relay or self-hosted mail server — no code changes needed.

---

## 📦 Available Scripts

| Script                    | Description                                            |
|---------------------------|--------------------------------------------------------|
| `npm start`               | Generate Swagger docs then start server                |
| `npm run nodemon`         | Start server with hot-reload via nodemon               |
| `npm run dev`             | Swagger regeneration + hot-reload (combined)           |
| `npm run swagger-autogen` | Regenerate Swagger documentation                       |
| `npm run db:generate`     | Regenerate Prisma client after schema changes          |

---

## 🔒 Security

Install the security middleware:

```bash
npm i helmet cors
```

- Passwords are hashed using **bcryptjs** (salt rounds: 10)
- Authentication via signed **JWT tokens** (1h expiry)
- Protected routes verified by `Authentication.middleware.js`
- News update/delete restricted to the article's **author**
- Secure HTTP headers applied with **Helmet**
- **CORS** enabled (all origins by default — restrict for production)
- **Rate limiting**: 100 requests/hour per IP (`express-rate-limit`)
- Validation errors returned in a consistent format via `CustomErrorReporter`
- Environment secrets managed via `.env` (never committed to VCS)

---

## 🗺️ Roadmap

- [x] ~~Serve uploaded images statically~~ (done via `express.static("public")`)
- [x] ~~Redis caching for the news index~~ (done via `express-redis-cache`)
- [x] ~~Rate limiting~~ (done via `express-rate-limit`)
- [x] ~~Email sending via SMTP~~ (done via Nodemailer + `config/mailer.js`)
- [x] ~~Structured logging~~ (done via Winston + `config/logger.js`)
- [x] ~~Email queue for bulk/batched sending~~ (done via BullMQ + ioredis in `jobs/`)
- [x] ~~Redis host/port via environment variables~~ (done via `REDIS_HOST` / `REDIS_PORT`)
- [ ] Search & filtering on the news index
- [ ] Cache invalidation on news update/delete (currently only on create)
- [ ] Dead-letter queue / dashboard for failed email jobs (Bull Board)
- [ ] Production SMTP relay or self-hosted mail server (Mailpit is dev-only)
- [ ] News title uniqueness (409) enforcement
- [ ] Soft deletes / timestamped audit trail

---

## 📜 Changelog — Recent Local Commits

### 🚧 Unreleased (working tree)

- **Email queue** — BullMQ `email-queue` with ioredis connection (`config/queue.js`, `jobs/`), 3 retries + exponential backoff, worker started from `server.js`
- **Open-source email** — replaced Brevo with **Mailpit** (`axllent/mailpit`), optional SMTP auth in `config/mailer.js`, messages viewable at http://localhost:8025
- **Swagger fix** — Redis cache middleware hoisted to `middleware/cache.middleware.js` so `swagger-autogen` keeps the news routes

| Commit    | Feature | Details |
|-----------|---------|---------|
| `fbc1fcd` | **Send Email from Our App** | Nodemailer SMTP transport (`config/mailer.js`), `sendEmail()` helper, and public `GET /api/send-email` test endpoint (Swagger-documented) |
| `3c54ebb` | **Logging (Winston)** | Winston logger with file transports (`error.log`, `logs.log`), wired into news controller error handling |
| `bbcd5b3` | **API Caching** | Redis route caching for `GET /api/news` & `GET /api/news/:id` (1h TTL), cache invalidation on news create, new `DB/redis.config.js` |
| `92dbdab` | **API Rate Limiting** | Global rate limiter — 100 requests/hour per IP via `express-rate-limit`, config in `config/ratelimiter.js` |
| `cc6741a` | **Secure HTTP Headers & CORS** | `helmet` for hardened headers, `cors` for cross-origin requests, static `public/` serving |

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m "feat: add your feature"`
4. Push to your branch: `git push origin feature/your-feature`
5. Open a Pull Request

---

## 📄 License

This project is licensed under the **ISC License**.

---

<div align="center">
  Made with ❤️ using Node.js + Express + Prisma
</div>
