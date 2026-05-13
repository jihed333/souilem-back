import pkg from 'pg';
const { Client } = pkg;

const connectionString = "postgresql://postgres.oekklkksfxovrhbqbamv:Houda-123..@aws-1-eu-central-1.pooler.supabase.com:5432/postgres";

async function getKey() {
  const client = new Client({ connectionString });
  try {
    await client.connect();
    const res = await client.query("SELECT token FROM api_key WHERE type = 'publishable' LIMIT 1;");
    if (res.rowCount > 0) {
      console.log("NEW_KEY:" + res.rows[0].token);
    }
  } catch (err) {
    console.error(err.message);
  } finally {
    await client.end();
  }
}
getKey();
