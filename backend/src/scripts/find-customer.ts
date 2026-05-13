import { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"

export default async function findCustomer({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)

  logger.info(">>> [T-IQ] Finding Customer for henifawez9@gmail.com...")

  try {
    const { data: customers } = await query.graph({
      entity: "customer",
      fields: ["id", "email"],
      filters: { email: "henifawez9@gmail.com" }
    })

    if (customers.length > 0) {
      logger.info(`✅ Found Customer: ${JSON.stringify(customers[0])}`)
    } else {
      logger.error("❌ No customer found for this email.")
    }
  } catch (error) {
    logger.error("❌ Search failed: " + error.message)
  }
}
