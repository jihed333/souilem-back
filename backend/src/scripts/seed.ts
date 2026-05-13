// @ts-nocheck
import { ExecArgs } from "@medusajs/framework/types";
import {
  ContainerRegistrationKeys,
  Modules,
  ProductStatus,
} from "@medusajs/framework/utils";
import {
  createWorkflow,
  transform,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk";
import {
  createApiKeysWorkflow,
  createProductCategoriesWorkflow,
  createProductsWorkflow,
  createRegionsWorkflow,
  createSalesChannelsWorkflow,
  createShippingOptionsWorkflow,
  createShippingProfilesWorkflow,
  createStockLocationsWorkflow,
  createTaxRegionsWorkflow,
  linkSalesChannelsToApiKeyWorkflow,
  linkSalesChannelsToStockLocationWorkflow,
  updateStoresStep,
  updateStoresWorkflow,
} from "@medusajs/medusa/core-flows";

const updateStoreCurrencies = createWorkflow(
  "update-store-currencies",
  (input: {
    supported_currencies: { currency_code: string; is_default?: boolean }[];
    store_id: string;
  }) => {
    const normalizedInput = transform({ input }, (data) => {
      return {
        selector: { id: data.input.store_id },
        update: {
          supported_currencies: data.input.supported_currencies.map(
            (currency) => {
              return {
                currency_code: currency.currency_code,
                is_default: currency.is_default ?? false,
              };
            }
          ),
        },
      };
    });

    const stores = updateStoresStep(normalizedInput);

    return new WorkflowResponse(stores);
  }
);

export default async function seedDemoData({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const link = container.resolve(ContainerRegistrationKeys.LINK);
  const query = container.resolve(ContainerRegistrationKeys.QUERY);
  const fulfillmentModuleService = container.resolve(Modules.FULFILLMENT);
  const salesChannelModuleService = container.resolve(Modules.SALES_CHANNEL);
  const storeModuleService = container.resolve(Modules.STORE);

  const countries = ["tn", "fr", "de", "it", "es", "ae", "sa"];

  logger.info("Seeding store data for Souilem Lighting...");
  const [store] = await storeModuleService.listStores();
  let defaultSalesChannel = await salesChannelModuleService.listSalesChannels({
    name: "Default Sales Channel",
  });

  if (!defaultSalesChannel.length) {
    const { result: salesChannelResult } = await createSalesChannelsWorkflow(
      container
    ).run({
      input: {
        salesChannelsData: [
          {
            name: "Default Sales Channel",
          },
        ],
      },
    });
    defaultSalesChannel = salesChannelResult;
  }

  await updateStoreCurrencies(container).run({
    input: {
      store_id: store.id,
      supported_currencies: [
        {
          currency_code: "tnd",
          is_default: true,
        },
        {
          currency_code: "eur",
        },
        {
          currency_code: "usd",
        },
      ],
    },
  });

  await updateStoresWorkflow(container).run({
    input: {
      selector: { id: store.id },
      update: {
        name: "Souilem Lighting",
        default_sales_channel_id: defaultSalesChannel[0].id,
      },
    },
  });

  logger.info("Seeding region data...");
  const { result: regionResult } = await createRegionsWorkflow(container).run({
    input: {
      regions: [
        {
          name: "Tunisia",
          currency_code: "tnd",
          countries: ["tn"],
          payment_providers: ["manual"],
        },
        {
          name: "Europe",
          currency_code: "eur",
          countries: ["fr", "de", "it", "es"],
          payment_providers: ["manual"],
        },
      ],
    },
  });
  const regionTunisia = regionResult[0];

  logger.info("Seeding tax regions...");
  await createTaxRegionsWorkflow(container).run({
    input: countries.map((country_code) => ({
      country_code,
      provider_id: "tp_system",
    })),
  });

  logger.info("Seeding stock location data...");
  const { result: stockLocationResult } = await createStockLocationsWorkflow(
    container
  ).run({
    input: {
      locations: [
        {
          name: "Main Workshop - Sousse",
          address: {
            city: "Sousse",
            country_code: "TN",
            address_1: "Zone Industrielle",
          },
        },
      ],
    },
  });
  const stockLocation = stockLocationResult[0];

  await updateStoresWorkflow(container).run({
    input: {
      selector: { id: store.id },
      update: {
        default_location_id: stockLocation.id,
      },
    },
  });

  await link.create({
    [Modules.STOCK_LOCATION]: {
      stock_location_id: stockLocation.id,
    },
    [Modules.FULFILLMENT]: {
      fulfillment_provider_id: "manual_manual",
    },
  });

  logger.info("Seeding fulfillment data...");
  const shippingProfiles = await fulfillmentModuleService.listShippingProfiles({
    type: "default",
  });
  let shippingProfile = shippingProfiles.length ? shippingProfiles[0] : null;

  if (!shippingProfile) {
    const { result: shippingProfileResult } =
      await createShippingProfilesWorkflow(container).run({
        input: {
          data: [
            {
              name: "Default Shipping Profile",
              type: "default",
            },
          ],
        },
      });
    shippingProfile = shippingProfileResult[0];
  }

  const fulfillmentSet = await fulfillmentModuleService.createFulfillmentSets({
    name: "Souilem Delivery Service",
    type: "shipping",
    service_zones: [
      {
        name: "Tunisia Nationwide",
        geo_zones: [
          {
            country_code: "tn",
            type: "country",
          },
        ],
      },
    ],
  });

  await link.create({
    [Modules.STOCK_LOCATION]: {
      stock_location_id: stockLocation.id,
    },
    [Modules.FULFILLMENT]: {
      fulfillment_set_id: fulfillmentSet.id,
    },
  });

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
          description: "Delivery in 3-5 business days.",
          code: "standard",
        },
        prices: [
          {
            currency_code: "tnd",
            amount: 15,
          },
          {
            region_id: regionTunisia.id,
            amount: 15,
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
      },
    ],
  });

  await linkSalesChannelsToStockLocationWorkflow(container).run({
    input: {
      id: stockLocation.id,
      add: [defaultSalesChannel[0].id],
    },
  });

  logger.info("Seeding publishable API key data...");
  const { result: [publishableApiKey] } = await createApiKeysWorkflow(container).run({
    input: {
      api_keys: [
        {
          title: "Webshop Key",
          type: "publishable",
          created_by: "",
        },
      ],
    },
  });

  await linkSalesChannelsToApiKeyWorkflow(container).run({
    input: {
      id: publishableApiKey.id,
      add: [defaultSalesChannel[0].id],
    },
  });

  logger.info("Seeding lighting product data...");

  const { result: categoryResult } = await createProductCategoriesWorkflow(
    container
  ).run({
    input: {
      product_categories: [
        { name: "Chandeliers", is_active: true },
        { name: "Pendant Lights", is_active: true },
        { name: "Wall Sconces", is_active: true },
        { name: "Floor Lamps", is_active: true },
        { name: "Table Lamps", is_active: true },
      ],
    },
  });

  await createProductsWorkflow(container).run({
    input: {
      products: [
        {
          title: "Celeste Ring",
          subtitle: "LED Halo Chandelier",
          description: "Modern LED halo chandelier with a brushed gold finish. Features a minimal architectural design and 120W high-efficiency lighting.",
          handle: "celeste-ring",
          status: ProductStatus.PUBLISHED,
          shipping_profile_id: shippingProfile.id,
          category_ids: [categoryResult.find(c => c.name === "Chandeliers").id],
          metadata: {
            finish: "Brushed Gold",
            wattage: "120W LED",
            style: "Modern"
          },
          options: [{ title: "Finish", values: ["Brushed Gold"] }],
          variants: [{
            title: "Default",
            sku: "SL-CELESTE-GOLD",
            prices: [{ amount: 2750, currency_code: "tnd" }]
          }]
        },
        {
          title: "Aurelius Grand",
          subtitle: "Crystal & Brass Chandelier",
          description: "Classical crystal and antique brass chandelier. A statement piece that combines artisanal metalwork with premium crystal optics.",
          handle: "aurelius-grand",
          status: ProductStatus.PUBLISHED,
          shipping_profile_id: shippingProfile.id,
          category_ids: [categoryResult.find(c => c.name === "Chandeliers").id],
          metadata: {
            finish: "Antique Brass",
            wattage: "240W",
            style: "Classical"
          },
          options: [{ title: "Finish", values: ["Antique Brass"] }],
          variants: [{
            title: "Default",
            sku: "SL-AURELIUS-BRASS",
            prices: [{ amount: 3200, currency_code: "tnd" }]
          }]
        },
        {
          title: "Solaris Arc",
          subtitle: "Sculptural Pendant Light",
          description: "Contemporary sculptural pendant light with a matte black finish. Designed to create a dramatic architectural void in modern spaces.",
          handle: "solaris-arc",
          status: ProductStatus.PUBLISHED,
          shipping_profile_id: shippingProfile.id,
          category_ids: [categoryResult.find(c => c.name === "Pendant Lights").id],
          metadata: {
            finish: "Matte Black",
            wattage: "60W",
            style: "Contemporary"
          },
          options: [{ title: "Finish", values: ["Matte Black"] }],
          variants: [{
            title: "Default",
            sku: "SL-SOLARIS-BLACK",
            prices: [{ amount: 1450, currency_code: "tnd" }]
          }]
        }
      ],
    },
  });

  logger.info("Seeding complete! Souilem Lighting is now ready.");
}
