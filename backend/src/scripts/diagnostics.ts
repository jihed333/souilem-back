import { IRegionModuleService, IApiKeyModuleService } from "@medusajs/types";
import { Modules } from "@medusajs/utils";

export default async function diagnostics({ container }) {
  console.log("--- DATABASE DIAGNOSTICS ---");
  
  const regionService: IRegionModuleService = container.resolve(Modules.REGION);
  const apiKeyService: IApiKeyModuleService = container.resolve(Modules.API_KEY);

  try {
    const regions = await regionService.listRegions({}, { take: 10 });
    console.log("Regions found:", regions.length);
    if (regions.length > 0) {
      console.log("First Region Name:", regions[0].name);
      console.log("First Region Currency:", (regions[0] as any).currency_code);
    } else {
      console.warn("CRITICAL: No regions found in database. Cart creation WILL fail.");
    }

    const apiKeys = await apiKeyService.listApiKeys({ type: "publishable" }, { take: 10 });
    console.log("Publishable Keys found:", apiKeys.length);
    if (apiKeys.length > 0) {
      console.log("Key Tokens:", apiKeys.map(k => k.token));
    } else {
      console.warn("WARNING: No publishable API keys found.");
    }

  } catch (err) {
    console.error("Diagnostics Error:", err.message);
  }
}
