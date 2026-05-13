import { AbstractPaymentProvider } from "@medusajs/framework/utils"

export default class ManualPaymentProviderService extends AbstractPaymentProvider {
  static identifier = "MANUAL"

  constructor(container: any, config: any) {
    super(container, config)
  }

  getIdentifier() {
    return (this.constructor as any).identifier
  }

  async initiatePayment(input: any): Promise<any> {
    console.log(">>> [DEBUG] MANUAL: initiatePayment Called!")
    return { 
      data: {},
      id: "manual_" + Math.random().toString(36).substring(7)
    }
  }

  async authorizePayment(input: any): Promise<any> {
    console.log(">>> [DEBUG] MANUAL: authorizePayment Called!")
    return { 
      status: "authorized", 
      data: input.data || {} 
    }
  }

  async capturePayment(input: any): Promise<any> {
    console.log(">>> [DEBUG] MANUAL: capturePayment Called!")
    return { 
      status: "captured", 
      data: input.data || {} 
    }
  }

  async refundPayment(input: any): Promise<any> {
    console.log(">>> [DEBUG] MANUAL: refundPayment Called!")
    return { 
      status: "refunded", 
      data: input.data || {} 
    }
  }

  async cancelPayment(input: any): Promise<any> {
    console.log(">>> [DEBUG] MANUAL: cancelPayment Called!")
    return { 
      status: "canceled", 
      data: input.data || {} 
    }
  }

  async deletePayment(input: any): Promise<any> {
    console.log(">>> [DEBUG] MANUAL: deletePayment Called!")
    return {}
  }

  async getPaymentStatus(input: any): Promise<any> {
    console.log(">>> [DEBUG] MANUAL: getPaymentStatus Called!")
    return "authorized"
  }

  async retrievePayment(input: any): Promise<any> {
    console.log(">>> [DEBUG] MANUAL: retrievePayment Called!")
    return input.data || {}
  }

  async updatePayment(input: any): Promise<any> {
    console.log(">>> [DEBUG] MANUAL: updatePayment Called!")
    return { 
      data: input.data || {} 
    }
  }

  async getWebhookActionAndData(input: any): Promise<any> {
    console.log(">>> [DEBUG] MANUAL: getWebhookActionAndData Called!")
    return { action: "not_supported" }
  }
}
