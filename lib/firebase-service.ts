import {
  collection,
  doc,
  getDocs,
  getDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  increment,
  arrayUnion,
  writeBatch,
  setDoc,
} from "firebase/firestore"
import { db } from "@/lib/firebase"
import type { Item, Order, Review, FeatureData } from "@/types"

export class FirebaseService {
  // Items
  static async getAllItems(): Promise<Item[]> {
    const snapshot = await getDocs(collection(db, "items"))
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Item)
  }

  static async getItemsByCategory(category: string): Promise<Item[]> {
    const q = query(collection(db, "items"), where("category", "==", category))
    const snapshot = await getDocs(q)
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Item)
  }

  static async getItemById(id: string): Promise<Item | null> {
    const docRef = doc(db, "items", id)
    const docSnap = await getDoc(docRef)

    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as Item
    }
    return null
  }

  static async getFeaturedItems(): Promise<Item[]> {
    const featureDoc = await getDoc(doc(db, "feature", "main"))
    const featureData = featureDoc.data() as FeatureData

    if (featureData?.featuredItems) {
      const items = await Promise.all(featureData.featuredItems.map((id) => this.getItemById(id)))
      return items.filter((item) => item !== null) as Item[]
    }
    return []
  }

  static async getBestSellingItems(): Promise<Item[]> {
    const q = query(collection(db, "items"), orderBy("sold", "desc"), limit(8))
    const snapshot = await getDocs(q)
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Item)
  }

  static async getTopRatedItems(): Promise<Item[]> {
    const q = query(collection(db, "items"), orderBy("rating.net", "desc"), limit(8))
    const snapshot = await getDocs(q)
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Item)
  }

  static async addItem(itemData: Omit<Item, "id">): Promise<string> {
    const itemId = Math.floor(100000 + Math.random() * 900000).toString()
    const item = {
      id: itemId,
      ...itemData,
      sold: 0,
      reserved: 0,
      revenue: 0,
      reviews: [],
      rating: { rates: 0, net: 0 },
      dateAdded: new Date().toISOString(),
    }

    await setDoc(doc(db, "items", itemId), item)
    return itemId
  }

  static async updateItem(id: string, updates: Partial<Item>): Promise<void> {
    const docRef = doc(db, "items", id)
    await updateDoc(docRef, updates)
  }

  static async deleteItem(id: string): Promise<void> {
    await deleteDoc(doc(db, "items", id))
  }

  // Reservation Management
  static async reserveItems(items: { id: string; quantity: number }[]): Promise<void> {
    const batch = writeBatch(db)

    for (const item of items) {
      const itemRef = doc(db, "items", item.id)
      batch.update(itemRef, {
        stockAmount: increment(-item.quantity), // Reduce available stock
        reserved: increment(item.quantity), // Increase reserved count
      })
    }

    await batch.commit()
  }

  static async unreserveItems(items: { id: string; quantity: number }[]): Promise<void> {
    const batch = writeBatch(db)

    for (const item of items) {
      const itemRef = doc(db, "items", item.id)
      batch.update(itemRef, {
        stockAmount: increment(item.quantity), // Return stock
        reserved: increment(-item.quantity), // Reduce reserved count
      })
    }

    await batch.commit()
  }

  static async confirmDelivery(orderId: string): Promise<void> {
    const order = await this.getOrderById(orderId)
    if (!order || order.status === "delivered") return

    const batch = writeBatch(db)
    let orderRevenue = 0
    for (const item of order.items) {
      const itemRef = doc(db, "items", item.id)
      const itemRevenue = item.price * item.count
      orderRevenue += itemRevenue

      batch.update(itemRef, {
        reserved: increment(-item.count),
        sold: increment(item.count),
        revenue: increment(itemRevenue),
      })
    }

    const orderQuery = query(collection(db, "orders"), where("orderId", "==", orderId))
    const orderSnapshot = await getDocs(orderQuery)

    if (!orderSnapshot.empty) {
      const orderDoc = orderSnapshot.docs[0]
      batch.update(orderDoc.ref, {
        status: "delivered",
        "statusDates.timeOfDelivery": new Date().toISOString(),
        confirmedRevenue: orderRevenue
      })
    }
    const featureRef = doc(db, "feature", "main")
    try {
      batch.update(featureRef, {
        totalRevenue: increment(order.pricing.total),
        confirmedOrders: increment(1),
      })
    } catch (error: any) {
      console.warn("Feature document may not exist, will be handled separately")
    }

    await batch.commit()

    // Ensure feature document exists and update it
    try {
      await updateDoc(featureRef, {
        totalRevenue: increment(order.pricing.total),
        confirmedOrders: increment(1),
        pendingRevenue: increment(-order.pricing.total), // Reduce pending revenue
      })
    } catch (error: any) {
      if (error.code === "not-found") {
        await setDoc(featureRef, {
          totalRevenue: order.pricing.total,
          pendingRevenue: 0,
          totalOrders: 1,
          confirmedOrders: 1,
          featuredItems: [],
        })
      }
    }
  }

  // Handle order cancellation - return reserved items to stock
  static async cancelOrder(orderId: string): Promise<void> {
    const order = await this.getOrderById(orderId)
    if (!order || order.status === "cancelled") return

    const batch = writeBatch(db)

    // Return reserved items to stock
    for (const item of order.items) {
      const itemRef = doc(db, "items", item.id)
      batch.update(itemRef, {
        stockAmount: increment(item.count), // Return to available stock
        reserved: increment(-item.count), // Reduce reserved count
      })
    }

    // Update order status
    const orderQuery = query(collection(db, "orders"), where("orderId", "==", orderId))
    const orderSnapshot = await getDocs(orderQuery)

    if (!orderSnapshot.empty) {
      const orderDoc = orderSnapshot.docs[0]
      batch.update(orderDoc.ref, {
        status: "cancelled",
        "statusDates.timeCancelled": new Date().toISOString(),
      })
    }

    await batch.commit()
  }

  // Reviews
  static async addReview(itemId: string, review: Omit<Review, "timestamp">): Promise<void> {
    const itemRef = doc(db, "items", itemId)
    const reviewWithTimestamp = {
      ...review,
      timestamp: new Date().toISOString(),
    }

    await updateDoc(itemRef, {
      reviews: arrayUnion(reviewWithTimestamp),
      "rating.rates": increment(1),
    })

    // Update average rating
    const item = await this.getItemById(itemId)
    if (item) {
      const totalRating = item.reviews.reduce((sum, r) => sum + (r.rating || 5), 0) + (review.rating || 5)
      const avgRating = totalRating / (item.reviews.length + 1)

      await updateDoc(itemRef, {
        "rating.net": Number(avgRating.toFixed(1)),
      })
    }
  }

  // Orders
  static async createOrder(orderData: Omit<Order, "orderId" | "timestamp">): Promise<string> {
    const orderId = Math.floor(100000 + Math.random() * 900000).toString()
    const order = {
      orderId,
      ...orderData,
      timestamp: new Date().toISOString(),
      statusDates: {
        timeOfPurchase: new Date().toISOString(),
      },
      pendingRevenue: orderData.pricing.total, // Track pending revenue
    }

    await setDoc(doc(db, "orders", orderId), order)

    // Reserve items (this reduces stockAmount and increases reserved)
    const reserveItems = orderData.items.map((item) => ({
      id: item.id,
      quantity: item.count,
    }))
    await this.reserveItems(reserveItems)

    // Update pending revenue in feature data (create document if it doesn't exist)
    const featureRef = doc(db, "feature", "main")
    try {
      await updateDoc(featureRef, {
        pendingRevenue: increment(orderData.pricing.total),
        totalOrders: increment(1),
      })
    } catch (error: any) {
      // If document doesn't exist, create it
      if (error.code === "not-found") {
        await setDoc(featureRef, {
          totalRevenue: 0,
          pendingRevenue: orderData.pricing.total,
          totalOrders: 1,
          confirmedOrders: 0,
          featuredItems: [],
        })
      } else {
        throw error
      }
    }

    return orderId
  }

  static async getOrderById(orderId: string): Promise<Order | null> {
    const q = query(collection(db, "orders"), where("orderId", "==", orderId))
    const snapshot = await getDocs(q)

    if (!snapshot.empty) {
      const orderDoc = snapshot.docs[0]
      return { id: orderDoc.id, ...orderDoc.data() } as Order
    }
    return null
  }

  static async getAllOrders(): Promise<Order[]> {
    const q = query(collection(db, "orders"), orderBy("timestamp", "desc"))
    const snapshot = await getDocs(q)
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Order)
  }

  static async updateOrderStatus(orderId: string, status: string, statusField?: string): Promise<void> {
    const q = query(collection(db, "orders"), where("orderId", "==", orderId))
    const snapshot = await getDocs(q)

    if (!snapshot.empty) {
      const orderDoc = snapshot.docs[0]
      const updates: any = { status }

      if (statusField) {
        updates[`statusDates.${statusField}`] = new Date().toISOString()
      }
      if (status === "delivered") {
        await this.confirmDelivery(orderId) // confirmDelivery will update status for us
      } else {
        await updateDoc(orderDoc.ref, updates)
      }
      if (status === "cancelled") {
        await this.cancelOrder(orderId)
      }
    }
  }

  // Feature data
  static async getFeatureData(): Promise<FeatureData | null> {
    const docRef = doc(db, "feature", "main")
    const docSnap = await getDoc(docRef)

    if (docSnap.exists()) {
      return docSnap.data() as FeatureData
    }
    return null
  }

  static async updateFeatureData(data: Partial<FeatureData>): Promise<void> {
    const docRef = doc(db, "feature", "main")
    await updateDoc(docRef, data)
  }

  // Revenue and Analytics
  static async getTotalRevenue(): Promise<{ confirmed: number; pending: number; total: number }> {
    const featureData = await this.getFeatureData()
    const confirmed = featureData?.totalRevenue || 0
    const pending = featureData?.pendingRevenue || 0
    return {
      confirmed,
      pending,
      total: confirmed + pending,
    }
  }

  static async getItemRevenue(itemId: string): Promise<number> {
    const item = await this.getItemById(itemId)
    return item?.revenue || 0
  }

  // Initialize feature data if it doesn't exist
  static async initializeFeatureData(): Promise<void> {
    const featureData = await this.getFeatureData()
    if (!featureData) {
      await setDoc(doc(db, "feature", "main"), {
        totalRevenue: 0,
        pendingRevenue: 0,
        totalOrders: 0,
        confirmedOrders: 0,
        featuredItems: [],
      })
    }
  }

  // Bulk operations
  static async bulkUpdatePrices(multiplier: number): Promise<void> {
    const items = await this.getAllItems()
    const batch = []

    for (const item of items) {
      const newPrice = Math.round(item.price * multiplier)
      batch.push(
        updateDoc(doc(db, "items", item.id), {
          price: newPrice,
          total: newPrice + (item.shippingFee || 0),
        }),
      )
    }

    await Promise.all(batch)
  }

  static async bulkUpdateDiscounts(discount: number): Promise<void> {
    const items = await this.getAllItems()
    const batch = []

    for (const item of items) {
      batch.push(
        updateDoc(doc(db, "items", item.id), {
          currentDiscount: discount,
        }),
      )
    }

    await Promise.all(batch)
  }
}
