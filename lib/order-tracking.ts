interface TrackedOrder {
  orderId: string
  timestamp: string
  total: number
  itemCount: number
  status: string
  revenue?: number
}

export class OrderTracker {
  private static readonly STORAGE_KEY = "auds_scents_orders"
  private static readonly MAX_ORDERS = 20

  static addOrder(order: TrackedOrder): void {
    try {
      const existingOrders = this.getOrders()
      const newOrders = [order, ...existingOrders.filter((o) => o.orderId !== order.orderId)]

      // Keep only the most recent orders
      const limitedOrders = newOrders.slice(0, this.MAX_ORDERS)

      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(limitedOrders))
    } catch (error) {
      console.error("Failed to save order to localStorage:", error)
    }
  }

  static getOrders(): TrackedOrder[] {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY)
      return stored ? JSON.parse(stored) : []
    } catch (error) {
      console.error("Failed to load orders from localStorage:", error)
      return []
    }
  }

  static getOrder(orderId: string): TrackedOrder | null {
    const orders = this.getOrders()
    return orders.find((order) => order.orderId === orderId) || null
  }

  static updateOrderStatus(orderId: string, status: string): void {
    try {
      const orders = this.getOrders()
      const updatedOrders = orders.map((order) => (order.orderId === orderId ? { ...order, status } : order))
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(updatedOrders))
    } catch (error) {
      console.error("Failed to update order status:", error)
    }
  }

  static clearOrders(): void {
    try {
      localStorage.removeItem(this.STORAGE_KEY)
    } catch (error) {
      console.error("Failed to clear orders:", error)
    }
  }

  static getTotalRevenue(): number {
    const orders = this.getOrders()
    return orders
      .filter((order) => order.status === "delivered")
      .reduce((sum, order) => sum + (order.revenue || order.total), 0)
  }

  static getPendingRevenue(): number {
    const orders = this.getOrders()
    return orders
      .filter((order) => order.status !== "delivered" && order.status !== "cancelled")
      .reduce((sum, order) => sum + (order.revenue || order.total), 0)
  }
}
