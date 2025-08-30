const { Pool } = require('pg');

const pool = new Pool({
  user: 'root',
  host: 'localhost',
  database: 'api_rabbit',
  password: 'root',
  port: 5432
});

module.exports = { pool };