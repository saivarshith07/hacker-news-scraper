# Hacker News Real-time Story Scraper

A **TypeScript** Node.js service that scrapes the newest stories from [Hacker News](https://news.ycombinator.com/newest), stores them in a MySQL database, and pushes real-time updates to connected clients over WebSockets. A REST API is also provided.

The latest 30 stories are shown to clients.

## Features

- **Periodic scraping** — scrapes Hacker News every minute (via `node-cron` + Puppeteer).
- **WebSocket streaming** — pushes new stories to connected clients in real time.
- **REST API** — fetch stored stories over HTTP.
- **MySQL storage** — stories are persisted, with a unique `(title, url)` constraint to avoid duplicates.

## Tech stack

`TypeScript` · `Node.js` · `Express` · `Puppeteer` · `MySQL (mysql2)` · `ws` · `node-cron`

## Project structure

```
src/
├── index.ts                  # entry point — boots server + scrape job
├── server.ts                 # express app, routes, http + ws wiring
├── config/                   # env-based configuration (db, port)
├── constants/                # HN url, cron schedule, selectors, limits
├── types/                    # shared TypeScript types
├── db/                       # mysql connection pool
├── services/
│   ├── scraper.service.ts    # Puppeteer scraping
│   ├── story.service.ts      # all story DB access
│   └── websocket.service.ts  # WebSocket server + broadcasting
├── jobs/scrape.job.ts        # cron schedule
└── utils/time.ts             # time parse/format helpers
public/index.html             # minimal front-end client
sql/schema.sql                # database schema
```

The compiled JavaScript is emitted to `dist/` (git-ignored).

## Requirements

- Node.js (v18+ recommended)
- MySQL (running locally or remotely)
- npm

## Setup

### 1. Install dependencies

```bash
npm install
```

> Puppeteer downloads a local Chromium build on install — this may take a minute.

### 2. Set up MySQL

Make sure MySQL is running, then create the schema and table:

```bash
mysql -u root < sql/schema.sql
```

This creates the `hacker_news` schema, the `stories` table, and the unique constraint.

### 3. Configure the database connection (optional)

By default the app connects to `localhost:3306` as `root` with an empty password. Override any of these with environment variables:

```bash
export PORT=3000
export DB_HOST=localhost
export DB_USER=root
export DB_PASSWORD=yourpassword
export DB_NAME=hacker_news
export DB_PORT=3306
```

### 4. Run

```bash
npm run dev      # development: run TypeScript directly with hot reload (tsx)
# or
npm run build && npm start   # production: compile to dist/ and run
```

Then open <http://localhost:3000>.

## Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Run from source with hot reload (`tsx watch`) |
| `npm run build` | Type-check + compile to `dist/` |
| `npm start` | Run the compiled app (`node dist/index.js`) |
| `npm run type-check` | Type-check only, no output (`tsc --noEmit`) |
| `npm run clean` | Remove `dist/` |

## Usage

- **Web page / WebSocket** — open <http://localhost:3000> to see live updates as new stories arrive.
- **REST API** — `GET http://localhost:3000/api/stories` returns all stored stories as JSON.
