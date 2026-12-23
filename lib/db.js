import pg from "pg";

const { Pool } = pg;

// Keep PostgreSQL DATE columns (OID 1082) as exact 'YYYY-MM-DD' strings
// so IST/local timezone conversion never shifts the date back by 1 day.
pg.types.setTypeParser(1082, (val) => val);

// Reuse a single pool across hot reloads in development
const globalForPg = globalThis;
const pool =
  globalForPg.__pgPool ||
  new Pool({
    connectionString: process.env.DATABASE_URL,
  });

if (process.env.NODE_ENV !== "production") {
  globalForPg.__pgPool = pool;
}

// Tagged-template helper matching the neon() API:
//   const rows = await sql`select * from tasks where id = ${id}`;
export async function sql(strings, ...values) {
  let text = "";
  for (let i = 0; i < strings.length; i++) {
    text += strings[i];
    if (i < values.length) {
      text += `$${i + 1}`;
    }
  }
  const result = await pool.query(text, values);
  return result.rows;
}
