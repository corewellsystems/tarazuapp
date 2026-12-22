/**
 * Creates the two limited database roles. Safe to run again.
 *
 * Roles made in the Neon console can skip Row Level Security, so these are made
 * here with SQL instead.
 */
import pg from "pg";

const client = new pg.Client({ connectionString: process.env.DATABASE_ADMIN_URL });
await client.connect();

for (const url of [process.env.DATABASE_URL!, process.env.DATABASE_PLATFORM_URL!]) {
  const { username, password } = new URL(url);
  const role = decodeURIComponent(username);
  const name = pg.escapeIdentifier(role);
  const secret = pg.escapeLiteral(decodeURIComponent(password));

  const find = "select rolsuper, rolbypassrls from pg_roles where rolname = $1";
  const exists = (await client.query(find, [role])).rowCount === 1;
  await client.query(
    exists
      ? `alter role ${name} login password ${secret}`
      : `create role ${name} login password ${secret} nosuperuser nobypassrls nocreatedb nocreaterole`,
  );

  const [result] = (await client.query(find, [role])).rows;
  if (result.rolsuper || result.rolbypassrls) {
    throw new Error(`${role} can skip Row Level Security. Delete this role and run db:setup again.`);
  }
  console.log(`Role ${role} is ready and cannot skip Row Level Security.`);
}

// New tables are open to the app's role by default. The migrations then take
// away what it should not do. The platform role gets nothing by default.
await client.query(`
  grant usage on schema public to tarazu_app;
  alter default privileges in schema public grant select, insert, update, delete on tables to tarazu_app;
`);
await client.end();
