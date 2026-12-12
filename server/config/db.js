const path = require("path");
const mysql = require("mysql2/promise");
require("dotenv").config({ path: path.join(__dirname, "../../.env") });

const DB_NAME = process.env.DB_NAME || "swe_society";

const sslConfig =
  process.env.DB_SSL === "true"
    ? { rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== "false" }
    : undefined;

const baseConfig = {
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD ?? "",
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_POOL_LIMIT || 10),
  queueLimit: 0,
  connectTimeout: 10000,
  allowPublicKeyRetrieval: process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL !== "false",
  charset: "utf8mb4",
  dateStrings: true,
  ...(sslConfig ? { ssl: sslConfig } : {})
};

const pool = mysql.createPool({
  ...baseConfig,
  database: DB_NAME
});

/**
 * Creates a standalone connection without selecting a database first,
 * used when initializing the database schema from scratch.
 */
async function createRootConnection() {
  return mysql.createConnection({
    host: baseConfig.host,
    port: baseConfig.port,
    user: baseConfig.user,
    password: baseConfig.password,
    multipleStatements: true,
    connectTimeout: 10000,
    allowPublicKeyRetrieval: baseConfig.allowPublicKeyRetrieval,
    charset: "utf8mb4",
    ...(sslConfig ? { ssl: sslConfig } : {})
  });
}

module.exports = {
  pool,
  DB_NAME,
  createRootConnection
};
