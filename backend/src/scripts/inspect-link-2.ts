// @ts-nocheck
import { ExecArgs } from "@medusajs/framework/types"

export default async function inspectLink({ container }: ExecArgs) {
  const logger = container.resolve("logger")
  const link = container.resolve("remoteLink")
  
  logger.info(">>> [T-IQ] Inspecting Remote Link Interface (RETRY)...")
  logger.info("Keys: " + JSON.stringify(Object.keys(link)))
  
  try {
      const defs = link.getDefinitions()
      logger.info(`Found ${defs.length} link definitions.`)
      defs.forEach(d => logger.info(` - ${d.label} [${Object.keys(d.servicesConfig).join(", ")}]`))
  } catch (e) {
      logger.error("❌ Link definitions not available via getDefinitions: " + e.message)
      
      // Try to find the internal link registry
      logger.info("Internal Registry: " + JSON.stringify(link.linkRegistry))
  }
}
