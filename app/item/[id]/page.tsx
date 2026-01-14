"use client"

import type React from "react"

import { useState, useEffect } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Star, ShoppingCart, Heart, Minus, Plus, Loader2 } from "lucide-react"
import { useParams, useRouter } from "next/navigation"
import { FirebaseService } from "@/lib/firebase-service"
import { useCart } from "@/contexts/cart-context"
import type { Item } from "@/types"
import { useWishlist } from "@/contexts/wishlist-context"
import { MarkdownRenderer } from "@/lib/markdown"
import { useToast } from "@/components/ui/toast"

export default function ItemPage() {
  const params = useParams()
  const router = useRouter()
  const { addItem } = useCart()
  const { addToast } = useToast()
  const [item, setItem] = useState<Item | null>(null)
  const [loading, setLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)
  const [selectedImage, setSelectedImage] = useState(0)
  const [reviewForm, setReviewForm] = useState({
    customerName: localStorage.getItem("customerNameee") || "",
    comment: "",
    rating: 5,
  })
  const [submittingReview, setSubmittingReview] = useState(false)

  const { addItem: addToWishlist, removeItem: removeFromWishlist, isInWishlist } = useWishlist()

  useEffect(() => {
    const fetchItem = async () => {
      try {
        if (params.id) {
          const fetchedItem = await FirebaseService.getItemById(params.id as string)
          setItem(fetchedItem)
        }
      } catch (error) {
        console.error("Error fetching item:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchItem()
  }, [params.id])

  const handleAddToCart = () => {
    if (item) {
      for (let i = 0; i < quantity; i++) {
        addItem(item)
      }
      addToast({
        title: "Added to Cart",
        description: `${quantity} ${item.name} added to your cart!`,
        variant: "success",
        duration: 3000,
      })
    }
  }

  const handleWishlistToggle = () => {
    if (item) {
      if (isInWishlist(item.id)) {
        removeFromWishlist(item.id)
        addToast({
          title: "Removed from Wishlist",
          description: `${item.name} removed from your wishlist.`,
          variant: "default",
          duration: 3000,
        })
      } else {
        addToWishlist(item)
        addToast({
          title: "Added to Wishlist",
          description: `${item.name} added to your wishlist.`,
          variant: "success",
          duration: 3000,
        })
      }
    }
  }

  const handleBuyNow = () => {
    if (item) {
      router.push(`/checkout?items=${item.id}:${quantity}`)
    }
  }

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!item) return
    if(reviewForm.comment.length < 4) return;
    localStorage.setItem("customerNameee", reviewForm.customerName);
    setSubmittingReview(true)
    try {
      await FirebaseService.addReview(item.id, {
        customerName: reviewForm.customerName,
        comment: reviewForm.comment,
        rating: reviewForm.rating,
      })

      // Refresh item data to show new review
      const updatedItem = await FirebaseService.getItemById(item.id)
      setItem(updatedItem)

      // Reset form
      setReviewForm({
        customerName: "",
        comment: "",
        rating: 5,
      })

      addToast({
        title: "Review Submitted",
        description: "Thank you for your review!",
        variant: "success",
        duration: 3000,
      })
    } catch (error) {
      console.error("Error submitting review:", error)
      addToast({
        title: "Error",
        description: "Failed to submit review. Please try again.",
        variant: "destructive",
        duration: 3000,
      })
    } finally {
      setSubmittingReview(false)
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
        <p>Loading product...</p>
      </div>
    )
  }

  if (!item) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <p>Product not found</p>
      </div>
    )
  }

  const discountedPrice =
    item.currentDiscount > 0 ? Math.round(item.price * (1 - item.currentDiscount / 100)) : item.price

  return (
    <div className="container mx-auto px-2 py-8 w-[96%]">
      <div className="grid lg:grid-cols-2 gap-8">
        <div className="space-y-4">
          <div className="aspect-square relative">
            <Image
              src={item.images[selectedImage] || "/placeholder.svg?height=500&width=500"}
              alt={item.name}
              fill
              className="object-cover rounded-lg"
            />
            {item.currentDiscount > 0 && (
              <Badge className="absolute top-4 right-4 bg-red-500 text-white">-{item.currentDiscount}% OFF</Badge>
            )}
          </div>
          <div className="flex space-x-2 overflow-x-auto">
            {item.images.map((image, index) => (
              <button
                key={index}
                onClick={() => setSelectedImage(index)}
                className={`flex-shrink-0 w-20 h-20 relative rounded-lg overflow-hidden border-2 ${
                  selectedImage === index ? "border-teal-500" : "border-gray-200"
                }`}
              >
                <Image
                  src={image || "/placeholder.svg?height=80&width=80"}
                  alt={`${item.name} ${index + 1}`}
                  fill
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{item.name}</h1>
            <div className="flex items-center space-x-2 mb-4">
              <div className="flex items-center">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`h-5 w-5 ${
                      i < Math.ceil(item.rating.net) ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                    }`}
                  />
                ))}
              </div>
              <span className="text-gray-600">({item.rating.rates} reviews)</span>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <span className="text-3xl font-bold text-teal-600">Rs {discountedPrice}</span>
            {item.currentDiscount > 0 && (
              <>
                <span className="text-xl text-gray-500 line-through">Rs {item.price}</span>
                <Badge variant="destructive">Save Rs {item.price - discountedPrice}</Badge>
              </>
            )}
          </div>

          <div className="prose max-w-none w-[100%] px-0">
            <MarkdownRenderer content={item.description} />
          </div>

          <div className="flex items-center space-x-4">
            <span className="font-medium">Quantity:</span>
            <div className="flex items-center border rounded-lg">
              <Button variant="ghost" size="icon" onClick={() => setQuantity(Math.max(1, quantity - 1))}>
                <Minus className="h-4 w-4" />
              </Button>
              <span className="px-4 py-2 font-medium">{quantity}</span>
              <Button variant="ghost" size="icon" onClick={() => setQuantity(Math.min(item.stockAmount, quantity + 1))}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <span className="text-sm text-gray-600">{item.stockAmount} in stock</span>
          </div>

          <div className="flex space-x-4">
            <Button
              size="lg"
              className="flex-1 bg-teal-600 hover:bg-teal-700"
              onClick={handleAddToCart}
              disabled={item.stockAmount === 0}
            >
              <ShoppingCart className="h-5 w-5 mr-2" />
              {item.stockAmount === 0 ? "Out of Stock" : "Add to Cart"}
            </Button>
            <Button size="lg" onClick={handleBuyNow} disabled={item.stockAmount === 0} className="flex-1">
              Buy Now
            </Button>
            <Button size="lg" variant="outline" onClick={handleWishlistToggle} className="hidden">
              <Heart className={`h-5 w-5 mr-2 ${isInWishlist(item?.id || "") ? "fill-red-500 text-red-500" : ""}`} />
              {isInWishlist(item?.id || "") ? "♥" : "♡"}
            </Button>
          </div>

          <div className="border-t pt-6">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium">Category:</span>
                <span className="ml-2 capitalize">{item.category}</span>
              </div>
              <div>
                <span className="font-medium">Shipping:</span>
                <span className="ml-2">Rs {item.shippingFee}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-12">
        <h2 className="text-2xl font-bold mb-6">Customer Reviews</h2>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Write a Review</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmitReview} className="space-y-4">
              <div>
                <Label htmlFor="customerName">Your Name</Label>
                <Input
                  id="customerName"
                  value={reviewForm.customerName}
                  onChange={(e) => setReviewForm({ ...reviewForm, customerName: e.target.value })}
                  required
                />
              </div>

              <div>
                <Label>Rating</Label>
                <div className="flex space-x-1">
                  {[1, 2, 3, 4, 5].map((rating) => (
                    <button
                      key={rating}
                      type="button"
                      onClick={() => setReviewForm({ ...reviewForm, rating })}
                      className="p-1"
                    >
                      <Star
                        className={`h-6 w-6 ${
                          rating <= reviewForm.rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <Label htmlFor="comment">Your Review</Label>
                <Textarea
                  id="comment"
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                  rows={4}
                  required
                />
              </div>

              <Button type="submit" disabled={submittingReview}>
                {submittingReview ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  "Submit Review"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-4">
          {item.reviews.map((review, index) => (
            <Card key={index}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <span className="font-medium">{review.customerName || "Anonymous"}</span>
                    <div className="flex items-center">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${
                            i < (review.rating || 5) ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <span className="text-sm text-gray-500">{new Date(review.timestamp).toLocaleDateString()}</span>
                </div>
                <p className="text-gray-700">{review.comment}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
