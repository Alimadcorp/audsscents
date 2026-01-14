export interface Item {
  id: string
  name: string
  description: string
  price: number
  images: string[]
  shippingFee: number
  total: number
  category: "men" | "women" | "unisex"
  rating: {
    rates: number
    net: number
  }
  currentDiscount: number
  stockAmount: number
  sold: number
  reserved: number
  reviews: Review[]
  revenue?: number // Total revenue generated from this item
}

export interface Review {
  timestamp: string
  comment: string
  rating?: number
  customerName?: string
}

export interface Order {
  orderId: string
  items: OrderItem[]
  timestamp: string
  wasSuccessful: boolean
  statusDates: {
    timeOfPurchase?: string
    timeOfShipping?: string
    timeOfDelivery?: string
  }
  status: "processing" | "shipped" | "delivered" | "cancelled"
  identity: {
    firstName: string
    lastName: string
    address1: string
    address2: string
    email: string
    phone: string
    city: string
    area?: string
  }
  pricing: {
    subtotal: number
    shippingFee: number
    total: number
    itemCount: number
  }
  revenue?: number // Revenue generated from this order
}

export interface OrderItem {
  id: string
  name: string
  count: number
  price: number
  originalPrice: number
  discount: number
  image: string
}

export interface FeatureData {
  featureImages: string[]
  featuredItems: string[]
  bestSellingItems: string[]
  phone: string
  instagram: string
  facebook: string
  totalRevenue?: number
  totalOrders?: number
}

export interface CartItem extends Item {
  quantity: number
}
