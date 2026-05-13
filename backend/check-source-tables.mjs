import pg from 'pg';

const SOURCE_URL = "postgresql://postgres:Houda-123..@db.oekklkksfxovrhbqbamv.supabase.co:5432/postgres";

async function findImageTables() {
    const client = new pg.Client({ connectionString: SOURCE_URL });
    await client.connect();
    const res = await client.query("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_name LIKE '%image%'");
    console.log("Found tables:", res.rows);
    await client.end();
}

findImageTables();
