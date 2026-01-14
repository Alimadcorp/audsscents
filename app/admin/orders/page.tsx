"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Loader2, Search, Package, Phone, MapPin, ArrowLeft, DollarSign, CheckCircle, Truck, Clock } from "lucide-react"
import { useAdmin } from "@/contexts/admin-context"
import { FirebaseService } from "@/lib/firebase-service"
import type { Order } from "@/types"

export default function AdminOrdersPage() {
  const { user, loading } = useAdmin()
  const router = useRouter()
  const [orders, setOrders] = useState<Order[]>([])
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([])
  const [dataLoading, setDataLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null)

  useEffect(() => {
    if (!loading && !user) {
      router.push("/admin/login")
    }
  }, [user, loading, router])

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const allOrders = await FirebaseService.getAllOrders()
        setOrders(allOrders)
        setFilteredOrders(allOrders)
      } catch (error) {
        console.error("Error fetching orders:", error)
      } finally {
        setDataLoading(false)
      }
    }

    if (user) {
      fetchOrders()
    }
  }, [user])

  useEffect(() => {
    let filtered = orders

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (order) =>
          order.orderId.toLowerCase().includes(searchTerm.toLowerCase()) ||
          order.identity.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          order.identity.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          order.identity.phone.includes(searchTerm),
      )
    }

    // Status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter((order) => order.status === statusFilter)
    }

    setFilteredOrders(filtered)
  }, [orders, searchTerm, statusFilter])

  const handleStatusUpdate = async (orderId: string, newStatus: string) => {
    setUpdatingStatus(orderId)
    try {
      let statusField = ""
      if (newStatus === "shipped") statusField = "timeOfShipping"
      if (newStatus === "delivered") statusField = "timeOfDelivery"

      await FirebaseService.updateOrderStatus(orderId, newStatus, statusField)

      // Update local state
      setOrders((prev) =>
        prev.map((order) =>
          order.orderId === orderId
            ? {
              ...order,
              status: newStatus as any,
              statusDates: {
                ...order.statusDates,
                [statusField]: statusField
                  ? new Date().toISOString()
                  : order.statusDates[statusField as keyof typeof order.statusDates],
              },
            }
            : order,
        ),
      )

      alert(`Order ${orderId} status updated to ${newStatus}`)
    } catch (error) {
      console.error("Error updating order status:", error)
      alert("Error updating order status")
    } finally {
      setUpdatingStatus(null)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "processing":
        return <Clock className="h-4 w-4" />
      case "shipped":
        return <Truck className="h-4 w-4" />
      case "delivered":
        return <CheckCircle className="h-4 w-4" />
      default:
        return <Package className="h-4 w-4" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "processing":
        return "bg-yellow-500"
      case "shipped":
        return "bg-blue-500"
      case "delivered":
        return "bg-green-500"
      case "cancelled":
        return "bg-red-500"
      default:
        return "bg-gray-500"
    }
  }
  const totalRevenue = orders
    .filter((order) => order.status === "delivered")
    .reduce(
      (sum, order) => sum + order.items.reduce((orderSum, item) => orderSum + item.price * item.count, 0),
      0,
    )
  //.reduce((sum, order) => sum + (order.revenue || order.pricing.total), 0)

  const pendingRevenue = orders
    .filter((order) => order.status !== "delivered" && order.status !== "cancelled")
    .reduce(
      (sum, order) => sum + order.items.reduce((orderSum, item) => orderSum + item.price * item.count, 0),
      0,
    )
  //.reduce((sum, order) => sum + (order.revenue || order.pricing.total), 0)

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center text-center md:text-left gap-4 py-4">

            <div className="flex flex-col md:flex-row md:items-center md:space-x-4">
              <Link href="/admin">
                <Button variant="outline" size="sm" className="mb-2 md:mb-0">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Dashboard
                </Button>
              </Link>
              <h1 className="text-2xl font-bold text-gray-900">Order Management</h1>
            </div>

            <div className="flex flex-col sm:flex-row sm:space-x-6 text-right md:text-right">
              <div>
                <p className="text-sm text-gray-600">Confirmed Revenue</p>
                <p className="text-lg font-bold text-green-600">Rs {totalRevenue.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Pending Revenue</p>
                <p className="text-lg font-bold text-yellow-600">Rs {pendingRevenue.toLocaleString()}</p>
              </div>
            </div>

          </div>
        </div>
      </header>


      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search orders..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Orders</SelectItem>
                    <SelectItem value="processing">Processing</SelectItem>
                    <SelectItem value="shipped">Shipped</SelectItem>
                    <SelectItem value="delivered">Delivered</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-end">
                <div className="text-sm text-gray-600">
                  <p>Total Orders: {orders.length}</p>
                  <p>Filtered: {filteredOrders.length}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        {dataLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order) => (
              <Card key={order.orderId}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <CardTitle className="text-lg">Order #{order.orderId}</CardTitle>
                      <Badge className={`${getStatusColor(order.status)} text-white`}>
                        <div className="flex items-center space-x-1">
                          {getStatusIcon(order.status)}
                          <span className="capitalize">{order.status}</span>
                        </div>
                      </Badge>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-600">
                        {new Date(order.timestamp).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-3 gap-6">
                    {/* Customer Info */}
                    <div>
                      <h4 className="font-semibold mb-2 flex items-center">
                        <Phone className="h-4 w-4 mr-2" />
                        Customer Details
                      </h4>
                      <div className="space-y-1 text-sm">
                        <p>
                          <strong>Name:</strong> {order.identity.firstName} {order.identity.lastName}
                        </p>
                        <p>
                          <strong>Phone:</strong> {order.identity.phone}
                        </p>
                      </div>
                    </div>

                    {/* Address */}
                    <div>
                      <h4 className="font-semibold mb-2 flex items-center">
                        <MapPin className="h-4 w-4 mr-2" />
                        Delivery Address
                      </h4>
                      <div className="space-y-1 text-sm">
                        <p>{order.identity.address1}</p>
                        {order.identity.address2 && <p>{order.identity.address2}</p>}
                        <p>
                          {order.identity.city}
                          {order.identity.area && `, ${order.identity.area}`}
                        </p>
                      </div>
                    </div>
                    <div>
                      <h4 className="font-semibold mb-2 flex items-center">
                        <Package className="h-4 w-4 mr-2" />
                        Items ({order.pricing.itemCount})
                      </h4>
                      <div className="space-y-1 text-sm">
                        {order.items.map((item, index) => (
                          <div key={index} className="flex justify-between">
                            <span>
                              {item.name} x{item.count}
                            </span>
                            <span>Rs {(item.price * item.count).toLocaleString()}</span>
                          </div>
                        ))}
                        <div className="border-t pt-1 mt-2">
                          <div className="flex justify-between font-semibold">
                            <span>Total:</span>
                            <span>Rs  {order.items.reduce((sum, item) => {
                              return sum + item.price * item.count;
                            }, 0).toLocaleString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="mt-6 pt-4 border-t">
                    <div className="grid grid-cols-1 gap-3 items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="flex space-x-2">
                          {order.status === "processing" && (
                            <Button
                              size="sm"
                              onClick={() => handleStatusUpdate(order.orderId, "shipped")}
                              disabled={updatingStatus === order.orderId}
                            >
                              {updatingStatus === order.orderId ? (
                                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                              ) : (
                                <Truck className="h-4 w-4 mr-2" />
                              )}
                              Mark as Shipped
                            </Button>
                          )}
                          {order.status === "shipped" && (
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button size="sm" className="bg-green-600 hover:bg-green-700">
                                  <CheckCircle className="h-4 w-4 mr-2" />
                                  Mark as Delivered
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Confirm Delivery</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure this order has been delivered? This will:
                                    <br />• Move reserved items to sold
                                    <br />• Confirm revenue of Rs {order.pricing.total.toLocaleString()}
                                    <br />• Update order status to delivered
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => handleStatusUpdate(order.orderId, "delivered")}
                                    className="bg-green-600 hover:bg-green-700"
                                  >
                                    Confirm Delivery
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          )}
                          {order.status !== "delivered" && order.status !== "cancelled" && (
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleStatusUpdate(order.orderId, "cancelled")}
                              disabled={updatingStatus === order.orderId}
                            >
                              Cancel Order
                            </Button>
                          )}
                        </div>
                      </div>

                      {/* Revenue Status */}
                      <div className="text-right">
                        {order.status === "delivered" ? (
                          <div className="flex items-center space-x-1 text-green-600">
                            <CheckCircle className="h-4 w-4" />
                            <span className="text-sm font-medium">Revenue Confirmed</span>
                          </div>
                        ) : order.status === "cancelled" ? (
                          <div className="flex items-center space-x-1 text-red-600">
                            <span className="text-sm font-medium">Revenue Lost</span>
                          </div>
                        ) : (
                          <div className="flex items-center space-x-1 text-yellow-600">
                            <Clock className="h-4 w-4" />
                            <span className="text-sm font-medium">Revenue Pending</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {filteredOrders.length === 0 && !dataLoading && (
          <div className="text-center py-12">
            <Package className="h-12 w-12 mx-auto text-gray-400 mb-4" />
            <p className="text-gray-500">No orders found matching your criteria.</p>
          </div>
        )}
      </div>
    </div>
  )
}
