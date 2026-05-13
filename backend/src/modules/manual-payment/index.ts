import ManualPaymentProviderService from "./service"
import { ModuleProviderExports } from "@medusajs/framework/types"

export default {
  services: [ManualPaymentProviderService],
} as ModuleProviderExports
