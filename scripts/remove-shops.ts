import type pg from "pg";

/**
 * Deletes whole shops. Tables point at each other, so it goes round until all
 * are empty. Only tests and the demo use this, with the owner's database login.
 */
export async function removeShops(admin: pg.Pool, ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  if (!ids.every((id) => /^[0-9a-f-]{36}$/.test(id))) throw new Error("Not a business ID");
  const list = ids.map((id) => `'${id}'`).join(",");
  await admin.query(`
    do $$
    declare name text;
    begin
      for round in 1..10 loop
        for name in select c.table_name from information_schema.columns c
          join information_schema.tables t using (table_schema, table_name)
          where c.table_schema = 'public' and c.column_name = 'business_id' and t.table_type = 'BASE TABLE'
        loop
          begin
            execute format('delete from %I where business_id in (${list.replaceAll("'", "''")})', name);
          exception when foreign_key_violation then null;
          end;
        end loop;
      end loop;
      delete from businesses where id in (${list});
    end $$;`);
}
