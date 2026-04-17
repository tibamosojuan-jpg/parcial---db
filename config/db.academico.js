const mysql = require('mysql2/promise');
require('dotenv').config();

const dbAcademico = mysql.createPool({
  host: process.env.DB_ACADEMICO_HOST || 'localhost',
  port: process.env.DB_ACADEMICO_PORT || 3306,
  user: process.env.DB_ACADEMICO_USER || 'root',
  password: process.env.DB_ACADEMICO_PASSWORD || '',
  database: process.env.DB_ACADEMICO_NAME || 'db_academico',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

module.exports = dbAcademico;
