"use client"

import type React from "react"

import { useParams, useRouter } from "next/navigation"

export default function CheckoutPage() {
  const params = useParams()
  const router = useRouter()
  router.push("/checkout?items="+params.id+":1");
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8 text-teal-800">Loading</h1>
    </div>
  )
}
