
// @ts-nocheck
import { ExecArgs } from "@medusajs/framework/types"
import { 
  linkSalesChannelsToProductWorkflow,
  updateProductsWorkflow
} from "@medusajs/medusa/core-flows"
import { 
  Modules,
  ContainerRegistrationKeys
} from "@medusajs/framework/utils"

export default async function forcePublish({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  
  const productId = "prod_01KNVBQ3QT8SYM6EDWY5D99MR8";
  const salesChannelId = "sc_01KNSDSTNRG6NET8R29GMEF9RT";

  logger.info(">>> FORCE PUBLISH: Starting...");

  // 1. Force state to PUBLISHED
  logger.info(">>> Setting status to PUBLISHED...");
  await updateProductsWorkflow(container).run({
    input: {
      selector: { id: [productId] },
      update: { status: "published" }
    }
  });

  // 2. Official Link to Sales Channel
  logger.info(">>> Officially linking to Sales Channel...");
  await linkSalesChannelsToProductWorkflow(container).run({
    input: {
      id: productId,
      add: [salesChannelId]
    }
  });

  logger.info(">>> FORCE PUBLISH: SUCCESS! 🏆 table-1 is now officially broadcasted.");
}
