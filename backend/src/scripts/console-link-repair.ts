import { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { createCustomersWorkflow } from "@medusajs/medusa/core-flows"

export default async function consoleLinkRepair({ container }: ExecArgs) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const link = container.resolve(ContainerRegistrationKeys.LINK)

  console.log(">>> [T-IQ] BEGIN CONSOLE LINK REPAIR");

  try {
    const { data: authUsers } = await query.graph({
      entity: "auth_user",
      fields: ["id", "email"],
    })

    console.log(`>>> Found ${authUsers.length} Auth Users.`);

    for (const authUser of authUsers) {
      console.log(`>>> Checking Auth User: ${authUser.email} (${authUser.id})`);
      
      const { data: customers } = await query.graph({
        entity: "customer",
        fields: ["id", "email"],
        filters: { email: authUser.email },
      })

      let customerId: string | null = null;
      if (customers.length === 0) {
        console.log(`>>> Creating customer for ${authUser.email}...`);
        const { result: newCustomers } = await createCustomersWorkflow(container).run({
          input: {
            customersData: [{ email: authUser.email }],
          },
        })
        customerId = newCustomers[0].id;
      } else {
        customerId = customers[0].id;
        console.log(`>>> Customer already exists: ${customerId}`);
      }

      console.log(`>>> Creating link for ${authUser.email}...`);
      await link.create([
        {
          [Modules.AUTH]: {
            auth_user_id: authUser.id,
          },
          [Modules.CUSTOMER]: {
            customer_id: customerId,
          },
        }
      ]);
      console.log(`>>> ✅ LINK CREATED for ${authUser.email}`);
    }

    console.log(">>> [T-IQ] END CONSOLE LINK REPAIR");
  } catch (error) {
    console.log(">>> ❌ ERROR: " + error.message);
  }
}
