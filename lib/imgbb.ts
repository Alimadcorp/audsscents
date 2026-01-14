const IMGBB_API_KEY = process.env.NEXT_PUBLIC_IMGBB_API_KEY

export async function uploadImageToImgBB(file: File): Promise<string> {
  if (!IMGBB_API_KEY) {
    throw new Error("ImgBB API key is not configured")
  }

  const formData = new FormData()
  formData.append("image", file)
  formData.append("key", IMGBB_API_KEY)

  try {
    const response = await fetch("https://api.imgbb.com/1/upload", {
      method: "POST",
      body: formData,
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()

    if (data.success) {
      return data.data.url
    } else {
      throw new Error(data.error?.message || "Upload failed")
    }
  } catch (error) {
    console.error("ImgBB upload error:", error)
    throw new Error("Failed to upload image. Please try again.")
  }
}

// Export alias for compatibility
export const uploadToImgBB = uploadImageToImgBB
