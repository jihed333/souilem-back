import { Client } from 'pg';
import * as dotenv from 'dotenv';

dotenv.config();

const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false
    },
    connectionTimeoutMillis: 10000,
});

async function test() {
    console.log('Testing connection to:', process.env.DATABASE_URL.replace(/:[^:]+@/, ':****@'));
    try {
        await client.connect();
        console.log('✅ SUCCESS: Connected to Supabase!');
        const res = await client.query('SELECT NOW()');
        console.log('DB Time:', res.rows[0].now);
        await client.end();
    } catch (err) {
        console.error('❌ FAILURE:', err.message);
        if (err.stack) console.error(err.stack);
        process.exit(1);
    }
}

test();
