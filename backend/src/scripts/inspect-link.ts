import { ExecArgs } from "@medusajs/framework/types"

export default async function inspectLink({ container }: ExecArgs) {
  const logger = container.resolve("logger")
  const link = container.resolve("remoteLink")
  
  logger.info(">>> [T-IQ] Inspecting Remote Link Interface...")
  logger.info("Methods: " + JSON.stringify(Object.getOwnPropertyNames(Object.getPrototypeOf(link))))
}
