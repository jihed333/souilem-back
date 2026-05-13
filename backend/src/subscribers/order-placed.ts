import { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { Modules } from "@medusajs/framework/utils"

// Fires every time a customer completes an order.
// Sends a notification email to the shop owner at henifawez19@gmail.com.
export default async function orderPlacedSubscriber({
  event: { data },
  container,
}: SubscriberArgs<{ id: string }>) {
  const notificationModule = container.resolve(Modules.NOTIFICATION)
  const orderModule = container.resolve(Modules.ORDER)

  console.log(`>>> SUBSCRIPTION: Order Placed Event Received for ID: ${data.id}`)

  try {
    // Fetch the full order details
    const order = await orderModule.retrieveOrder(data.id, {
      relations: ["items", "shipping_address"],
    })

    // Calculate totals manually to ensure accuracy
    const itemsTotal = order.items?.reduce((acc, item) => acc + (item.unit_price * item.quantity), 0) || 0
    const shippingTotal = (order as any).shipping_total || 0
    const grandTotal = itemsTotal + shippingTotal

    // Build the items list for the email
    const itemsDescription = order.items?.map(item => 
      `${item.title} (x${item.quantity}) - ${(item.unit_price * item.quantity).toFixed(2)}`
    ).join("\n") || "No items found."

    const addr = order.shipping_address
    const fullAddress = addr 
      ? `${addr.address_1}, ${addr.city}, ${addr.postal_code}, ${addr.country_code?.toUpperCase()}`
      : "No address provided"

    await notificationModule.createNotifications({
      to: "henifawez19@gmail.com",
      channel: "email",
      template: "order-placed",
      data: {
        subject: `🛒 طلب جديد #${order.display_id} - Souilem Lighting`,
        display_id: order.display_id,
        customer_email: order.email,
        full_name: `${addr?.first_name || ""} ${addr?.last_name || ""}`.trim() || order.email,
        phone: addr?.phone || "—",
        address: fullAddress,
        items: itemsDescription,
        items_total: itemsTotal.toFixed(2),
        shipping_total: shippingTotal.toFixed(2),
        grand_total: grandTotal.toFixed(2),
        currency: order.currency_code?.toUpperCase() || "TND",
      },
    })

    console.log(`>>> SUBSCRIPTION: Notification request sent for Order #${order.display_id}`)
  } catch (error) {
    console.error(`>>> SUBSCRIPTION ERROR: Failed to process order.placed for ${data.id}:`, error)
  }
}

export const config: SubscriberConfig = {
  event: "order.placed",
}
