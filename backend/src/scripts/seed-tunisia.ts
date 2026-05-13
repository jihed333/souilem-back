// @ts-nocheck
import { ExecArgs } from "@medusajs/framework/types"
import { 
  IFulfillmentModuleService,
  IRegionModuleService,
} from "@medusajs/framework/types"
import { 
  Modules,
  ContainerRegistrationKeys,
  ProductStatus
} from "@medusajs/framework/utils"
import {
  createShippingOptionsWorkflow,
  createShippingProfilesWorkflow,
  createStockLocationsWorkflow,
  linkSalesChannelsToStockLocationWorkflow
} from "@medusajs/medusa/core-flows";

export default async function seedTunisia({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const link = container.resolve(ContainerRegistrationKeys.LINK);
  const fulfillmentModuleService = container.resolve(Modules.FULFILLMENT);
  
  const regionId = "reg_01KNVBJ46MA9MZF9ANW396Z4MA" // Tunisie
  const salesChannelId = "sc_01KNSDSTNRG6NET8R29GMEF9RT" // Webshop
  
  logger.info(">>> TUNISIA SEED: Starting...");

  // 1. Create Stock Location
  logger.info(">>> Creating Stock Location...");
  const { result: stockLocationResult } = await createStockLocationsWorkflow(
    container
  ).run({
    input: {
      locations: [
        {
          name: "Tunisia Warehouse",
          address: {
            city: "sousse",
            country_code: "TN",
            address_1: "Main Street",
          },
        },
      ],
    },
  });
  const stockLocation = stockLocationResult[0];

  // 2. Link Sales Channel to Stock Location (THE MISSING KEY)
  logger.info(">>> Linking Sales Channel to Warehouse...");
  await linkSalesChannelsToStockLocationWorkflow(container).run({
    input: {
      id: stockLocation.id,
      add: [salesChannelId],
    },
  });

  // 3. Link Provider to Stock Location
  await link.create({
    [Modules.STOCK_LOCATION]: {
      stock_location_id: stockLocation.id,
    },
    [Modules.FULFILLMENT]: {
      fulfillment_provider_id: "manual_manual",
    },
  });

  // 3. Create Fulfillment Set & Service Zone
  logger.info(">>> Creating Fulfillment Set & Zone...");
  const shippingProfiles = await fulfillmentModuleService.listShippingProfiles({
    type: "default",
  });
  let shippingProfile = shippingProfiles.length ? shippingProfiles[0] : null;

  const fulfillmentSet = await fulfillmentModuleService.createFulfillmentSets({
    name: "Tunisia Warehouse delivery",
    type: "shipping",
    service_zones: [
      {
        name: "Tunisia",
        geo_zones: [
          {
            country_code: "tn",
            type: "country",
          }
        ],
      },
    ],
  });

  // 4. Link Stock Location to Fulfillment Set
  await link.create({
    [Modules.STOCK_LOCATION]: {
      stock_location_id: stockLocation.id,
    },
    [Modules.FULFILLMENT]: {
      fulfillment_set_id: fulfillmentSet.id,
    },
  });

  // 5. Create Shipping Option
  logger.info(">>> Creating Shipping Option...");
  await createShippingOptionsWorkflow(container).run({
    input: [
      {
        name: "Standard Delivery",
        price_type: "flat",
        provider_id: "manual_manual",
        service_zone_id: fulfillmentSet.service_zones[0].id,
        shipping_profile_id: shippingProfile.id,
        type: {
          label: "Standard",
          description: "Ship in 1-2 days.",
          code: "standard",
        },
        prices: [
          {
            region_id: regionId,
            amount: 7000,
          },
        ],
        rules: [
          {
            attribute: "enabled_in_store",
            value: "true",
            operator: "eq",
          },
          {
            attribute: "is_return",
            value: "false",
            operator: "eq",
          },
        ],
      }
    ],
  });

  logger.info(">>> TUNISIA SEED: SUCCESS! 🏆 Standard Delivery is now active for Sousse/Tunisia.");
}
