import { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"

export default async function debugModuleKeys({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  
  logger.info(">>> [T-IQ] Debugging Module Keys...")
  logger.info(`Modules.AUTH: ${Modules.AUTH}`)
  logger.info(`Modules.CUSTOMER: ${Modules.CUSTOMER}`)

  const link = container.resolve(ContainerRegistrationKeys.LINK)
  // Check if we can describe the link module
  logger.info(">>> [T-IQ] Attempting to list link definitions...")
  
  // Try to find the link by checking common combinations
  const combinations = [
    ["auth", "customer"],
    ["auth_user", "customer"],
    ["authentication", "customer"]
  ]

  for (const [m1, m2] of combinations) {
    try {
      // In Medusa v2, we can check if a link exists between two modules
      // This is just a guess at the API, but let's try to query the graph for them together
      const query = container.resolve(ContainerRegistrationKeys.QUERY)
      const { data } = await query.graph({
        entity: m1,
        fields: ["id", "email", `${m2}.id`],
      })
      logger.info(`✅ Querying ${m1} with ${m2} worked! Records: ${data.length}`)
      if (data.length > 0) {
        logger.info(`   Link data: ${JSON.stringify(data[0])}`)
      }
    } catch (e) {
      logger.error(`❌ Querying ${m1} with ${m2} failed: ${e.message}`)
    }
  }
}
