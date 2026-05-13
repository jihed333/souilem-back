import pg from 'pg';

const SOURCE_URL = "postgresql://postgres:Houda-123..@db.oekklkksfxovrhbqbamv.supabase.co:5432/postgres";
const TARGET_URL = "postgresql://medusa_user:medusa_password@localhost:5432/medusa_db";

async function syncImages() {
    const source = new pg.Client({ connectionString: SOURCE_URL });
    const target = new pg.Client({ connectionString: TARGET_URL });

    try {
        console.log("🚀 Connecting to databases...");
        await source.connect();
        await target.connect();
        
        const tables = ['image', 'product_variant_product_image'];

        for (const table of tables) {
            console.log(`⏳ Syncing ${table}...`);
            const { rows } = await source.query(`SELECT * FROM public."${table}"`);
            console.log(`📦 Found ${rows.length} rows on source.`);

            await target.query(`ALTER TABLE public."${table}" DISABLE TRIGGER ALL;`);
            await target.query(`TRUNCATE TABLE public."${table}" CASCADE;`);

            if (rows.length > 0) {
                const cols = Object.keys(rows[0]).map(c => `"${c}"`).join(", ");
                const placeholders = Object.keys(rows[0]).map((_, i) => `$${i+1}`).join(", ");
                const insertQuery = `INSERT INTO public."${table}" (${cols}) VALUES (${placeholders})`;

                for (const row of rows) {
                    try {
                        await target.query(insertQuery, Object.values(row));
                    } catch (e) {
                        console.error(`❌ Error inserting row in ${table}:`, e.message);
                    }
                }
                console.log(`✅ ${table} sync complete!`);
            }
            await target.query(`ALTER TABLE public."${table}" ENABLE TRIGGER ALL;`);
        }

        console.log("\n✨ Image Recovery Complete!");
    } catch (err) {
        console.error("❌ Sync failed:", err);
    } finally {
        await source.end();
        await target.end();
    }
}

syncImages();
