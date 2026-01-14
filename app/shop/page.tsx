"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ProductCard } from "@/components/product-card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, Search, Filter } from "lucide-react"
import { FirebaseService } from "@/lib/firebase-service"
import type { Item } from "@/types"

export default function ShopPage() {
  const [allItems, setAllItems] = useState<Item[]>([])
  const [filteredItems, setFilteredItems] = useState<Item[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [sortBy, setSortBy] = useState("name")
  const [priceRange, setPriceRange] = useState("all")

  useEffect(() => {
    const fetchItems = async () => {
      try {
        const items = await FirebaseService.getAllItems()
        setAllItems(items)
        setFilteredItems(items)
      } catch (error) {
        console.error("Error fetching items:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchItems()
  }, [])

  useEffect(() => {
    let filtered = [...allItems]

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (item) =>
          item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.description.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    // Category filter
    if (categoryFilter !== "all") {
      filtered = filtered.filter((item) => item.category === categoryFilter)
    }

    // Price range filter
    if (priceRange !== "all") {
      switch (priceRange) {
        case "under-2000":
          filtered = filtered.filter((item) => item.price < 2000)
          break
        case "2000-3000":
          filtered = filtered.filter((item) => item.price >= 2000 && item.price <= 3000)
          break
        case "over-3000":
          filtered = filtered.filter((item) => item.price > 3000)
          break
      }
    }

    // Sort
    switch (sortBy) {
      case "price-low":
        filtered.sort((a, b) => a.price - b.price)
        break
      case "price-high":
        filtered.sort((a, b) => b.price - a.price)
        break
      case "rating":
        filtered.sort((a, b) => b.rating.net - a.rating.net)
        break
      case "newest":
        filtered.sort((a, b) => b.id.localeCompare(a.id))
        break
      default:
        filtered.sort((a, b) => a.name.localeCompare(b.name))
    }

    setFilteredItems(filtered)
  }, [allItems, searchTerm, categoryFilter, sortBy, priceRange])

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
        <p>Loading products...</p>
      </div>
    )
  }

  const categories = [
    { name: "Men's Fragrances", href: "/shop/men", count: allItems.filter((item) => item.category === "men").length },
    {
      name: "Women's Fragrances",
      href: "/shop/women",
      count: allItems.filter((item) => item.category === "women").length,
    },
    {
      name: "Unisex Fragrances",
      href: "/shop/unisex",
      count: allItems.filter((item) => item.category === "unisex").length,
    },
  ]

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8 text-teal-800">Shop All Fragrances</h1>

      {/* Category Quick Links */}
      <div className="grid md:grid-cols-3 gap-6 mb-8 hidden">
        {categories.map((category) => (
          <Link key={category.name} href={category.href}>
            <div className="bg-gradient-to-r from-teal-50 to-teal-100 p-6 rounded-lg hover:shadow-md transition-shadow">
              <h3 className="text-lg font-semibold text-teal-800 mb-2">{category.name}</h3>
              <p className="text-teal-600">{category.count} products available</p>
              <Button variant="outline" className="mt-3 bg-transparent" size="sm">
                Browse {category.name.split("'")[0]}
              </Button>
            </div>
          </Link>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white p-6 rounded-lg shadow-sm border mb-8">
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

          <div className="hidden">
            <label className="block text-sm font-medium text-gray-700 mb-2">Price Range</label>
            <Select value={priceRange} onValueChange={setPriceRange}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Prices</SelectItem>
                <SelectItem value="under-2000">Under Rs 2,000</SelectItem>
                <SelectItem value="2000-3000">Rs 2,000 - 3,000</SelectItem>
                <SelectItem value="over-3000">Over Rs 3,000</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Sort By</label>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name">Name A-Z</SelectItem>
                <SelectItem value="price-low">Price: Low to High</SelectItem>
                <SelectItem value="price-high">Price: High to Low</SelectItem>
                <SelectItem value="rating">Highest Rated</SelectItem>
                <SelectItem value="newest">Newest First</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-end">
            <div className="text-sm text-gray-600">
              <p>
                Showing {filteredItems.length} of {allItems.length} products
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Products Grid */}
      {filteredItems.length === 0 ? (
        <div className="text-center py-16">
          <Filter className="h-12 w-12 mx-auto text-gray-400 mb-4" />
          <p className="text-gray-500">No products found matching your criteria.</p>
          <Button
            variant="outline"
            className="mt-4 bg-transparent"
            onClick={() => {
              setSearchTerm("")
              setCategoryFilter("all")
              setPriceRange("all")
              setSortBy("name")
            }}
          >
            Clear Filters
          </Button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredItems.map((item) => (
            <ProductCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  )
}
