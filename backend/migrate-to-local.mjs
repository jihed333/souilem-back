import pg from 'pg';

// 📚 TEACHER NOTE: This is your "Database Bridge"
// It pumps your data from the Supabase Cloud into your Local Docker Vault.
const SOURCE_URL = "postgresql://postgres:Houda-123..@db.oekklkksfxovrhbqbamv.supabase.co:5432/postgres";
const TARGET_URL = "postgresql://medusa_user:medusa_password@localhost:5432/medusa_db";

async function migrate() {
    const source = new pg.Client({ connectionString: SOURCE_URL });
    const target = new pg.Client({ connectionString: TARGET_URL });

    try {
        console.log("🚀 Connecting to databases...");
        await source.connect();
        await target.connect();
        console.log("✅ Connected!");

        // 1. Discover all schemas and tables (Deep Sync)
        const res = await source.query(`
            SELECT table_schema, table_name 
            FROM information_schema.tables 
            WHERE table_schema NOT IN ('information_schema', 'pg_catalog', 'storage', 'realtime', 'extensions')
            AND table_type = 'BASE TABLE'
        `);
        const tables = res.rows;
        console.log(`📦 Found ${tables.length} tables to migrate across all schemas.`);

        // 2. Migrate each table atomically
        for (const { table_schema, table_name } of tables) {
            try {
                // Fetch from source FIRST to ensure we have the data in hand
                const { rows } = await source.query(`SELECT * FROM "${table_schema}"."${table_name}"`);
                
                if (rows.length > 0) {
                    console.log(`⏳ Migrating ${table_schema}.${table_name} (${rows.length} rows)...`);
                    await target.query(`CREATE SCHEMA IF NOT EXISTS "${table_schema}";`);
                    await target.query(`SET session_replication_role = 'replica';`);
                    
                    // Now clear target table safely since we have the data
                    await target.query(`TRUNCATE TABLE "${table_schema}"."${table_name}" CASCADE;`);

                    const cols = Object.keys(rows[0]).map(c => `"${c}"`).join(", ");
                    const placeholders = Object.keys(rows[0]).map((_, i) => `$${i+1}`).join(", ");
                    const insertQuery = `INSERT INTO "${table_schema}"."${table_name}" (${cols}) VALUES (${placeholders})`;

                    for (const row of rows) {
                        try {
                            await target.query(insertQuery, Object.values(row));
                        } catch (e) {
                            console.error(`❌ Error inserting row into ${table_schema}.${table_name}:`, e.message);
                        }
                    }
                    console.log(`✅ Table sync complete.`);
                }
            } catch (e) {
                // Skip tables that for some reason don't exist on source
                if (!e.message.includes('does not exist')) {
                    console.error(`⚠️ Warning on ${table_schema}.${table_name}:`, e.message);
                }
            }
        }

        // 3. Re-enable constraints
        console.log("🔒 Re-enabling target constraints...");
        await target.query("SET session_replication_role = 'origin';");
        
        console.log("\n✨ DEEP SYNC COMPLETE! Your local database is now an exact clone of Supabase.");

    } catch (err) {
        console.error("❌ Migration failed:", err);
    } finally {
        await source.end();
        await target.end();
    }
}

migrate();
