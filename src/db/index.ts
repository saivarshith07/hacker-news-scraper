// Shared MySQL connection pool, configured from `config`.

import mysql from 'mysql2/promise';
import { config } from '../config';

const pool = mysql.createPool({
  host: config.db.host,
  user: config.db.user,
  password: config.db.password,
  database: config.db.database,
  port: config.db.port,
  waitForConnections: true,
  connectionLimit: 10,
});

export { pool };
