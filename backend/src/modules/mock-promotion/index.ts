import { Module } from "@medusajs/framework/utils"
import MockPromotionService from "./service"

// 🎓 TEACHER NOTE: This exports our Ghost Service v2 as a full Medusa Module.
export const MOCK_PROMOTION_MODULE = "promotion"

export default Module(MOCK_PROMOTION_MODULE, {
  service: MockPromotionService,
})
