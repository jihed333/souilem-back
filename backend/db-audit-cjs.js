const { Client } = require('pg');

const connectionString = "postgresql://postgres.oekklkksfxovrhbqbamv:Houda-123..@aws-1-eu-central-1.pooler.supabase.com:5432/postgres";

async function checkDb() {
  const client = new Client({ connectionString });
  try {
    await client.connect();
    console.log("Connected to DB!");

    const resRegions = await client.query('SELECT * FROM region LIMIT 10;');
    console.log("Regions found:", resRegions.rowCount);
    if (resRegions.rowCount > 0) {
      console.log("First Region name:", resRegions.rows[0].name);
    }

    const resApiKeys = await client.query("SELECT * FROM api_key WHERE type = 'publishable' LIMIT 10;");
     console.log("Publishable Keys found:", resApiKeys.rowCount);
    if (resApiKeys.rowCount > 0) {
       console.log("Keys found:", resApiKeys.rows.map(k => k.token));
    }
  } catch (err) {
    console.error("DB Error:", err.message);
  } finally {
    await client.end();
  }
}

checkDb();
