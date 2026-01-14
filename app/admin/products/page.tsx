"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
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
import { Loader2, Search, Plus, Edit, Trash2, Package, ArrowLeft, DollarSign, TrendingUp } from "lucide-react"
import { useAdmin } from "@/contexts/admin-context"
import { FirebaseService } from "@/lib/firebase-service"
import { StockProgress } from "@/components/stock-progress"
import type { Item } from "@/types"

export default function AdminProductsPage() {
  const { user, loading } = useAdmin()
  const router = useRouter()
  const [products, setProducts] = useState<Item[]>([])
  const [filteredProducts, setFilteredProducts] = useState<Item[]>([])
  const [dataLoading, setDataLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [stockFilter, setStockFilter] = useState("all")
  const [totalRevenue, setTotalRevenue] = useState(0)

  useEffect(() => {
    if (!loading && !user) {
      router.push("/admin/login")
    }
  }, [user, loading, router])

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const allProducts = await FirebaseService.getAllItems()
        setProducts(allProducts)
        setFilteredProducts(allProducts)
        const revenue = allProducts.reduce((sum, product) => sum + (product.revenue || 0), 0)
        setTotalRevenue(revenue)
      } catch (error) {
        console.error("Error fetching products:", error)
      } finally {
        setDataLoading(false)
      }
    }

    if (user) {
      fetchProducts()
    }
  }, [user])

  useEffect(() => {
    let filtered = products

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (product) =>
          product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          product.id.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    // Category filter
    if (categoryFilter !== "all") {
      filtered = filtered.filter((product) => product.category === categoryFilter)
    }

    // Stock filter
    if (stockFilter === "low") {
      filtered = filtered.filter((product) => product.stockAmount <= 5 && product.stockAmount > 0)
    } else if (stockFilter === "out") {
      filtered = filtered.filter((product) => product.stockAmount === 0)
    } else if (stockFilter === "reserved") {
      filtered = filtered.filter((product) => product.reserved > 0)
    }

    setFilteredProducts(filtered)
  }, [products, searchTerm, categoryFilter, stockFilter])

  const handleDeleteProduct = async (productId: string) => {
    try {
      await FirebaseService.deleteItem(productId)
      const updatedProducts = products.filter((product) => product.id !== productId)
      setProducts(updatedProducts)
      alert("Product deleted successfully!")
    } catch (error) {
      console.error("Error deleting product:", error)
      alert("Error deleting product")
    }
  }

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
          <div className="grid grid-cols-1 items-center py-4">
            <div className="grid grid-cols-1 items-center space-x-4">
              <Link href="/admin">
                <Button variant="outline" size="sm">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Dashboard
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Product Management</h1>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/admin/add">
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Product
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search products..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    <SelectItem value="men">Men</SelectItem>
                    <SelectItem value="women">Women</SelectItem>
                    <SelectItem value="unisex">Unisex</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Stock Status</label>
                <Select value={stockFilter} onValueChange={setStockFilter}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Products</SelectItem>
                    <SelectItem value="low">Low Stock</SelectItem>
                    <SelectItem value="out">Out of Stock</SelectItem>
                    <SelectItem value="reserved">Has Reservations</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-end">
                <div className="text-sm text-gray-600">
                  <p>Total Products: {products.length}</p>
                  <p>Filtered: {filteredProducts.length}</p>
                </div>
              </div>

              <div className="flex items-end">
                <div className="text-sm text-green-600">
                  <div className="flex items-center space-x-1">
                    <TrendingUp className="h-4 w-4" />
                    <span>Revenue</span>
                  </div>
                  <p className="font-bold">Rs {totalRevenue.toLocaleString()}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Products Grid */}
        {dataLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <Card key={product.id} className="overflow-hidden">
                <div className="aspect-square relative">
                  <Image
                    src={product.images[0] || "/placeholder.svg?height=200&width=200"}
                    alt={product.name}
                    fill
                    className="object-cover"
                  />
                  {product.currentDiscount > 0 && (
                    <Badge className="absolute top-2 right-2 bg-red-500">-{product.currentDiscount}%</Badge>
                  )}
                  {product.stockAmount <= 5 && product.stockAmount > 0 && (
                    <Badge className="absolute top-2 left-2 bg-orange-500">Low Stock</Badge>
                  )}
                  {product.stockAmount === 0 && product.reserved === 0 && (
                    <Badge className="absolute top-2 left-2 bg-gray-500">Out of Stock</Badge>
                  )}
                  {product.stockAmount === 0 && product.reserved > 0 && (
                    <Badge className="absolute top-2 left-2 bg-yellow-500">All Reserved</Badge>
                  )}
                </div>

                <CardContent className="p-4">
                  <div className="mb-2">
                    <h3 className="font-semibold text-sm line-clamp-2">{product.name}</h3>
                    <p className="text-xs text-gray-500">ID: {product.id}</p>
                  </div>

                  <div className="flex items-center justify-between mb-2">
                    <span className="text-lg font-bold text-teal-600">Rs {product.price}</span>
                    <Badge variant="outline" className="capitalize">
                      {product.category}
                    </Badge>
                  </div>

                  {/* Stock Progress Bar */}
                  <div className="mb-3">
                    <StockProgress
                      sold={product.sold}
                      reserved={product.reserved}
                      stockAmount={product.stockAmount}
                      showLabels={true}
                    />
                  </div>

                  {/* Revenue Display */}
                  {product.revenue && product.revenue > 0 && (
                    <div className="mb-3 p-2 bg-green-50 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-1">
                          <DollarSign className="h-3 w-3 text-green-600" />
                          <span className="text-xs text-green-600">Revenue</span>
                        </div>
                        <span className="text-sm font-bold text-green-600">Rs {product.revenue.toLocaleString()}</span>
                      </div>
                    </div>
                  )}

                  <div className="flex space-x-2">
                    <Link href={`/admin/products/edit/${product.id}`}>
                      <Button variant="outline" size="sm" className="flex-1 bg-transparent">
                        <Edit className="h-4 w-4 mr-1" />
                        Edit
                      </Button>
                    </Link>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700 bg-transparent">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Product</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to delete "{product.name}"? This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDeleteProduct(product.id)}
                            className="bg-red-600 hover:bg-red-700"
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {filteredProducts.length === 0 && !dataLoading && (
          <div className="text-center py-12">
            <Package className="h-12 w-12 mx-auto text-gray-400 mb-4" />
            <p className="text-gray-500">No products found matching your criteria.</p>
          </div>
        )}
      </div>
    </div>
  )
}
