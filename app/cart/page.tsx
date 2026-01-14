"use client"

import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Minus, Plus, Trash2, Heart, ShoppingCart } from "lucide-react"
import { useCart } from "@/contexts/cart-context"
import { useWishlist } from "@/contexts/wishlist-context"
import { useToast } from "@/components/ui/toast"

export default function CartPage() {
  const { state: cartState, updateQuantity, removeItem } = useCart()
  const { state: wishlistState, removeItem: removeFromWishlist, addItem: addToCart } = useWishlist()
  const { addToast } = useToast()

  const shippingFee = 200
  const total = cartState.total + (cartState.items.length > 0 ? shippingFee : 0)

  const moveToCart = (item: any) => {
    addToCart(item)
    removeFromWishlist(item.id)
    addToast({
      title: "Moved to Cart",
      description: `${item.name} has been moved to your cart.`,
      variant: "success",
      duration: 3000,
    })
  }

  const handleRemoveFromCart = (itemId: string, itemName: string) => {
    removeItem(itemId)
    addToast({
      title: "Removed from Cart",
      description: `${itemName} has been removed from your cart.`,
      variant: "default",
      duration: 3000,
    })
  }

  const handleRemoveFromWishlist = (itemId: string, itemName: string) => {
    removeFromWishlist(itemId)
    addToast({
      title: "Removed from Wishlist",
      description: `${itemName} has been removed from your wishlist.`,
      variant: "default",
      duration: 3000,
    })
  }

  // Generate checkout URL for cart items
  const getCheckoutUrl = () => {
    const itemsParam = cartState.items.map((item) => `${item.id}:${item.quantity}`).join(",")
    return `/checkout?items=${itemsParam}&source=cart`
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Shopping Cart & Wishlist</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Shopping Cart */}
          <div>
            <h2 className="text-2xl font-semibold mb-4 flex items-center">
              <ShoppingCart className="h-6 w-6 mr-2" />
              Shopping Cart ({cartState.itemCount} items)
            </h2>

            {cartState.items.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <ShoppingCart className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-500 mb-4">Your cart is empty</p>
                  <Link href="/shop">
                    <Button>Continue Shopping</Button>
                  </Link>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {cartState.items.map((item) => (
                  <Card key={item.id}>
                    <CardContent className="p-4">
                      <div className="flex items-center space-x-4">
                        <div className="w-20 h-20 relative">
                          <Image
                            src={item.images?.[0] || "/placeholder.svg?height=80&width=80"}
                            alt={item.name}
                            fill
                            className="object-cover rounded"
                          />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold">{item.name}</h3>
                          <p className="text-teal-600 font-bold">Rs {item.price}</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          >
                            <Minus className="h-4 w-4" />
                          </Button>
                          <span className="w-8 text-center">{item.quantity}</span>
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                        <Button variant="ghost" size="icon" onClick={() => handleRemoveFromCart(item.id, item.name)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Wishlist */}
          <div>
            <h2 className="text-2xl font-semibold mb-4 flex items-center">
              <Heart className="h-6 w-6 mr-2" />
              Wishlist ({wishlistState.itemCount} items)
            </h2>

            {wishlistState.items.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <Heart className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-500 mb-4">Your wishlist is empty</p>
                  <Link href="/shop">
                    <Button variant="outline">Browse Products</Button>
                  </Link>
                </CardContent>
              </Card>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {wishlistState.items.map((item) => (
                  <Card key={item.id}>
                    <CardContent className="p-4">
                      <div className="space-y-3">
                        <div className="aspect-square relative rounded-lg overflow-hidden">
                          <Image
                            src={item.images?.[0] || "/placeholder.svg?height=200&width=200"}
                            alt={item.name}
                            fill
                            className="object-cover"
                          />
                        </div>
                        <div>
                          <h3 className="font-semibold text-sm line-clamp-2">{item.name}</h3>
                          <p className="text-teal-600 font-bold">Rs {item.price}</p>
                        </div>
                        <div className="flex space-x-2">
                          <Button
                            size="sm"
                            className="flex-1"
                            onClick={() => moveToCart(item)}
                            disabled={item.stockAmount === 0}
                          >
                            <ShoppingCart className="h-4 w-4 mr-1" />
                            {item.stockAmount === 0 ? "Out of Stock" : "Add to Cart"}
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleRemoveFromWishlist(item.id, item.name)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Order Summary - Only show if cart has items */}
        {cartState.items.length > 0 && (
          <div>
            <Card>
              <CardContent className="p-6">
                <h2 className="text-xl font-bold mb-4">Order Summary</h2>
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span>Rs {cartState.total}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Shipping:</span>
                    <span>Rs {shippingFee}</span>
                  </div>
                  <div className="border-t pt-2">
                    <div className="flex justify-between font-bold">
                      <span>Total:</span>
                      <span>Rs {total}</span>
                    </div>
                  </div>
                </div>
                <Link href={getCheckoutUrl()}>
                  <Button className="w-full" size="lg">
                    Proceed to Checkout
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
