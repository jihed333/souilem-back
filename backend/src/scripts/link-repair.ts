import { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { createCustomersWorkflow } from "@medusajs/medusa/core-flows"

export default async function linkRepair({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const link = container.resolve(ContainerRegistrationKeys.LINK)

  logger.info(">>> [T-IQ] Starting Account Link Repair...")

  try {
    // 1. Get all Auth Users
    const { data: authUsers } = await query.graph({
      entity: "auth_user",
      fields: ["id", "email"],
    })
    logger.info(`Found ${authUsers.length} Auth Users. Checking links...`)

    for (const authUser of authUsers) {
      if (!authUser.email) continue

      // 2. Check if linked to Customer
      const { data: customers } = await query.graph({
        entity: "customer",
        fields: ["id", "email"],
        filters: { email: authUser.email },
      })

      let customerId: string | null = null

      if (customers.length === 0) {
        logger.info(`Creating customer for ${authUser.email}...`)
        const { result: newCustomers } = await createCustomersWorkflow(container).run({
          input: {
            customersData: [{ email: authUser.email }],
          },
        })
        customerId = newCustomers[0].id
      } else {
        customerId = customers[0].id
      }

      // 3. Create Link
      logger.info(`Attempting to link Auth User ${authUser.id} to Customer ${customerId}...`)
      try {
        await link.create([
          {
            [Modules.AUTH]: {
              auth_user_id: authUser.id,
            },
            [Modules.CUSTOMER]: {
              customer_id: customerId,
            },
          }
        ])
        logger.info(`✅ Successfully linked ${authUser.email}`)
      } catch (linkError) {
        logger.error(`❌ Link creation failed for ${authUser.email}: ${linkError.message}`)
      }
    }

    logger.info("🚀 [T-IQ] Link Repair Complete! The 'My Orders' page should work now.")
  } catch (error) {
    logger.error("❌ Link Repair failed: " + error.message)
  }
}
