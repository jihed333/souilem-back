// @ts-nocheck
import { ExecArgs } from "@medusajs/framework/types"
import { Modules } from "@medusajs/framework/utils"

export default async function fetchKeys({ container }: ExecArgs) {
  const logger = container.resolve("logger")
  
  logger.info(">>> [T-IQ] Attempting to find PublishableKey Service...")

  try {
    // In Medusa v2, the service name is often "api_key" or "publishable_key"
    const service = container.resolve("api_key") 
    const keys = await service.list({
      // Filters
    })
    
    logger.info(`✅ Found ${keys.length} API Keys:`)
    keys.forEach(k => logger.info(` - [${k.type}] ${k.title}: ${k.token}`))
  } catch (error) {
    logger.error("❌ Failed to fetch via 'api_key' service: " + error.message)
    
    try {
        const service2 = container.resolve("publishable_key")
        const keys2 = await service2.list({})
        logger.info(`✅ Found ${keys2.length} Publishable Keys:`)
        keys2.forEach(k => logger.info(` - ${k.title}: ${k.id}`))
    } catch (e2) {
        logger.error("❌ Failed to fetch via 'publishable_key' service: " + e2.message)
    }
  }
}
