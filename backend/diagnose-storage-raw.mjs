import https from 'https';
import fs from 'fs';
import path from 'path';

// 📚 TEACHER NOTE: This script tests your Cloud Storage without needing any libraries!
const envContent = fs.readFileSync(path.join(process.cwd(), '.env'), 'utf8');
const sURL = envContent.match(/SUPABASE_URL=(.*)/)?.[1]?.trim();
const sKey = envContent.match(/SUPABASE_SERVICE_ROLE_KEY=(.*)/)?.[1]?.trim();
const sBucket = envContent.match(/SUPABASE_BUCKET=(.*)/)?.[1]?.trim() || "medusa-public";

async function testSupabase() {
    console.log("🔍 DIAGNOSTIC: Checking Supabase Storage Authorisation...");
    console.log("📡 URL:", sURL);
    console.log("📦 Bucket:", sBucket);

    const ref = sURL.split('//')[1].split('.')[0];
    const testUrl = `https://${ref}.supabase.co/storage/v1/object/list/${sBucket}`;

    const options = {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${sKey}`,
            'Content-Type': 'application/json',
            'apikey': sKey
        }
    };

    const req = https.request(testUrl, options, (res) => {
        let data = '';
        res.on('data', (chunk) => data += chunk);
        res.on('end', () => {
            if (res.statusCode === 200) {
                console.log("✅ SUCCESS: Your Keys are VALID! Supabase says 'Welcome'.");
                console.log("📂 Files found in bucket:", JSON.parse(data).length);
            } else {
                console.error(`❌ ERROR ${res.statusCode}: Supabase rejected your Key!`);
                console.error("💬 Message:", data);
                console.log("\n💡 NEXT STEP: Go to Supabase > Project Settings > API and copy the 'service_role' (secret) key!");
            }
        });
    });

    req.on('error', (e) => {
        console.error("❌ PHYSICAL ERROR: Could not reach Supabase. Check your internet or URL!");
    });

    req.write(JSON.stringify({ prefix: "" }));
    req.end();
}

testSupabase();
