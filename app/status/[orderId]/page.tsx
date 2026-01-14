"use client"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import { collection, query, where, getDocs } from "firebase/firestore"
import { db } from "@/lib/firebase"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Loader2, Package, Truck, CheckCircle, Clock } from "lucide-react"

export default function OrderStatusPage() {
  const params = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const q = query(collection(db, "orders"), where("orderId", "==", params.orderId))
        const snapshot = await getDocs(q)

        if (!snapshot.empty) {
          const orderDoc = snapshot.docs[0]
          setOrder({ id: orderDoc.id, ...orderDoc.data() })
        }
      } catch (error) {
        console.error("Error fetching order:", error)
      } finally {
        setLoading(false)
      }
    }

    if (params.orderId) {
      fetchOrder()
    }
  }, [params.orderId])

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
        <p>Loading order status...</p>
      </div>
    )
  }

  if (!order) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <p>Order not found</p>
      </div>
    )
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "processing":
        return <Clock className="h-5 w-5" />
      case "shipped":
        return <Truck className="h-5 w-5" />
      case "delivered":
        return <CheckCircle className="h-5 w-5" />
      default:
        return <Package className="h-5 w-5" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "processing":
        return "bg-yellow-100 text-yellow-800"
      case "shipped":
        return "bg-blue-100 text-blue-800"
      case "delivered":
        return "bg-green-100 text-green-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8 text-teal-800">Order Status</h1>

        <div className="grid lg:grid-cols-2 gap-8">
          <Card>
            <CardHeader>
              <CardTitle>Order Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-gray-600">Order ID</p>
                <p className="font-mono font-bold">{order.orderId}</p>
              </div>

              <div>
                <p className="text-sm text-gray-600">Status</p>
                <Badge className={`${getStatusColor(order.status)} flex items-center w-fit`}>
                  {getStatusIcon(order.status)}
                  <span className="ml-2 capitalize">{order.status}</span>
                </Badge>
              </div>

              <div>
                <p className="text-sm text-gray-600">Order Date</p>
                <p>{new Date(order.timestamp).toLocaleDateString()}</p>
              </div>

              <div>
                <p className="text-sm text-gray-600">Customer</p>
                <p>
                  {order.identity.firstName} {order.identity.lastName}
                </p>
                <p className="text-sm text-gray-500">{order.identity.phone}</p>
              </div>

              <div>
                <p className="text-sm text-gray-600">Delivery Address</p>
                <p>{order.identity.address1}</p>
                {order.identity.address2 && <p>{order.identity.address2}</p>}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Order Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <div
                    className={`p-2 rounded-full ${order.statusDates.timeOfPurchase ? "bg-green-100" : "bg-gray-100"}`}
                  >
                    <Package
                      className={`h-4 w-4 ${order.statusDates.timeOfPurchase ? "text-green-600" : "text-gray-400"}`}
                    />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">Order Placed</p>
                    {order.statusDates.timeOfPurchase && (
                      <p className="text-sm text-gray-500">
                        {new Date(order.statusDates.timeOfPurchase).toLocaleString()}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <div
                    className={`p-2 rounded-full ${order.statusDates.timeOfShipping ? "bg-green-100" : "bg-gray-100"}`}
                  >
                    <Truck
                      className={`h-4 w-4 ${order.statusDates.timeOfShipping ? "text-green-600" : "text-gray-400"}`}
                    />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">Shipped</p>
                    {order.statusDates.timeOfShipping && (
                      <p className="text-sm text-gray-500">
                        {new Date(order.statusDates.timeOfShipping).toLocaleString()}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <div
                    className={`p-2 rounded-full ${order.statusDates.timeOfDelivery ? "bg-green-100" : "bg-gray-100"}`}
                  >
                    <CheckCircle
                      className={`h-4 w-4 ${order.statusDates.timeOfDelivery ? "text-green-600" : "text-gray-400"}`}
                    />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">Delivered</p>
                    {order.statusDates.timeOfDelivery && (
                      <p className="text-sm text-gray-500">
                        {new Date(order.statusDates.timeOfDelivery).toLocaleString()}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
