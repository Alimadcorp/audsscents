import { type NextRequest, NextResponse } from "next/server"
import { signInWithEmailAndPassword } from "firebase/auth"
import { auth } from "@/lib/firebase"

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()

    const userCredential = await signInWithEmailAndPassword(auth, email, password)
    const token = await userCredential.user.getIdToken()

    return NextResponse.json({
      success: true,
      token,
      user: {
        uid: userCredential.user.uid,
        email: userCredential.user.email,
      },
    })
  } catch (error: any) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 })
  }
}
