// @ts-nocheck
import { ExecArgs } from "@medusajs/framework/types"
import { deleteProductsWorkflow } from "@medusajs/medusa/core-flows"

export default async function deleteDuplicates({ container }: ExecArgs) {
  const logger = container.resolve("logger");
  
  const duplicateIds = [
    "prod_01KNVCD4D775BEWJ5DNDCD91QK",
    "prod_01KNVCVXB05XEACNRJSBE64X48",
    "prod_01KNVD5099HVEAKPR4VK9GBM1F"
  ];

  logger.info(`>>> CLEANUP: Deleting ${duplicateIds.length} duplicate products...`);

  await deleteProductsWorkflow(container).run({
    input: {
      ids: duplicateIds
    }
  });

  logger.info(">>> CLEANUP: SUCCESS! 🏆 Your product list is now clean and tidy.");
}
