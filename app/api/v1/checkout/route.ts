import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/firebase"
import { doc, getDoc } from "firebase/firestore"
import { FirebaseService } from "@/lib/firebase-service"

interface CheckoutItem {
  id: string
  quantity: number
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      items, // Array of {id, quantity} or single item for backward compatibility
      itemId, // For backward compatibility
      quantity = 1, // For backward compatibility
      customerDetails: { firstName, lastName, email = "example@gmail.com", phone, address1, address2, city, area, postalCode = "000000", notes },
    } = body

    // Validate required fields
    if (!firstName || !lastName || !phone || !address1 || !city) {
      return NextResponse.json(
        {
          error: "Missing required fields: firstName, lastName, phone, address1, city",
        },
        { status: 400 },
      )
    }

    // Handle both single item and multiple items
    let checkoutItems: CheckoutItem[] = []

    if (items && Array.isArray(items)) {
      checkoutItems = items
    } else if (itemId) {
      checkoutItems = [{ id: itemId, quantity }]
    } else {
      return NextResponse.json({ error: "No items provided for checkout" }, { status: 400 })
    }

    if (checkoutItems.length === 0) {
      return NextResponse.json({ error: "No items provided for checkout" }, { status: 400 })
    }

    // Fetch all items and validate stock
    const orderItems = []
    let subtotal = 0
    let totalShipping = 0

    for (const checkoutItem of checkoutItems) {
      const itemDoc = await getDoc(doc(db, "items", checkoutItem.id))
      if (!itemDoc.exists()) {
        return NextResponse.json({ error: `Item ${checkoutItem.id} not found` }, { status: 404 })
      }

      const item = itemDoc.data()

      // Check available stock (not including reserved items)
      if (item.stockAmount < checkoutItem.quantity) {
        return NextResponse.json(
          {
            error: `Insufficient stock for ${item.name}. Only ${item.stockAmount} items available.`,
          },
          { status: 400 },
        )
      }

      // Calculate pricing
      const itemPrice =
        item.currentDiscount > 0 ? Math.round(item.price * (1 - item.currentDiscount / 100)) : item.price
      const itemSubtotal = itemPrice * checkoutItem.quantity
      const itemShipping = item.shippingFee || 0

      subtotal += itemSubtotal
      totalShipping = Math.max(totalShipping, itemShipping) // Use highest shipping fee

      orderItems.push({
        id: checkoutItem.id,
        name: item.name,
        count: checkoutItem.quantity,
        price: itemPrice,
        originalPrice: item.price,
        discount: item.currentDiscount || 0,
        image: item.images?.[0] || "",
      })
    }

    const total = subtotal + totalShipping

    const order = {
      items: orderItems,
      pricing: {
        subtotal,
        shippingFee: totalShipping,
        total,
        itemCount: checkoutItems.reduce((sum, item) => sum + item.quantity, 0),
      },
      wasSuccessful: true,
      status: "processing" as const,
      identity: {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email?.trim() || "",
        phone: phone.trim(),
        address1: address1.trim(),
        address2: address2?.trim() || "",
        city: city.trim(),
        area: area?.trim() || "",
        postalCode: postalCode?.trim() || "",
        notes: notes?.trim() || "",
      },
      paymentMethod: "cod",
      source: "website",
    }

    // Create order using Firebase service (this will handle stock reservations properly)
    const orderId = await FirebaseService.createOrder(order)

    return NextResponse.json({
      success: true,
      orderId,
      message: "Order placed successfully! You'll be contacted on WhatsApp soon.",
      orderDetails: {
        orderId,
        total,
        itemCount: order.pricing.itemCount,
        items: order.items,
      },
    })
  } catch (error) {
    console.error("Checkout error:", error)
    return NextResponse.json(
      {
        error: "Failed to process checkout. Please try again.",
      },
      { status: 500 },
    )
  }
}
