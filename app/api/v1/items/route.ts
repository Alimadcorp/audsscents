import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/firebase"
import { collection, getDocs, query, where } from "firebase/firestore"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const filter = searchParams.get("filter")

    const itemsRef = collection(db, "items")
    let q = itemsRef

    if (filter && ["men", "women", "unisex"].includes(filter)) {
      q = query(itemsRef, where("category", "==", filter))
    }

    const snapshot = await getDocs(q)
    const items = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))

    return NextResponse.json({ items })
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch items" }, { status: 500 })
  }
}
