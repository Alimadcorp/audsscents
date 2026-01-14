"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Loader2, ArrowLeft, Upload, X, Save, Trash2 } from "lucide-react"
import { useAdmin } from "@/contexts/admin-context"
import { FirebaseService } from "@/lib/firebase-service"
import { uploadImageToImgBB } from "@/lib/imgbb"
import { getPerfumeDescription } from "@/lib/perfume-descriptions"
import type { Item } from "@/types"

export default function EditProductPage({ params }: { params: { id: string } }) {
  const { user, loading } = useAdmin()
  const router = useRouter()
  const [item, setItem] = useState<Item | null>(null)
  const [dataLoading, setDataLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: 0,
    shippingFee: 200,
    category: "unisex" as "men" | "women" | "unisex",
    currentDiscount: 0,
    stockAmount: 0,
    images: [] as string[],
  })

  useEffect(() => {
    if (!loading && !user) {
      router.push("/admin/login")
    }
  }, [user, loading, router])

  useEffect(() => {
    const fetchItem = async () => {
      try {
        const fetchedItem = await FirebaseService.getItemById(params.id)
        if (fetchedItem) {
          setItem(fetchedItem)
          setFormData({
            name: fetchedItem.name,
            description: fetchedItem.description,
            price: fetchedItem.price,
            shippingFee: fetchedItem.shippingFee,
            category: fetchedItem.category,
            currentDiscount: fetchedItem.currentDiscount,
            stockAmount: fetchedItem.stockAmount,
            images: fetchedItem.images || [],
          })
        } else {
          setError("Product not found")
        }
      } catch (error) {
        console.error("Error fetching item:", error)
        setError("Failed to load product")
      } finally {
        setDataLoading(false)
      }
    }

    if (user && params.id) {
      fetchItem()
    }
  }, [user, params.id])

  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
    setError("")
    setSuccess("")
  }

  const handleCategoryChange = (category: "men" | "women" | "unisex") => {
    setFormData((prev) => ({
      ...prev,
      category,
      description: prev.description || getPerfumeDescription(category),
    }))
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5MB")
      return
    }

    setUploading(true)
    setError("")

    try {
      const imageUrl = await uploadImageToImgBB(file)
      setFormData((prev) => ({
        ...prev,
        images: [...prev.images, imageUrl],
      }))
      setSuccess("Image uploaded successfully!")
    } catch (error) {
      console.error("Error uploading image:", error)
      setError("Failed to upload image. Please try again.")
    } finally {
      setUploading(false)
    }
  }

  const removeImage = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }))
  }

  const handleSave = async () => {
    if (!formData.name.trim() || !formData.description.trim() || formData.price <= 0) {
      setError("Please fill in all required fields")
      return
    }

    if (formData.images.length === 0) {
      setError("Please add at least one product image")
      return
    }

    setSaving(true)
    setError("")

    try {
      const updates: Partial<Item> = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        price: formData.price,
        shippingFee: formData.shippingFee,
        total: formData.price + formData.shippingFee,
        category: formData.category,
        currentDiscount: formData.currentDiscount,
        stockAmount: formData.stockAmount,
        images: formData.images,
      }

      await FirebaseService.updateItem(params.id, updates)
      setSuccess("Product updated successfully!")

      // Redirect after a short delay
      setTimeout(() => {
        router.push("/admin/products")
      }, 1500)
    } catch (error) {
      console.error("Error updating product:", error)
      setError("Failed to update product. Please try again.")
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this product? This action cannot be undone.")) {
      return
    }

    setSaving(true)
    setError("")

    try {
      await FirebaseService.deleteItem(params.id)
      setSuccess("Product deleted successfully!")

      setTimeout(() => {
        router.push("/admin/products")
      }, 1000)
    } catch (error) {
      console.error("Error deleting product:", error)
      setError("Failed to delete product. Please try again.")
    } finally {
      setSaving(false)
    }
  }

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (dataLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading product...</span>
      </div>
    )
  }

  if (!item) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Product Not Found</h1>
          <Link href="/admin/products">
            <Button>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Products
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <Link href="/admin/products">
                <Button variant="outline" size="sm">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Products
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Edit Product</h1>
                <p className="text-sm text-gray-600">Update product information and images</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button onClick={handleDelete} variant="destructive" disabled={saving}>
                <Trash2 className="h-4 w-4 mr-2" />
                Delete Product
              </Button>
              <Button onClick={handleSave} disabled={saving} className="bg-blue-600 hover:bg-blue-700">
                {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
                Save Changes
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Status Messages */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-md">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {success && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-md">
            <p className="text-green-800">{success}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Product Information */}
          <Card>
            <CardHeader>
              <CardTitle>Product Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="name">Product Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  placeholder="Enter product name"
                />
              </div>

              <div>
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleInputChange("description", e.target.value)}
                  placeholder="Enter product description"
                  rows={4}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="price">Price (Rs) *</Label>
                  <Input
                    id="price"
                    type="number"
                    value={formData.price}
                    onChange={(e) => handleInputChange("price", Number.parseInt(e.target.value) || 0)}
                    placeholder="0"
                  />
                </div>

                <div>
                  <Label htmlFor="shippingFee">Shipping Fee (Rs)</Label>
                  <Input
                    id="shippingFee"
                    type="number"
                    value={formData.shippingFee}
                    onChange={(e) => handleInputChange("shippingFee", Number.parseInt(e.target.value) || 0)}
                    placeholder="200"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="category">Category *</Label>
                <Select value={formData.category} onValueChange={handleCategoryChange}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="men">Men</SelectItem>
                    <SelectItem value="women">Women</SelectItem>
                    <SelectItem value="unisex">Unisex</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="discount">Discount (%)</Label>
                  <Input
                    id="discount"
                    type="number"
                    value={formData.currentDiscount}
                    onChange={(e) => handleInputChange("currentDiscount", Number.parseInt(e.target.value) || 0)}
                    placeholder="0"
                    min="0"
                    max="100"
                  />
                </div>

                <div>
                  <Label htmlFor="stock">Stock Amount *</Label>
                  <Input
                    id="stock"
                    type="number"
                    value={formData.stockAmount}
                    onChange={(e) => handleInputChange("stockAmount", Number.parseInt(e.target.value) || 0)}
                    placeholder="0"
                    min="0"
                  />
                </div>
              </div>

              {/* Current Stats */}
              <div className="pt-4 border-t">
                <h4 className="font-semibold mb-2">Current Stats</h4>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Sold</p>
                    <p className="font-semibold">{item.sold || 0}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Reserved</p>
                    <p className="font-semibold">{item.reserved || 0}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Revenue</p>
                    <p className="font-semibold">Rs {(item.revenue || 0).toLocaleString()}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Product Images */}
          <Card>
            <CardHeader>
              <CardTitle>Product Images</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Upload Button */}
                <div>
                  <Label htmlFor="image-upload">Add Image</Label>
                  <div className="mt-2">
                    <input
                      id="image-upload"
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      disabled={uploading}
                      className="hidden"
                    />
                    <Button
                      onClick={() => document.getElementById("image-upload")?.click()}
                      disabled={uploading}
                      variant="outline"
                      className="w-full"
                    >
                      {uploading ? (
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      ) : (
                        <Upload className="h-4 w-4 mr-2" />
                      )}
                      {uploading ? "Uploading..." : "Upload Image"}
                    </Button>
                  </div>
                </div>

                {/* Image Grid */}
                <div className="grid grid-cols-2 gap-4">
                  {formData.images.map((image, index) => (
                    <div key={index} className="relative group">
                      <div className="aspect-square relative overflow-hidden rounded-lg border">
                        <Image
                          src={image || "/placeholder.svg"}
                          alt={`Product image ${index + 1}`}
                          fill
                          className="object-cover"
                        />
                        <button
                          onClick={() => removeImage(index)}
                          className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                      {index === 0 && <Badge className="absolute bottom-2 left-2 bg-blue-500">Main Image</Badge>}
                    </div>
                  ))}
                </div>

                {formData.images.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <Upload className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                    <p>No images uploaded yet</p>
                    <p className="text-sm">Upload at least one product image</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
