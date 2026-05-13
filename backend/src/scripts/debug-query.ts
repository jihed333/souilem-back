import { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"

export default async function debugQuery({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)

  logger.info(">>> [T-IQ] Debugging Medusa Graph Query...")

  try {
    // 1. Try common entity names
    const entities = ["auth_user", "customer", "user"]
    
    for (const entity of entities) {
      try {
        const { data } = await query.graph({
          entity: entity,
          fields: ["id", "email"],
        })
        logger.info(`✅ Entity '${entity}': Found ${data.length} records.`)
        if (data.length > 0) {
          logger.info(`   Sample: ${JSON.stringify(data[0])}`)
        }
      } catch (e) {
        logger.error(`❌ Entity '${entity}' failed: ${e.message}`)
      }
    }

  } catch (error) {
    logger.error("❌ Debug Query failed: " + error.message)
  }
}
