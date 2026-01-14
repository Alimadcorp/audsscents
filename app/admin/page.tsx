"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Loader2, Package, ShoppingCart, Users, TrendingUp, Plus, LogOut, Eye, BarChart3 } from "lucide-react"
import { useAdmin } from "@/contexts/admin-context"
import { FirebaseService } from "@/lib/firebase-service"
import type { Item, Order } from "@/types"

export default function AdminDashboard() {
  const { user, loading, logout } = useAdmin()
  const router = useRouter()
  const [dashboardData, setDashboardData] = useState({
    totalProducts: 0,
    totalOrders: 0,
    pendingOrders: 0,
    totalRevenue: 0,
    lowStockItems: [] as Item[],
    recentOrders: [] as Order[],
  })
  const [dataLoading, setDataLoading] = useState(true)

  useEffect(() => {
    if (!loading && !user) {
      router.push("/admin/login")
    }
  }, [user, loading, router])

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [items, orders] = await Promise.all([FirebaseService.getAllItems(), FirebaseService.getAllOrders()])

        console.log(orders);
        console.log(orders.filter(order => order.status == 'delivered'));
        const pendingOrders = orders.filter((order) => order.status === "processing")
        const totalRevenue = orders
          .filter((order) => order.status == 'delivered')
          .reduce(
            (sum, order) => sum + order.items.reduce((orderSum, item) => orderSum + item.price * item.count, 0),
            0,
          )

        const lowStockItems = items.filter((item) => item.stockAmount <= 5 && item.stockAmount > 0)
        const recentOrders = orders.slice(0, 5)

        setDashboardData({
          totalProducts: items.length,
          totalOrders: orders.length,
          pendingOrders: pendingOrders.length,
          totalRevenue,
          lowStockItems,
          recentOrders,
        })
      } catch (error) {
        console.error("Error fetching dashboard data:", error)
      } finally {
        setDataLoading(false)
      }
    }

    if (user) {
      fetchDashboardData()
    }
  }, [user])

  const handleLogout = async () => {
    try {
      await logout()
      router.push("/admin/login")
    } catch (error) {
      console.error("Error logging out:", error)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
              <p className="text-sm text-gray-600">Welcome back, {user.email}</p>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/">
                <Button variant="outline" size="sm">
                  <Eye className="h-4 w-4 mr-2" />
                  View Site
                </Button>
              </Link>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Quick Actions */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link href="/admin/add">
              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="p-4 text-center">
                  <Plus className="h-8 w-8 mx-auto mb-2 text-teal-600" />
                  <p className="font-medium">Add Product</p>
                </CardContent>
              </Card>
            </Link>
            <Link href="/admin/orders">
              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="p-4 text-center">
                  <ShoppingCart className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                  <p className="font-medium">Manage Orders</p>
                </CardContent>
              </Card>
            </Link>
            <Link href="/admin/products">
              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="p-4 text-center">
                  <Package className="h-8 w-8 mx-auto mb-2 text-green-600" />
                  <p className="font-medium">Manage Products</p>
                </CardContent>
              </Card>
            </Link>
            <Link href="/admin/analytics" className="hidden">
              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="p-4 text-center">
                  <BarChart3 className="h-8 w-8 mx-auto mb-2 text-purple-600" />
                  <p className="font-medium">Analytics</p>
                </CardContent>
              </Card>
            </Link>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Overview</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <Package className="h-8 w-8 text-teal-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Total Products</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {dataLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : dashboardData.totalProducts}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <ShoppingCart className="h-8 w-8 text-blue-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Total Orders</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {dataLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : dashboardData.totalOrders}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <Users className="h-8 w-8 text-orange-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Pending Orders</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {dataLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : dashboardData.pendingOrders}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <TrendingUp className="h-8 w-8 text-green-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Total Revenue</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {dataLoading ? (
                        <Loader2 className="h-6 w-6 animate-spin" />
                      ) : (
                        `Rs ${dashboardData.totalRevenue.toLocaleString()}`
                      )}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Low Stock Alert */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Package className="h-5 w-5 mr-2 text-orange-600" />
                Low Stock Alert
              </CardTitle>
            </CardHeader>
            <CardContent>
              {dataLoading ? (
                <div className="flex justify-center py-4">
                  <Loader2 className="h-6 w-6 animate-spin" />
                </div>
              ) : dashboardData.lowStockItems.length > 0 ? (
                <div className="space-y-3">
                  {dashboardData.lowStockItems.map((item) => (
                    <div key={item.id} className="flex justify-between items-center p-3 bg-orange-50 rounded-lg">
                      <div>
                        <p className="font-medium text-sm">{item.name}</p>
                        <p className="text-xs text-gray-600">ID: {item.id}</p>
                      </div>
                      <Badge variant="destructive">{item.stockAmount} left</Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-4">All products are well stocked!</p>
              )}
            </CardContent>
          </Card>

          {/* Recent Orders */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <ShoppingCart className="h-5 w-5 mr-2 text-blue-600" />
                Recent Orders
              </CardTitle>
            </CardHeader>
            <CardContent>
              {dataLoading ? (
                <div className="flex justify-center py-4">
                  <Loader2 className="h-6 w-6 animate-spin" />
                </div>
              ) : dashboardData.recentOrders.length > 0 ? (
                <div className="space-y-3">
                  {dashboardData.recentOrders.map((order) => (
                    <div key={order.orderId} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium text-sm">#{order.orderId}</p>
                        <p className="text-xs text-gray-600">
                          {order.identity.firstName} {order.identity.lastName}
                        </p>
                      </div>
                      <div className="text-right">
                        <Badge
                          className={
                            order.status === "processing"
                              ? "bg-yellow-100 text-yellow-800"
                              : order.status === "shipped"
                                ? "bg-blue-100 text-blue-800"
                                : "bg-green-100 text-green-800"
                          }
                        >
                          {order.status}
                        </Badge>
                        <p className="text-xs text-gray-600 mt-1">
                          Rs {order.items.reduce((sum, item) => sum + item.price * item.count, 0)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-4">No recent orders</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
