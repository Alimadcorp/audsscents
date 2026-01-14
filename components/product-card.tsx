"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Star, ShoppingCart } from "lucide-react"
import type { Item } from "@/types"

interface ProductCardProps {
  item: Item
  priority?: boolean
  showDiscount?: boolean
}

export function ProductCard({ item, priority = false, showDiscount = false }: ProductCardProps) {
  const [imageError, setImageError] = useState(false)

  const ratingValue = typeof item.rating === "object" ? item.rating.net : item.rating || 0
  const discountedPrice = item.currentDiscount > 0 ? item.price - (item.price * item.currentDiscount) / 100 : item.price
  const isOutOfStock = item.stockAmount <= 0

  return (
    <Link href={`/item/${item.id}`} className="block group">
      <Card
        className="relative overflow-hidden border-0 bg-white rounded-none shadow-[0_0_0_1px_rgba(0,0,0,0.05)] hover:shadow-[0_20px_40px_rgba(0,0,0,0.08)] transition-all duration-700"
      >
        <CardContent className="p-0">
          <div className="relative aspect-[4/5] overflow-hidden bg-[#fdfdfd]">
            {!imageError && item.images && item.images.length > 0 ? (
              <Image
                src={item.images[0] || "/placeholder.svg"}
                alt={item.name}
                fill
                className="object-cover transition-transform duration-1000 group-hover:scale-110"
                priority={priority}
                onError={() => setImageError(true)}
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
                <div className="text-gray-300 text-center">
                  <div className="text-2xl font-light tracking-[0.3em] uppercase opacity-20">Scents</div>
                </div>
              </div>
            )}

            {/* Premium Badges */}
            <div className="absolute top-4 left-4 flex flex-col gap-2 z-10">
              {item.currentDiscount > 0 && (
                <div className="bg-black text-white text-[10px] font-black px-2 py-1 uppercase tracking-widest">
                  -{item.currentDiscount}%
                </div>
              )}
              {isOutOfStock && (
                <div className="bg-white/90 backdrop-blur-sm text-black text-[10px] font-black px-2 py-1 uppercase tracking-widest border border-black/5">
                  Sold Out
                </div>
              )}
            </div>

            {/* Quick Add Overlay */}
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center backdrop-blur-[2px]">
              <div className="translate-y-4 group-hover:translate-y-0 transition-transform duration-500 flex flex-col items-center">
                <ShoppingCart className="text-white h-6 w-6 mb-2" />
                <span className="text-white text-[10px] font-black uppercase tracking-[0.3em]">View Details</span>
              </div>
            </div>
          </div>

          <div className="p-8">
            <div className="flex justify-between items-start mb-4">
              <span className="text-[10px] text-teal-600 font-black uppercase tracking-[0.2em]">
                {item.category || "Premium Scent"}
              </span>
              {ratingValue > 0 && (
                <div className="flex items-center gap-1">
                  <Star className="h-3 w-3 fill-teal-600 text-teal-600" />
                  <span className="text-[10px] font-black">{ratingValue.toFixed(1)}</span>
                </div>
              )}
            </div>

            <h3 className="font-black text-2xl mb-6 line-clamp-1 uppercase tracking-tighter group-hover:text-teal-600 transition-colors duration-500">
              {item.name}
            </h3>

            <div className="flex flex-col gap-1">
              <span className="text-xl font-black text-black tracking-tighter">
                Rs. {discountedPrice.toLocaleString()}
              </span>
              {item.currentDiscount > 0 && (
                <span className="text-xs text-black/30 line-through tracking-widest">
                  Rs. {item.price.toLocaleString()}
                </span>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}

export default ProductCard
