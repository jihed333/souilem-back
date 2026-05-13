import { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"

export default async function surgicalLink({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const link = container.resolve(ContainerRegistrationKeys.LINK)

  const AUTH_ID = "auth_user_01KN1PYVAVK49V4K33KHYY73R8";
  const CUSTOMER_ID = "cus_01KMET64CZYW839QSM6Z8M2N5Z";

  logger.info(`>>> [T-IQ] Surgically linking Auth ${AUTH_ID} to Customer ${CUSTOMER_ID}...`);

  try {
    await link.create([
      {
        [Modules.AUTH]: {
          auth_user_id: AUTH_ID,
        },
        [Modules.CUSTOMER]: {
          customer_id: CUSTOMER_ID,
        },
      }
    ]);
    logger.info("✅ SUCCESS! Surgical Link Complete.");
  } catch (error) {
    logger.error("❌ Surgical Link failed: " + error.message);
  }
}
