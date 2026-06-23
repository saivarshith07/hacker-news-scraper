// Centralised configuration, sourced from environment variables with sensible
// local-development defaults. Nothing secret is hard-coded here.

const config = {
  server: {
    port: Number(process.env.PORT) || 3000,
  },
  db: {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '', // local dev default: empty password
    database: process.env.DB_NAME || 'hacker_news',
    port: Number(process.env.DB_PORT) || 3306,
  },
} as const;

export { config };
