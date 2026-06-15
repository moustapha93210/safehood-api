import "dotenv/config"
import { createPool, type Pool } from "mysql2/promise"


let pool: Pool | null = null;

export const connectDB = async (): Promise<Pool> => {
  if (pool) return pool;

pool = createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  });

  const connection = await pool.getConnection();
  connection.release();

  console.log("Connected to MariaDB");

  return pool;
};

export const getDB = (): Pool => {
  if (!pool) {
    throw new Error("Database not connected. Call connectDB() first.");
  }

  return pool;
};

export const closeDB = async (): Promise<void> => {
  if (pool) {
    await pool.end();
    pool = null;
  }
};
