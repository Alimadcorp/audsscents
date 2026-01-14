import Link from "next/link"
import { MailIcon, Instagram, Phone, Mail, Globe, MessageCircle } from "lucide-react"

export function Footer() {
  const facebookUrl = process.env.NEXT_PUBLIC_FACEBOOK_URL || "#"
  const instagramUrl = process.env.NEXT_PUBLIC_INSTAGRAM_URL || "#"
  const whatsappUrl = process.env.NEXT_PUBLIC_WHATSAPP_URL || "#"

  return (
    <footer className="bg-teal-900 text-white pl-4">
      <div className="container mx-auto px-4 py-12">
        <div className="grid md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-xl font-bold mb-4 text-yellow-300">AUD'S SCENTS</h3>
            <p className="text-teal-200 mb-4">Fragrance That Defines You</p>
            <div className="flex space-x-4">
              <Link href={facebookUrl} className="text-teal-200 hover:text-white">
                <MailIcon className="h-5 w-5" />
              </Link>
              <Link href={instagramUrl} className="text-teal-200 hover:text-white">
                <Instagram className="h-5 w-5" />
              </Link>
              <Link href={whatsappUrl} className="text-teal-200 hover:text-white">
                <MessageCircle className="h-5 w-5" />
              </Link>
            </div>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Quick Links</h4>
            <div className="space-y-2">
              <Link href="/shop" className="block text-teal-200 hover:text-white">
                Shop
              </Link>
              <Link href="/about" className="block text-teal-200 hover:text-white">
                About Us
              </Link>
              <Link href="/privacy-policy" className="block text-teal-200 hover:text-white">
                Privacy Policy
              </Link>
            </div>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Categories</h4>
            <div className="space-y-2">
              <Link href="/shop/men" className="block text-teal-200 hover:text-white">
                Men's Fragrances
              </Link>
              <Link href="/shop/women" className="block text-teal-200 hover:text-white">
                Women's Fragrances
              </Link>
              <Link href="/shop/unisex" className="block text-teal-200 hover:text-white">
                Unisex Fragrances
              </Link>
            </div>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Contact Info</h4>
            <div className="space-y-2 text-teal-200">
              <a href="https://wa.me/923284459326" className="flex items-center">
                <Phone className="h-4 w-4 mr-2" />
                +923284459326
              </a>
              <a href="https://wa.me/923284024573" className="flex items-center">
                <Phone className="h-4 w-4 mr-2" />
                +923284024573
              </a>
              <a href="mailto:audsscent@gmail.com" className="flex items-center">
                <Mail className="h-4 w-4 mr-2" />
                audsscent@gmail.com
              </a>
              <a href="https://audsscents.shop" className="flex items-center">
                <Globe className="h-4 w-4 mr-2" />
                audsscents.shop
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-teal-700 mt-8 pt-8 text-center text-teal-200">
          <p>© 2025 AUD'S SCENTS. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
