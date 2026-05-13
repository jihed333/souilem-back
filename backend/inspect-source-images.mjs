import pg from 'pg';

const SOURCE_URL = "postgresql://postgres:Houda-123..@db.oekklkksfxovrhbqbamv.supabase.co:5432/postgres";

async function inspectImages() {
    const client = new pg.Client({ connectionString: SOURCE_URL });
    await client.connect();
    
    // Check row count in public.image
    const countRes = await client.query("SELECT COUNT(*) FROM public.image;");
    console.log("Image count on source:", countRes.rows[0].count);

    // Check a few rows
    const rowsRes = await client.query("SELECT * FROM public.image LIMIT 2;");
    console.log("Sample Image rows:", rowsRes.rows);

    await client.end();
}

inspectImages();
