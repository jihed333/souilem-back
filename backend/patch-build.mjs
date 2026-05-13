import fs from 'fs';
import path from 'path';

// Utilise un chemin relatif pour fonctionner partout (Docker ou Local)
const filePath = path.join(process.cwd(), 'node_modules/@medusajs/promotion/dist/services/promotion-module.js');

if (fs.existsSync(filePath)) {
    console.log("Target file found: " + filePath);
    let content = fs.readFileSync(filePath, 'utf8');
    
    // Fix the broken SQL query string by removing the stray dot
    const brokenPattern = /ppr\\n' \+\s+'\s+\.promotion_id/g;
    const fixedContent = content.replace(brokenPattern, "ppr\\n' + '");

    // Also fix any other similar patterns seen in logs
    const fixedContent2 = fixedContent.replace(/ppr\.promotion_id\s+\.promotion_id/g, "ppr.promotion_id");
    
    fs.writeFileSync(filePath, fixedContent2);
    console.log("✅ Patch applied successfully to promotion module.");
} else {
    console.error("❌ File not found: " + filePath);
    // On ne fait pas échouer le build si le fichier n'est pas là (ex: version différente de Medusa)
}
