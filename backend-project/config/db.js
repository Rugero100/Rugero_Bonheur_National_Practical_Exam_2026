import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

// Connection pool to the SMS MySQL database
const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || "smsuser",
  password: process.env.DB_PASSWORD || "smspassword",
  database: process.env.DB_NAME || "SMS",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

export default pool;
