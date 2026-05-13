import ResendNotificationService from "./service"
import { ModuleProviderExports } from "@medusajs/framework/types"

// 📚 TEACHER NOTE: This file tells Medusa "Hey! Look here, we have a custom notification plugin!"
const services = [ResendNotificationService]

export default {
  services,
} as ModuleProviderExports
