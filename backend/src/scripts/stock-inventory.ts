
// @ts-nocheck
import { ExecArgs } from "@medusajs/framework/types"
import { 
  createInventoryItemsWorkflow,
  createInventoryLevelsWorkflow
} from "@medusajs/medusa/core-flows"
import { 
  Modules,
  ContainerRegistrationKeys
} from "@medusajs/framework/utils"

export default async function stockInventory({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const link = container.resolve(ContainerRegistrationKeys.LINK);
  
  const variantId = "variant_01KNVBQ3T6GVGQ4K1PP0YE9Z14";
  const locationId = "sloc_01KNVK1FJR18GV5JFB1G238YN7"; // Tunisia Warehouse

  logger.info(">>> STOCKING: Starting...");

  // 1. Create Inventory Item
  logger.info(">>> Creating Inventory Item...");
  const { result: inventoryItems } = await createInventoryItemsWorkflow(container).run({
    input: {
      items: [
        {
          sku: "TABLE-001",
          description: "Standard Table",
        }
      ]
    }
  });
  const inventoryItem = inventoryItems[0];

  // 2. Link Variant to Inventory Item
  logger.info(">>> Linking Variant to Inventory...");
  await link.create({
    [Modules.PRODUCT]: {
      variant_id: variantId,
    },
    [Modules.INVENTORY]: {
      inventory_item_id: inventoryItem.id,
    },
  });

  // 3. Create Inventory Level (The Stock!)
  logger.info(">>> Adding 100 units to warehouse...");
  await createInventoryLevelsWorkflow(container).run({
    input: {
      inventory_levels: [
        {
          inventory_item_id: inventoryItem.id,
          location_id: locationId,
          stocked_quantity: 100,
        }
      ]
    }
  });

  logger.info(">>> STOCKING: SUCCESS! 🏆 100 units of 'table-1' are now in stock in Tunisia.");
}
