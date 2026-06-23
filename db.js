// db.js
// Creates a shared MySQL connection pool used across the app.
// Connection settings can be overridden with environment variables, so the same
// code runs locally and elsewhere without editing this file (and no real
// password ever needs to be committed).

const mysql = require('mysql2/promise');

const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '', // local dev default: empty password
    database: process.env.DB_NAME || 'hacker_news',
    port: Number(process.env.DB_PORT) || 3306,
    waitForConnections: true,
    connectionLimit: 10,
});

module.exports = pool;
