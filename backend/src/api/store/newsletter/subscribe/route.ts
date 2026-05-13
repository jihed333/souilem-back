import { 
  MedusaRequest, 
  MedusaResponse,
} from "@medusajs/framework/http"
import { INotificationModuleService } from "@medusajs/framework/types"
import { Modules } from "@medusajs/utils"
// 📚 T-IQ: Import our custom Newsletter module service!
import NewsletterService from "../../../../modules/newsletter/service"

export const POST = async (
  req: MedusaRequest,
  res: MedusaResponse
) => {
  const { email } = req.body as { email: string }

  if (!email) {
    return res.status(400).json({ message: "Email is required" })
  }

  // 1. Get the newsletter service
  const newsletterService: NewsletterService = req.scope.resolve("newsletter")
  
  try {
    // 2. Add or find subscriber
    // We use "upsert" or check if exists to avoid duplicates
    const existing = await newsletterService.listSubscribers({ email })
    
    if (existing.length === 0) {
      await newsletterService.createSubscribers({ email })
      
      // 3. Send welcome email via Resend (Notification Module)
      const notificationService: INotificationModuleService = req.scope.resolve(Modules.NOTIFICATION)
      
      await notificationService.createNotifications({
        to: email,
        channel: "email",
        template: "newsletter-welcome",
        data: {
            subject: "Welcome to Souilem Lighting Newsletter!",
            email: email
        }
      })
    }

    return res.status(200).json({ message: "Subscribed successfully" })

  } catch (error) {
    console.error("Newsletter Subscription Error:", error)
    return res.status(500).json({ message: "Failed to subscribe" })
  }
}
