import { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"

export default async function exhaustiveCombinator({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const link = container.resolve(ContainerRegistrationKeys.LINK)

  const AUTH_ID = "auth_user_01KN1PYVAVK49V4K33KHYY73R8";
  const CUSTOMER_ID = "cus_01KMET64CZYW839QSM6Z8M2N5Z";

  const moduleCombinations = [
    { auth: Modules.AUTH, customer: Modules.CUSTOMER },
    { auth: "auth_user", customer: "customer" },
    { auth: "auth", customer: "customer" }
  ];

  const fieldCombinations = [
    { auth: "auth_user_id", customer: "customer_id" },
    { auth: "id", customer: "id" },
    { auth: "auth_id", customer: "customer_id" }
  ];

  logger.info(">>> [T-IQ] Starting Link Combinator Trial...");

  for (const m of moduleCombinations) {
    for (const f of fieldCombinations) {
      const payload = {
        [m.auth]: { [f.auth]: AUTH_ID },
        [m.customer]: { [f.customer]: CUSTOMER_ID }
      };

      try {
        logger.info(`Trying: ${JSON.stringify(payload)}`);
        await link.create([payload] as any);
        logger.info("✅✅✅ SUCCESS! Link created with this combination.");
        return;
      } catch (e) {
        // Quietly try next
      }
    }
  }

  logger.error("❌ All combinations failed.");
}
