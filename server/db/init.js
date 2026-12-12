const fs = require("fs");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../../.env") });

const { createRootConnection, DB_NAME } = require("../config/db");

async function initDatabase() {
  const schemaPath = path.join(__dirname, "../../database/schema.sql");
  const rawSql = fs.readFileSync(schemaPath, "utf8");
  const sql = rawSql.replace(/`swe_society`/g, `\`${DB_NAME.replace(/`/g, "")}\``);

  const conn = await createRootConnection();
  try {
    await conn.query(sql);
    const dbSafe = DB_NAME.replace(/`/g, "");
    const [cols] = await conn.query(
      `SHOW COLUMNS FROM \`${dbSafe}\`.\`content_items\` LIKE 'image_path'`
    );
    if (!cols.length) {
      await conn.query(
        `ALTER TABLE \`${dbSafe}\`.\`content_items\`
         ADD COLUMN \`image_path\` VARCHAR(500) DEFAULT NULL AFTER \`external_link\``
      );
    }
    console.log(`Database "${DB_NAME}" and all tables initialized successfully.`);
  } finally {
    await conn.end();
  }
}

if (require.main === module) {
  initDatabase()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error("Failed to initialize database:", err.message);
      process.exit(1);
    });
}

module.exports = { initDatabase };
