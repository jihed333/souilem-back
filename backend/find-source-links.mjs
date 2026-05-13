import pg from 'pg';

const SOURCE_URL = "postgresql://postgres:Houda-123..@db.oekklkksfxovrhbqbamv.supabase.co:5432/postgres";

async function findLinkTables() {
    const client = new pg.Client({ connectionString: SOURCE_URL });
    await client.connect();
    
    const query = `
        SELECT table_schema, table_name 
        FROM information_schema.columns 
        WHERE column_name IN ('product_id', 'image_id')
        AND table_schema NOT IN ('information_schema', 'pg_catalog')
    `;
    
    const res = await client.query(query);
    console.log("Potential Link Tables on Source:", res.rows);
    
    await client.end();
}

findLinkTables();
