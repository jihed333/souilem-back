import fs from 'fs';
import { Client } from 'pg';

const medusaConfigPath = '/apps/souilem/backend/medusa-config.ts';
const promoModulePath = '/apps/souilem/backend/node_modules/@medusajs/promotion/dist/services/promotion-module.js';

async function run() {
    console.log("Starting global fix...");

    // 1. Comment out promotion module in medusa-config.ts
    if (fs.existsSync(medusaConfigPath)) {
        let content = fs.readFileSync(medusaConfigPath, 'utf8');
        content = content.replace(/\{(\s+)resolve: "@medusajs\/medusa\/promotion",(\s+)\}/g, '// { resolve: "@medusajs/medusa/promotion" }');
        fs.writeFileSync(medusaConfigPath, content);
        console.log("- Promotion module disabled in config.");
    }

    // 2. Fix images in Database
    const client = new Client({
        connectionString: 'postgres://medusa_user:medusa_password@127.0.0.1:5433/medusa_db'
    });
    try {
        await client.connect();
        const res = await client.query("UPDATE image SET url = REPLACE(url, '/souilem/souilem/', '/souilem/') WHERE url LIKE '%/souilem/souilem/%'");
        console.log(`- Repaired ${res.rowCount} image URLs in database.`);
    } catch (e) {
        console.error("- DB Fix Error:", e.message);
    } finally {
        await client.end();
    }

    console.log("Global fix completed. Running build...");
}

run();
