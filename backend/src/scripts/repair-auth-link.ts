import { ExecArgs } from "@medusajs/framework/types"
import { Modules } from "@medusajs/framework/utils"

/**
 * 📚 T-IQ MAGIC: Final Auth Repair
 */
export default async function repairAuth({ container }: ExecArgs) {
  const logger = container.resolve("logger")
  const link = container.resolve("remoteLink")
  
  // IDs from the user's Token and Database
  const authId = "authid_01KN1PVG5MMYEJ6WXPXHV6XWEB";
  const customerId = "cus_01KN1PWHD4RRSRFV1SS4D0FV62";

  logger.info(`>>> [T-IQ] Repairing Link for Auth: ${authId} -> Customer: ${customerId}...`)

  try {
    // In Medusa v2, we MUST use the correct module key order.
    // Let's try BOTH combinations to be safe.
    try {
        await link.create([
          {
            [Modules.AUTH]: {
              auth_identity_id: authId,
            },
            [Modules.CUSTOMER]: {
              customer_id: customerId,
            },
          }
        ])
        logger.info("✅ Combinator A Succeeded!")
    } catch (e1) {
        logger.warn("⚠️ Combinator A failed. Trying B...")
        await link.create([
            {
              [Modules.AUTH]: {
                id: authId,
              },
              [Modules.CUSTOMER]: {
                id: customerId,
              },
            }
          ])
        logger.info("✅ Combinator B Succeeded!")
    }

  } catch (error) {
    logger.error("❌ Link Repair failed: " + error.message)
  }
}
