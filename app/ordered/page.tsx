"use client"

import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { CheckCircle, Package, MessageCircle, Phone, Clock, TrendingUp } from "lucide-react"

export default function OrderedPage() {
  const searchParams = useSearchParams()
  const orderId = searchParams.get("orderId")
  const message = searchParams.get("message")

  return (
    <div className="container mx-auto px-4 py-16">
      <div className="max-w-2xl mx-auto text-center">
        <div className="mb-8">
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-green-600 mb-2">Order Placed Successfully!</h1>
          <p className="text-gray-600">Thank you for your purchase. Your order is being processed.</p>
        </div>

        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold mb-2">Order Details</h2>
                {orderId && (
                  <p className="text-gray-600">
                    Order ID: <span className="font-mono font-bold text-teal-600">#{orderId}</span>
                  </p>
                )}
              </div>

              {/* WhatsApp Contact Message */}
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center justify-center space-x-2 text-green-700 mb-2">
                  <MessageCircle className="h-5 w-5" />
                  <span className="font-medium">You'll be contacted on WhatsApp soon!</span>
                </div>
                <p className="text-sm text-green-600 text-center">
                  {message || "Your order is being processed. You'll be contacted on WhatsApp soon."}
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="border border-blue-200 bg-blue-50 p-4 rounded-lg">
                  <div className="flex items-center justify-center space-x-2 text-blue-600 mb-2">
                    <Package className="h-5 w-5" />
                    <span className="font-medium">Cash on Delivery</span>
                  </div>
                  <p className="text-sm text-blue-600 text-center">
                    You will pay when your order is delivered to your address.
                  </p>
                </div>

                <div className="border border-teal-200 bg-teal-50 p-4 rounded-lg">
                  <div className="flex items-center justify-center space-x-2 text-teal-600 mb-2">
                    <Clock className="h-5 w-5" />
                    <span className="font-medium">Processing Time</span>
                  </div>
                  <p className="text-sm text-teal-600 text-center">Orders are typically processed within 24 hours.</p>
                </div>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex items-center justify-center space-x-2 text-yellow-700 mb-2">
                  <Phone className="h-5 w-5" />
                  <span className="font-medium">Contact Information</span>
                </div>
                <div className="text-sm text-yellow-600 space-y-1">
                  <p>📞 +923284459326</p>
                  <p>📞 +923284024573</p>
                  <p>📧 audsscent@gmail.com</p>
                </div>
              </div>

              {/* Order Status Info */}
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-center space-x-2 text-gray-700 mb-2">
                  <Package className="h-5 w-5" />
                  <span className="font-medium">Order Status</span>
                </div>
                <div className="text-sm text-gray-600 space-y-1">
                  <p>✅ Order Placed</p>
                  <p>⏳ Awaiting Confirmation Call</p>
                  <p>📦 Will be shipped after confirmation</p>
                  <p>🚚 Payment will done confirmed on delivery</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          {orderId && (
            <Link href={`/status/${orderId}`}>
              <Button variant="outline">Track Your Order</Button>
            </Link>
          )}
          <Link href="/shop">
            <Button>Continue Shopping</Button>
          </Link>
        </div>

        <div className="mt-8 text-center">
          <p className="text-sm text-gray-500">
            Need help? Contact us at{" "}
            <a href="mailto:audsscent@gmail.com" className="text-teal-600 hover:underline">
              audsscent@gmail.com
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}
