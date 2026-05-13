import { 
  createRegionsWorkflow,
  updateStoresWorkflow,
} from "@medusajs/medusa/core-flows"
import { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"

export default async function setupStore({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const storeModuleService = container.resolve(Modules.STORE)
  const regionModuleService = container.resolve(Modules.REGION)

  logger.info(">>> [T-IQ] Starting Store Setup for TND...")

  try {
    // 1. Ensure Store supports TND
    const [store] = await storeModuleService.listStores()
    await updateStoresWorkflow(container).run({
      input: {
        selector: { id: store.id },
        update: {
          supported_currencies: [
            { currency_code: "tnd", is_default: true },
            { currency_code: "usd" }
          ]
        }
      }
    })
    logger.info("✅ Store updated with TND as default currency.")

    // 2. Ensure Tunisia Region exists
    const regions = await regionModuleService.listRegions({ name: "Tunisia" })
    if (regions.length === 0) {
      await createRegionsWorkflow(container).run({
        input: {
          regions: [
            {
              name: "Tunisia",
              currency_code: "tnd",
              countries: ["tn"],
              payment_providers: ["manual_manual"]
            }
          ]
        }
      })
      logger.info("✅ Tunisia Region created and linked to Manual Payment.")
    } else {
       logger.info("ℹ️ Tunisia Region already exists.")
    }

    logger.info("🚀 [T-IQ] Store Setup Complete! Carts and Checkout should work now.")
  } catch (error) {
    logger.error("❌ Setup failed: " + error.message)
  }
}
