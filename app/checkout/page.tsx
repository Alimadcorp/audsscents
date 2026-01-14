"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { doc, getDoc } from "firebase/firestore"
import { db } from "@/lib/firebase"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Loader2,
  Package,
  Truck,
  CreditCard,
  MapPin,
  User,
  Phone,
  Mail,
  MessageCircle,
  Minus,
  Plus,
  DollarSign,
} from "lucide-react"
import Image from "next/image"
import type { Item } from "@/types"
import { useToast } from "@/components/ui/toast"
import { OrderTracker } from "@/lib/order-tracking"
import { useCart } from "@/contexts/cart-context"

interface CheckoutItem extends Item {
  quantity: number
}

const LAHORE_AREAS = [
  "Ravi Town",
  "Shalimar Town",
  "Wagha Town",
  "Aziz Bhatti Town",
  "Data Ganj Bakhsh Town",
  "Gulberg Town",
  "Samanabad Town",
  "Iqbal Town",
  "Nishtar Town",
  "Cantonment",
  "Outside Lahore",
]

export default function CheckoutPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const { addToast } = useToast()
  const { clearCart } = useCart()

  const [items, setItems] = useState<CheckoutItem[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")

  const [customerDetails, setCustomerDetails] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address1: "",
    address2: "",
    city: "lahore",
    area: "",
    postalCode: "",
    notes: "",
  })

  useEffect(() => {
    const fetchItems = async () => {
      try {
        const itemsParam = searchParams.get("items")

        if (!itemsParam) {
          setError("No items selected for checkout")
          setLoading(false)
          return
        }

        // Parse items from URL format: "id:qty,id:qty" or "id:qty"
        const itemPairs = itemsParam.split(",")
        const checkoutItems: CheckoutItem[] = []

        for (const pair of itemPairs) {
          const [itemId, qtyStr] = pair.split(":")
          const quantity = Number.parseInt(qtyStr) || 1

          if (!itemId) continue

          const itemDoc = await getDoc(doc(db, "items", itemId))
          if (itemDoc.exists()) {
            const itemData = { id: itemDoc.id, ...itemDoc.data() } as Item
            checkoutItems.push({ ...itemData, quantity })
          }
        }

        if (checkoutItems.length === 0) {
          setError("No valid items found for checkout")
        } else {
          setItems(checkoutItems)
        }
      } catch (error) {
        console.error("Error fetching items:", error)
        setError("Failed to load checkout items")
      } finally {
        setLoading(false)
      }
    }

    fetchItems()
  }, [searchParams])

  const handleInputChange = (field: string, value: string) => {
    setCustomerDetails((prev) => ({ ...prev, [field]: value }))
    if (error) setError("")
  }

  const updateQuantity = (itemId: string, newQuantity: number) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === itemId ? { ...item, quantity: Math.max(1, Math.min(newQuantity, item.stockAmount)) } : item,
      ),
    )
  }

  const removeItem = (itemId: string) => {
    setItems((prev) => prev.filter((item) => item.id !== itemId))
  }

  const validateForm = () => {
    const required = ["firstName", "lastName", "phone", "address1", "city"]
    const missing = required.filter((field) => !customerDetails[field as keyof typeof customerDetails].trim())

    if (missing.length > 0) {
      setError(`Please fill in all required fields: ${missing.join(", ")}`)
      return false
    }

    const phoneRegex = /^(\+92|0)?[0-9]{10}$/
    if (!phoneRegex.test(customerDetails.phone.replace(/\s/g, ""))) {
      setError("Please enter a valid Pakistani phone number")
      return false
    }

    if (items.length === 0) {
      setError("No items in checkout")
      return false
    }

    return true
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!validateForm()) return

    setSubmitting(true)

    try {
      const checkoutItems = items.map((item) => ({
        id: item.id,
        quantity: item.quantity,
      }))

      const response = await fetch("/api/v1/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          items: checkoutItems,
          customerDetails: {
            firstName: customerDetails.firstName,
            lastName: customerDetails.lastName,
            email: customerDetails.email,
            phone: customerDetails.phone,
            address1: customerDetails.address1,
            address2: customerDetails.address2,
            city: customerDetails.city,
            area: customerDetails.area,
            postalCode: customerDetails.postalCode,
            notes: customerDetails.notes,
          },
        }),
      })

      const result = await response.json()

      if (result.success) {
        OrderTracker.addOrder({
          orderId: result.orderId,
          timestamp: new Date().toISOString(),
          total: result.orderDetails.total,
          itemCount: result.orderDetails.itemCount,
          status: "processing",
          revenue: result.orderDetails.revenue,
        })

        if (searchParams.get("source") === "cart") {
          clearCart()
        }

        addToast({
          title: "Order Placed Successfully!",
          description: `You'll be contacted on WhatsApp soon.`,
          variant: "success",
          duration: 5000,
        })

        router.push(
          `/ordered?orderId=${result.orderId}&message=${encodeURIComponent(result.message)}`,
        )
      } else {
        setError(result.error || "Failed to place order")
        addToast({
          title: "Order Failed",
          description: result.error || "Failed to place order",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Checkout error:", error)
      setError("Network error. Please check your connection and try again.")
      addToast({
        title: "Network Error",
        description: "Please check your connection and try again.",
        variant: "destructive",
      })
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
        <p>Loading checkout...</p>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <Package className="h-12 w-12 mx-auto text-gray-400 mb-4" />
        <h1 className="text-2xl font-bold mb-2">No Items Found</h1>
        <p className="text-gray-600 mb-4">{error || "No items were found for checkout."}</p>
        <Button onClick={() => router.push("/shop")}>Continue Shopping</Button>
      </div>
    )
  }
  const subtotal = items.reduce((sum, item) => {
    const discountedPrice =
      item.currentDiscount > 0 ? Math.round(item.price * (1 - item.currentDiscount / 100)) : item.price
    return sum + discountedPrice * item.quantity
  }, 0)

  const shippingFee = Math.max(...items.map((item) => item.shippingFee || 0))
  const total = subtotal + shippingFee
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0)

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-8 text-teal-800">Checkout</h1>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 order-2 lg:order-1">
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Package className="h-5 w-5 mr-2" />
                  Order Summary ({totalItems} items)
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {items.map((item) => {
                    const discountedPrice =
                      item.currentDiscount > 0 ? Math.round(item.price * (1 - item.currentDiscount / 100)) : item.price

                    return (
                      <div key={item.id} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                        <div className="w-16 h-16 relative flex-shrink-0">
                          <Image
                            src={item.images?.[0] || "/placeholder.svg?height=64&width=64"}
                            alt={item.name}
                            fill
                            className="object-cover rounded"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-sm line-clamp-2">{item.name}</h3>
                          <p className="text-xs text-gray-600 capitalize">{item.category}</p>
                          <div className="flex items-center justify-between mt-2">
                            <div className="flex items-center space-x-2">
                              <span className="font-bold text-teal-600 text-sm">Rs {discountedPrice}</span>
                              {item.currentDiscount > 0 && (
                                <span className="text-xs text-gray-500 line-through">Rs {item.price}</span>
                              )}
                            </div>
                            <div className="flex items-center space-x-1">
                              <Button
                                variant="outline"
                                size="icon"
                                className="h-6 w-6 bg-transparent"
                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                disabled={item.quantity <= 1}
                              >
                                <Minus className="h-3 w-3" />
                              </Button>
                              <span className="text-sm font-medium w-8 text-center">{item.quantity}</span>
                              <Button
                                variant="outline"
                                size="icon"
                                className="h-6 w-6 bg-transparent"
                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                disabled={item.quantity >= item.stockAmount}
                              >
                                <Plus className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>

                <Separator />
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Subtotal ({totalItems} items):</span>
                    <span>Rs {subtotal}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Shipping Fee:</span>
                    <span>Rs {shippingFee}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-bold text-lg">
                    <span>Total:</span>
                    <span className="text-teal-600">Rs {total}</span>
                  </div>
                </div>
                <div className="p-4 bg-blue-50 rounded-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    <CreditCard className="h-5 w-5 text-blue-600" />
                    <span className="font-medium">Payment Method</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Truck className="h-4 w-4 text-green-600" />
                    <div>
                      <p className="font-medium text-sm">Cash on Delivery</p>
                      <p className="text-xs text-gray-600">Pay when you receive your order</p>
                    </div>
                  </div>
                </div>

                {/* Contact Info */}
                <div className="p-4 bg-teal-50 rounded-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    <MessageCircle className="h-5 w-5 text-teal-600" />
                    <span className="font-medium text-sm">We'll Contact You</span>
                  </div>
                  <p className="text-xs text-gray-600">
                    Our team will call/WhatsApp you within 24 hours to confirm your order and delivery details.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Checkout Form - Right Side */}
          <div className="lg:col-span-2 order-1 lg:order-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <MapPin className="h-5 w-5 mr-2" />
                  Delivery Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  {error && (
                    <Alert variant="destructive">
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}

                  {/* Personal Information */}
                  <div className="space-y-4">
                    <div className="flex items-center space-x-2 mb-3">
                      <User className="h-5 w-5 text-gray-600" />
                      <h3 className="font-semibold">Personal Information</h3>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="firstName">First Name *</Label>
                        <Input
                          id="firstName"
                          value={customerDetails.firstName}
                          onChange={(e) => handleInputChange("firstName", e.target.value)}
                          placeholder="Enter your first name"
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="lastName">Last Name *</Label>
                        <Input
                          id="lastName"
                          value={customerDetails.lastName}
                          onChange={(e) => handleInputChange("lastName", e.target.value)}
                          placeholder="Enter your last name"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="phone">Phone Number *</Label>
                        <div className="relative">
                          <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                          <Input
                            id="phone"
                            type="tel"
                            value={customerDetails.phone}
                            onChange={(e) => handleInputChange("phone", e.target.value)}
                            placeholder="+92 300 1234567"
                            className="pl-10"
                            required
                          />
                        </div>
                      </div>
                      <div className="hidden">
                        <Label htmlFor="email">Email *</Label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                          <Input
                            id="email"
                            type="email"
                            value={"example@gmail.com"}
                            onChange={(e) => handleInputChange("email", e.target.value)}
                            placeholder="you@email.com"
                            className="pl-10"
                            required
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <Separator />
                  <div className="space-y-4">
                    <div className="flex items-center space-x-2 mb-3">
                      <MapPin className="h-5 w-5 text-gray-600" />
                      <h3 className="font-semibold">Delivery Address</h3>
                    </div>

                    <div>
                      <Label htmlFor="address1">Street Address *</Label>
                      <Textarea
                        id="address1"
                        value={customerDetails.address1}
                        onChange={(e) => handleInputChange("address1", e.target.value)}
                        placeholder="House/Flat number, Street name, Area, City"
                        rows={2}
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="address2">Additional Address Info (Optional)</Label>
                      <Input
                        id="address2"
                        value={customerDetails.address2}
                        onChange={(e) => handleInputChange("address2", e.target.value)}
                        placeholder="Apartment, suite, landmark, etc."
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="city">Province *</Label>
                        <Select
                          value="punjab"
                          onValueChange={(value) => handleInputChange("city", value)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select province" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="punjab">Punjab</SelectItem>
                            <SelectItem value="kpk">Khyber Pakhtunkhwa</SelectItem>
                            <SelectItem value="sindh">Sindh</SelectItem>
                            <SelectItem value="balochistan">Balochistan</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="hidden">
                        <Label htmlFor="area">Area *</Label>
                        <Select
                          value="Pakistan"
                          onValueChange={(value) => handleInputChange("area", value)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select area" />
                          </SelectTrigger>
                          <SelectContent>
                          <SelectItem value="Pakistan">Pakistan</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="hidden">
                      <Label htmlFor="postalCode">Postal Code *</Label>
                      <Input
                        id="postalCode"
                        value={"00000"}
                        onChange={(e) => handleInputChange("postalCode", e.target.value)}
                        placeholder="54000"
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="notes">Special Instructions (Optional)</Label>
                      <Textarea
                        id="notes"
                        value={customerDetails.notes}
                        onChange={(e) => handleInputChange("notes", e.target.value)}
                        placeholder="Any special delivery instructions or notes..."
                        rows={3}
                      />
                    </div>
                  </div>

                  <Separator />
                  <Button type="submit" className="w-full" size="lg" disabled={submitting}>
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Processing Order...
                      </>
                    ) : (
                      <>
                        Place Order - Rs {total}
                        <MessageCircle className="h-4 w-4 ml-2" />
                      </>
                    )}
                  </Button>

                  <p className="text-xs text-gray-600 text-center">
                    By placing this order, you agree to our terms and conditions. You will be contacted via WhatsApp to
                    confirm your order.
                  </p>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
