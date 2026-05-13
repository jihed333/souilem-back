import { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"

export default async function exhaustiveLinkDebug({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const link = container.resolve(ContainerRegistrationKeys.LINK)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)

  logger.info(">>> [T-IQ] EXHAUSTIVE LINK DEBUG START")

  try {
    // 1. Get the user's Auth ID
    const { data: authUsers } = await query.graph({
      entity: "auth_user",
      fields: ["id", "email"],
      filters: { email: "henifawez9@gmail.com" }
    })

    if (authUsers.length === 0) {
      logger.error("❌ User henifawez9@gmail.com not found in Auth module")
      return
    }

    const authId = authUsers[0].id
    logger.info(`Found Auth ID: ${authId}`)

    // 2. Get the Customer ID
    const { data: customers } = await query.graph({
      entity: "customer",
      fields: ["id", "email"],
      filters: { email: "henifawez9@gmail.com" }
    })

    if (customers.length === 0) {
      logger.error("❌ User henifawez9@gmail.com not found in Customer module")
      return
    }

    const customerId = customers[0].id
    logger.info(`Found Customer ID: ${customerId}`)

    // 3. Inspect Links for this user
    // In Medusa v2, we can query links through the graph too
    const { data: links } = await query.graph({
      entity: "auth",
      fields: ["id", "email", "customer.*"],
      filters: { id: authId }
    })
    
    logger.info(`Link Check result: ${JSON.stringify(links[0])}`)

    // 4. Try Force Linking with various variations
    const variations = [
      { [Modules.AUTH]: { auth_user_id: authId }, [Modules.CUSTOMER]: { customer_id: customerId } },
      { [Modules.AUTH]: { id: authId }, [Modules.CUSTOMER]: { id: customerId } },
      { auth: { auth_user_id: authId }, customer: { customer_id: customerId } }
    ]

    for (const v of variations) {
      try {
        logger.info(`Trying link variation: ${JSON.stringify(v)}`)
        await link.create([v] as any)
        logger.info("✅ SUCCESS! Link created.")
        break
      } catch (e) {
        logger.warn(`❌ Variation failed: ${e.message}`)
      }
    }

  } catch (error) {
    logger.error("❌ Exhaustive Debug failed: " + error.message)
  }
}
