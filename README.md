# Hacker News Real-time Story Scraper

A Node.js service that scrapes the newest stories from [Hacker News](https://news.ycombinator.com/newest), stores them in a MySQL database, and pushes real-time updates to connected clients over WebSockets. A REST API is also provided.

The latest 30 stories are shown to clients.

## Features

- **Periodic scraping** — scrapes Hacker News every minute (via `node-cron` + Puppeteer).
- **WebSocket streaming** — pushes new stories to connected clients in real time.
- **REST API** — fetch stored stories over HTTP.
- **MySQL storage** — stories are persisted, with a unique `(title, url)` constraint to avoid duplicates.

## Tech stack

`Node.js` · `Express` · `Puppeteer` · `MySQL (mysql2)` · `ws` · `node-cron`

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
mysql -u root < "sql_script..txt"
```

This creates the `hacker_news` schema, the `stories` table, and the unique constraint.

### 3. Configure the database connection

By default the app connects to `localhost:3306` as `root` with an empty password (see `db.js`). Override any of these with environment variables if needed:

```bash
export DB_HOST=localhost
export DB_USER=root
export DB_PASSWORD=yourpassword
export DB_NAME=hacker_news
export DB_PORT=3306
```

### 4. Run

```bash
npm start          # or: node app.js
```

Then open <http://localhost:3000>.

## Usage

- **Web page / WebSocket** — open <http://localhost:3000> to see live updates as new stories arrive.
- **REST API** — `GET http://localhost:3000/api/stories` returns all stored stories as JSON.

## Project layout

| File | Purpose |
|------|---------|
| `app.js` | Entry point: HTTP server, REST API, wires up WebSockets + cron |
| `scraper.js` | Scrapes Hacker News with Puppeteer and saves to MySQL |
| `cronJob.js` | Runs the scraper every minute and broadcasts new stories |
| `websocket.js` | WebSocket server + broadcasting |
| `storyService.js` | DB read helper for the REST API |
| `db.js` | MySQL connection pool |
| `index.js` | One-shot scraper runner (for testing) |
| `index.html` | Minimal front-end client |
| `sql_script..txt` | Database schema |
