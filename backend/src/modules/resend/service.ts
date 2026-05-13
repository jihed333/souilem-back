import { AbstractNotificationProviderService } from "@medusajs/framework/utils"
// 📚 TEACHER NOTE: NotificationDTO contains the email info like "to", "data", etc.
import { 
  NotificationDTO, 
  Logger
} from "@medusajs/framework/types"
import { Resend } from "resend"

interface ResendServiceOptions {
  api_key: string
  from: string
}

export default class ResendNotificationService extends AbstractNotificationProviderService {
  static identifier = "resend"
  
  protected resend: Resend
  protected options: ResendServiceOptions
  protected logger: Logger

  constructor({ logger }: { logger: Logger }, options: ResendServiceOptions) {
    super()
    this.resend = new Resend(options.api_key)
    this.options = options
    this.logger = logger
  }

  async send(notification: any): Promise<any> {
    // 📚 NotificationDTO in v2 might have slightly different names. 
    // We use "any" here to be safe across different Medusa 2.x versions.
    const { to, data, template } = notification
    
    // Check if subject is in data or notification
    const subject = notification.subject || data?.subject || "Order Update - Souilem Lighting"

    this.logger.info(`>>> CUSTOM RESEND: Sending email to ${to} for ${template}`)

    try {
      let html = ""
      
      if (template === "newsletter-welcome") {
        html = `
          <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: white; padding: 40px; border: 1px solid #eee; border-radius: 16px; margin-top: 40px;">
            <div style="text-align: center; margin-bottom: 30px;">
              <h1 style="color: #3071E3; margin: 0; font-size: 28px;">Welcome!</h1>
              <p style="color: #666; font-size: 16px; margin-top: 10px;">Thanks for joining Souilem Lighting</p>
            </div>
            <div style="line-height: 1.6; color: #333; font-size: 16px;">
              <p>Hi there,</p>
              <p>We're thrilled to have you in our community! You'll be the first to know about:</p>
              <ul style="color: #555; padding-left: 20px;">
                <li>Exclusive new lighting collections</li>
                <li>Special discounts and flash sales</li>
                <li>Cinematic lighting inspiration</li>
              </ul>
              <div style="margin-top: 30px; text-align: center;">
                <a href="http://localhost:3000/shop" style="background: #3071E3; color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">Start Shopping</a>
              </div>
            </div>
            <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #eee; text-align: center; color: #999; font-size: 12px;">
              © 2026 Souilem Lighting. All rights reserved.
            </div>
          </div>
        `
      } else if (template === "order-placed") {
        const { 
          display_id, 
          customer_email, 
          full_name, 
          phone, 
          address, 
          items, 
          items_total, 
          shipping_total, 
          grand_total, 
          currency 
        } = data

        html = `
          <div style="font-family: 'Inter', system-ui, -apple-system, sans-serif; background-color: #f9fafb; padding: 40px 20px;">
            <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
              <!-- Header -->
              <div style="background: #111827; padding: 32px; text-align: center;">
                <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: 700; letter-spacing: -0.025em;">Souilem Lighting</h1>
                <p style="color: #9ca3af; margin: 8px 0 0; font-size: 14px;">طلب جديد وارد</p>
              </div>

              <!-- Order Info -->
              <div style="padding: 32px;">
                <div style="display: flex; justify-content: space-between; border-bottom: 1px solid #f3f4f6; padding-bottom: 24px; margin-bottom: 24px;">
                  <div>
                    <p style="text-transform: uppercase; color: #6b7280; font-size: 12px; font-weight: 600; margin: 0;">رقم الطلب</p>
                    <p style="color: #111827; font-size: 18px; font-weight: 700; margin: 4px 0 0;">#${display_id}</p>
                  </div>
                  <div style="text-align: right;">
                    <p style="text-transform: uppercase; color: #6b7280; font-size: 12px; font-weight: 600; margin: 0;">الحالة</p>
                    <p style="color: #059669; font-size: 14px; font-weight: 600; margin: 4px 0 0; background: #ecfdf5; padding: 4px 12px; border-radius: 9999px; display: inline-block;">قيد المراجعة</p>
                  </div>
                </div>

                <!-- Customer Details -->
                <div style="background: #f8fafc; border-radius: 12px; padding: 20px; margin-bottom: 24px;">
                  <h3 style="color: #334155; font-size: 14px; font-weight: 600; margin: 0 0 12px 0;">بيانات العميل</h3>
                  <div style="font-size: 14px; color: #475569;">
                    <p style="margin: 4px 0;"><strong>الاسم:</strong> ${full_name}</p>
                    <p style="margin: 4px 0;"><strong>الهاتف:</strong> ${phone}</p>
                    <p style="margin: 4px 0;"><strong>العنوان:</strong> ${address}</p>
                    <p style="margin: 4px 0;"><strong>البريد الإلكتروني:</strong> ${customer_email}</p>
                  </div>
                </div>

                <!-- Items List -->
                <h3 style="color: #111827; font-size: 16px; font-weight: 600; margin: 0 0 16px 0;">المنتجات المطلوبة</h3>
                <div style="background: #ffffff; border: 1px solid #f3f4f6; border-radius: 12px; overflow: hidden;">
                  <pre style="margin: 0; padding: 16px; white-space: pre-wrap; font-family: inherit; font-size: 14px; color: #374151; line-height: 1.6;">${items}</pre>
                </div>

                <!-- Totals -->
                <div style="margin-top: 24px; border-top: 2px solid #f3f4f6; padding-top: 16px;">
                  <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                    <span style="color: #6b7280; font-size: 14px;">المجموع الفرعي</span>
                    <span style="color: #111827; font-size: 14px; font-weight: 500;">${items_total} ${currency}</span>
                  </div>
                  <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                    <span style="color: #6b7280; font-size: 14px;">الشحن</span>
                    <span style="color: #111827; font-size: 14px; font-weight: 500;">${shipping_total} ${currency}</span>
                  </div>
                  <div style="display: flex; justify-content: space-between; margin-top: 16px; background: #111827; padding: 16px; border-radius: 8px;">
                    <span style="color: #9ca3af; font-size: 16px; font-weight: 600;">المجموع الكلي</span>
                    <span style="color: #ffffff; font-size: 20px; font-weight: 700;">${grand_total} ${currency}</span>
                  </div>
                </div>
              </div>

              <!-- Footer -->
              <div style="background: #f9fafb; padding: 24px; text-align: center; border-top: 1px solid #f3f4f6;">
                <p style="color: #9ca3af; font-size: 12px; margin: 0;">هذا إشعار تلقائي من نظام Souilem Lighting. في حال وجود أي استفسار يرجى مراجعة لوحة التحكم.</p>
                <div style="margin-top: 16px;">
                  <a href="http://localhost:9000/app" style="color: #4f46e5; text-decoration: none; font-size: 14px; font-weight: 600;">عرض الطلب في لوحة التحكم ←</a>
                </div>
              </div>
            </div>
          </div>
        `
      } else {
        // Default template
        html = `
          <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 640px; margin: 0 auto; background: #f4f6fb; padding: 24px; border-radius: 16px;">
            <div style="background: linear-gradient(135deg, #3071E3, #1a4fad); padding: 28px; border-radius: 12px; text-align: center; margin-bottom: 20px;">
              <h1 style="color: white; margin: 0; font-size: 22px; letter-spacing: 1px;">🛒 Souilem Lighting</h1>
              <p style="color: #c8dcff; margin: 6px 0 0; font-size: 14px;">Update for your activity</p>
            </div>
            <div style="background: white; padding: 30px; border-radius: 12px; line-height: 1.6; color: #333;">
              <h2 style="color: #272343; margin-top: 0;">Hello,</h2>
              <p>Something happened regarding your order or account at Souilem Lighting.</p>
              <pre style="background: #f8f9fb; padding: 14px; border-radius: 8px; white-space: pre-wrap; font-size: 13px; color: #333;">${JSON.stringify(data, null, 2)}</pre>
            </div>
          </div>
        `
      }

      const response = await this.resend.emails.send({
        from: this.options.from,
        to: [to as string],
        subject: subject,
        html: html,
      })

      if (response.error) {
        throw response.error
      }

      return response.data
    } catch (error) {
      this.logger.error(`>>> CUSTOM RESEND ERROR: ${error}`)
      throw error
    }
  }
}
