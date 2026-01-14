"use client"

import { useState, useEffect } from "react"
import { collection, getDocs, query, where } from "firebase/firestore"
import { db } from "@/lib/firebase"
import { ProductCard } from "@/components/product-card"
import { Loader2 } from "lucide-react"

export default function MenShopPage() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchItems = async () => {
      try {
        const q = query(collection(db, "items"), where("category", "==", "men"))
        const snapshot = await getDocs(q)
        const menItems = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }))
        setItems(menItems)
      } catch (error) {
        console.error("Error fetching men's items:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchItems()
  }, [])

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
        <p>Loading men's fragrances...</p>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-teal-800 mb-2">Men's Fragrances</h1>
        <p className="text-gray-600">Discover bold and sophisticated scents for the modern man</p>
      </div>

      {items.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-gray-500">No men's fragrances available at the moment.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-6">
          {items.map((item) => (
            <ProductCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  )
}
