import { 
  SubscriberConfig, 
  SubscriberArgs,
} from "@medusajs/framework"
import { createCustomersWorkflow } from "@medusajs/medusa/core-flows"
import { Modules } from "@medusajs/framework/utils"

export default async function authUserCreatedHandler({
  event: { data },
  container,
}: SubscriberArgs<any>) {
  console.log("🚀 [SL] Subscriber Triggered: user.created", data);
  const accountHolderId = data.id
  const email = data.email

  // 📚 SL MAGIC: When a Google User arrives, we MUST invite them to the Store!
  // Without this, they are "Logged in" to Auth, but "Nobody" to the Store.
  const query = container.resolve("query")
  const link = container.resolve("link")

  const { data: customers } = await query.graph({
    entity: "customer",
    fields: ["id"],
    filters: { email: email },
  })

  if (customers.length > 0) {
    // 📚 They already exist? Just link them!
    await link.create({
      [Modules.AUTH]: {
        auth_user_id: accountHolderId,
      },
      [Modules.CUSTOMER]: {
        customer_id: customers[0].id,
      },
    })
    return
  }

  // 📚 New user! Create a Customer and link it to Auth.
  const { result: newCustomers } = await createCustomersWorkflow(container).run({
    input: {
      customersData: [{ email }],
    },
  })

  await link.create({
    [Modules.AUTH]: {
      auth_user_id: accountHolderId,
    },
    [Modules.CUSTOMER]: {
      customer_id: newCustomers[0].id,
    },
  })
}

export const config: SubscriberConfig = {
  event: "user.created",
}
