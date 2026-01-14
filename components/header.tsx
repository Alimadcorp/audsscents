"use client"

import Link from "next/link"
import { ShoppingCart, Menu, Package, Search, Heart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useState, useEffect } from "react"
import { useCart } from "@/contexts/cart-context"
import Marquee from "react-fast-marquee"

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { state: cartState } = useCart()

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  return (
    <>
      <div className="bg-black text-[10px] py-2 uppercase tracking-[0.4em] font-black text-center text-white/50 border-b border-white/5 relative z-[60]">
        <Marquee gradient={false} speed={40}>
          <span className="mx-12">Pure Authenticity Guaranteed</span>
          <span className="mx-12">Free Shipping</span>
          <span className="mx-12">15% Flat Sale</span>
        </Marquee>
      </div>

      <header className={`fixed top-8 left-0 right-0 z-50 transition-all duration-700 px-4 md:px-8 ${scrolled ? 'top-0 px-0' : ''}`}>
        <div className={`container mx-auto transition-all duration-700 ${scrolled ? 'max-w-full bg-black/50 backdrop-blur-xl border-b border-white/5' : 'bg-black/40 backdrop-blur-md border border-white/10'}`}>
          <div className="flex items-center justify-between h-16 md:h-20 px-6">
            <Link href="/" className="group">
              <h1 className="text-xl md:text-2xl font-black tracking-tighter text-white transition-colors">
                AUD'S <span className="text-teal-500">SCENTS</span>
              </h1>
            </Link>

            <nav className="hidden lg:flex items-center gap-10">
              {["Shop", "Men", "Women", "Unisex"].map((item) => (
                <Link
                  key={item}
                  href={item === "Shop" ? "/shop" : `/shop/${item.toLowerCase()}`}
                  className="text-[11px] uppercase tracking-[0.3em] font-black text-white/60 hover:text-teal-400 transition-colors relative group"
                >
                  {item}
                  <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-teal-500 transition-all duration-500 group-hover:w-full"></span>
                </Link>
              ))}
            </nav>

            <div className="flex items-center gap-2 md:gap-6">
              <Button variant="ghost" size="icon" className="text-white hover:text-teal-400 hover:bg-transparent hidden md:flex">
                <Search className="h-5 w-5" />
              </Button>

              <Link href="/my-orders">
                <Button variant="ghost" size="icon" className="text-white hover:text-teal-400 hover:bg-transparent relative">
                  <Package className="h-5 w-5" />
                </Button>
              </Link>

              <Link href="/cart">
                <Button variant="ghost" size="icon" className="text-white hover:text-teal-400 hover:bg-transparent relative group">
                  <ShoppingCart className="h-5 w-5" />
                  {cartState.itemCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-teal-600 text-white text-[9px] font-black rounded-full h-4 w-4 flex items-center justify-center animate-pulse">
                      {cartState.itemCount}
                    </span>
                  )}
                </Button>
              </Link>

              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden text-white"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
              >
                <Menu className="h-5 w-5" />
              </Button>
            </div>
          </div>

          {/* Mobile Navigation */}
          {isMenuOpen && (
            <div className="lg:hidden bg-black border-t border-white/10 animate-in slide-in-from-top duration-500">
              <nav className="flex flex-col p-8 gap-6">
                {["Shop", "Men", "Women", "Unisex", "My Orders"].map((item) => (
                  <Link
                    key={item}
                    href={item === "Shop" ? "/shop" : item === "My Orders" ? "/my-orders" : `/shop/${item.toLowerCase()}`}
                    className="text-lg font-black uppercase tracking-[0.4em] text-white/80 hover:text-teal-400"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {item}
                  </Link>
                ))}
              </nav>
            </div>
          )}
        </div>
      </header>
    </>
  )
}
