
// 🎓 TEACHER NOTE: This is the "Ghost Service v2". 
// It includes the missing metadata to prevent Medusa from crashing during startup!
export default class MockPromotionService {
  // This satisfies Medusa's internal registry
  __joinerConfig() {
    return {
      serviceName: "promotion",
      primaryKeys: ["id"],
      linkableKeys: { promotion_id: "Promotion" },
      entities: [],
    };
  }

  // This is the specific function that was crashing:
  async computeActions(promotionCodes: string[], applicationContext: any, options?: any, sharedContext?: any): Promise<any[]> {
    console.log(">>> GHOST PROMOTION v2: computeActions bypassed successfully! 👻🛡️");
    return [];
  }

  // Basic list/retrieve to satisfy the SDK
  async list(filters?: any, config?: any, sharedContext?: any): Promise<any[]> {
    return [];
  }

  async retrieve(id: string, config?: any, sharedContext?: any): Promise<any> {
    return null;
  }
}
