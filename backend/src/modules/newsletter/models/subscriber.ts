import { model } from "@medusajs/framework/utils"

export const Subscriber = model.define("subscriber", {
  id: model.id().primaryKey(),
  email: model.text().unique(),
})
