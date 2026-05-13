import fs from 'fs';
import path from 'path';

const filePath = '/apps/souilem/backend/node_modules/@medusajs/promotion/dist/services/promotion-module.js';

if (fs.existsSync(filePath)) {
    let content = fs.readFileSync(filePath, 'utf8');
    
    // Fix the broken SQL query string by removing the stray dot
    const brokenPattern = /ppr\\n' \+\s+'\s+\.promotion_id/g;
    const fixedContent = content.replace(brokenPattern, "ppr\\n' + '");

    // Also fix any other similar patterns seen in logs
    const fixedContent2 = fixedContent.replace(/ppr\.promotion_id\s+\.promotion_id/g, "ppr.promotion_id");
    
    // Force computeActions to be simpler if possible, but let's try just the SQL fix first
    fs.writeFileSync(filePath, fixedContent2);
    console.log("Patch applied successfully.");
} else {
    console.log("File not found: " + filePath);
}
