import { type NextRequest, NextResponse } from "next/server"
import { adminDb, adminAuth } from "@/lib/firebase-admin"

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization")
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const token = authHeader.split("Bearer ")[1]
    await adminAuth.verifyIdToken(token)

    const itemData = await request.json()

    // Generate 6-digit ID
    const itemId = Math.floor(100000 + Math.random() * 900000).toString()

    const item = {
      id: itemId,
      ...itemData,
      sold: 0,
      reserved: 0,
      reviews: [],
      rating: { rates: 0, net: 0 },
    }

    await adminDb.collection("items").doc(itemId).set(item)

    return NextResponse.json({ success: true, itemId })
  } catch (error) {
    return NextResponse.json({ error: "Failed to add item" }, { status: 500 })
  }
}
