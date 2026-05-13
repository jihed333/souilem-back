// @ts-nocheck
import { ExecArgs } from "@medusajs/framework/types"
import { 
  createFulfillmentSetsWorkflow,
  createShippingOptionsWorkflow,
  createStockLocationsWorkflow
} from "@medusajs/medusa/core-flows"
import { 
  Modules,
  ContainerRegistrationKeys
} from "@medusajs/framework/utils"

export default async function seedShipping({ container }: ExecArgs) {
  const regionId = "reg_01KNVBJ46MA9MZF9ANW396Z4MA" // Tunisie
  const shippingProfileId = "sp_01KNSDS9CQAHGMBVMWKK26KK2R" // Default Shipping Profile
  const providerId = "manual"

  console.log(">>> WORKFLOW BUILD: Starting...")

  // 1. Create Stock Location
  console.log(">>> Building Warehouse...")
  const { result: stockLocation } = await createStockLocationsWorkflow(container).run({
    input: {
      name: "Main Warehouse",
    }
  })

  // 2. Create Fulfillment Set
  console.log(">>> Building Shipping Office & Zone...")
  const { result: fulfillmentSet } = await createFulfillmentSetsWorkflow(container).run({
    input: {
      name: "Tunisia Fulfillment Set",
      type: "shipping",
      service_zones: [
        {
          name: "Tunisia Zone",
          geo_zones: [
            {
              country_code: "tn",
              type: "country"
            }
          ]
        }
      ]
    }
  })

  // 3. Link Stock Location to Fulfillment Set
  console.log(">>> Linking Warehouse...")
  const remoteLink = container.resolve(ContainerRegistrationKeys.REMOTE_LINK)
  await remoteLink.create([
    {
      [Modules.STOCK_LOCATION]: {
        stock_location_id: stockLocation.id,
      },
      [Modules.FULFILLMENT]: {
        fulfillment_set_id: fulfillmentSet.id,
      },
    },
  ])

  // 4. Create Shipping Option
  console.log(">>> Deploying Standard Delivery truck...")
  await createShippingOptionsWorkflow(container).run({
    input: [
      {
        name: "Standard Delivery",
        price_type: "flat",
        provider_id: providerId,
        service_zone_id: fulfillmentSet.service_zones[0].id,
        shipping_profile_id: shippingProfileId,
        type: {
          label: "Standard",
          description: "Standard delivery to Tunisia",
          code: "standard"
        },
        prices: [
          {
            currency_code: "tnd",
            amount: 7000
          }
        ],
        rules: [
          {
            attribute: "region_id",
            operator: "eq",
            value: regionId
          }
        ]
      }
    ]
  })

  console.log(">>> WORKFLOW BUILD: SUCCESS! 🏆 Store foundation and delivery routes are LIVE.")
}
