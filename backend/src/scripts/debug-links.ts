import { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"

export default async function debugLinks({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const link = container.resolve(ContainerRegistrationKeys.LINK)

  logger.info(">>> [T-IQ] Debugging Medusa Link Module...")

  // In Medusa v2, the link module has a way to list definitions or we can just try to inspect it.
  // We can also try the 'query' graph for the link itself.
  
  try {
     // Let's try to query the graph for the link entity directly
     // For Auth and Customer, the link is usually named 'auth_customer' or similar.
     const query = container.resolve(ContainerRegistrationKeys.QUERY)
     
     const { data: links } = await query.graph({
       entity: "auth_customer", // Guessing the name
       fields: ["*"],
     })
     logger.info(`✅ Link 'auth_customer' found with ${links.length} records.`)
  } catch (e) {
     logger.error(`❌ Link query failed: ${e.message}`)
  }
}
