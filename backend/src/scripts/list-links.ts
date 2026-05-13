// @ts-nocheck
import { ExecArgs } from "@medusajs/framework/types"

export default async function listLinks({ container }: ExecArgs) {
  const logger = container.resolve("logger")
  const link = container.resolve("remoteLink")
  
  logger.info(">>> [T-IQ] Listing all Remote Link Definitions...")

  try {
    const definitions = link.getDefinitions()
    definitions.forEach(def => {
        logger.info(` - ${def.label}: [${Object.keys(def.servicesConfig).join(", ")}]`)
    })
  } catch (error) {
    logger.error("❌ Failed to list links: " + error.message)
  }
}
