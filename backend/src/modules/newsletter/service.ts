import { MedusaService } from "@medusajs/framework/utils"
import { Subscriber } from "./models/subscriber"

export default class NewsletterService extends MedusaService({
  Subscriber,
}) {}
