import { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"

export default async function listKeys({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)

  logger.info(">>> [T-IQ] Fetching Publishable Keys from Database...")

  try {
    const { data: keys } = await query.graph({
      entity: "publishable_key",
      fields: ["id", "title"],
    })

    if (keys.length === 0) {
      logger.warn("⚠️ No Publishable Keys found in the database!")
    } else {
      logger.info(`✅ Found ${keys.length} keys:`)
      keys.forEach(k => logger.info(` - ${k.title}: ${k.id}`))
    }
  } catch (error) {
    logger.error("❌ Failed to list keys: " + error.message)
  }
}
