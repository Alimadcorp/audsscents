"use client"

import { useState, useEffect, useMemo } from "react"
import { collection, getDocs, query, limit, where } from "firebase/firestore"
import { db } from "@/lib/firebase"
import { Button } from "@/components/ui/button"
import {
  Truck,
  Shield,
  Award,
  Sparkles,
  ArrowRight,
  Crown,
  Zap,
} from "lucide-react"
import Link from "next/link"
import { ProductCard } from "@/components/product-card"
import type { Item } from "@/types"
import { LuxuryLoader } from "@/components/luxury-loader"

export default function Home() {
  const [items, setItems] = useState<Item[]>([])
  const [loading, setLoading] = useState(true)
  const [contentVisible, setContentVisible] = useState(false)

  useEffect(() => {
    const fetchItems = async () => {
      try {
        const itemsRef = collection(db, "items")
        const q = query(itemsRef, where("stockAmount", ">", 0), limit(24))
        const itemsSnapshot = await getDocs(q)
        const allItems: Item[] = []

        itemsSnapshot.forEach((doc) => {
          const data = doc.data()
          allItems.push({
            id: doc.id,
            ...data,
            rating: typeof data.rating === "object" ? data.rating : { net: data.rating || 0, rates: 0 },
          } as Item)
        })
        setItems(allItems)
      } catch (error) {
        console.error("Error fetching items:", error)
      } finally {
        // Smooth transition from loader
        setTimeout(() => {
          setLoading(false)
          setTimeout(() => setContentVisible(true), 100)
        }, 1500) // Slightly longer for the "percentage" effect to be seen as premium
      }
    }

    fetchItems()
  }, [])

  // Memoized filters for performance
  const topRatedItems = useMemo(() =>
    [...items].sort((a, b) => {
      const aRating = typeof a.rating === "object" ? a.rating.net : a.rating || 0
      const bRating = typeof b.rating === "object" ? b.rating.net : b.rating || 0
      return bRating - aRating
    }).slice(0, 8)
    , [items])

  return (
    <>
      <LuxuryLoader />

      <div className={`min-h-screen bg-[#fafafa] transition-opacity duration-1000 ${contentVisible ? 'opacity-100' : 'opacity-0'}`}>
        <section className="relative min-h-[95vh] flex items-center justify-center overflow-hidden bg-[#050505]">
          <div className="container relative z-10 mx-auto px-4 pt-20">
            <div className="max-w-6xl mx-auto">
              <div className="flex flex-col items-center text-center">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 md:mt-8 rounded-full bg-white/5 border border-white/10 mb-8">
                  <Sparkles className="h-3.5 w-3.5 text-teal-400" />
                  <span className="text-[11px] uppercase tracking-[0.4em] text-white/80 font-medium">Fragrance that defines you</span>
                </div>

                <h1 className="text-7xl md:text-[10rem] font-black md:tracking-tight tracking-tighter mb-8 bg-gradient-to-b from-white via-white to-white/30 bg-clip-text text-transparent leading-[0.85] text-center filter drop-shadow-[0_10px_10px_rgba(0,0,0,0.5)]">
                  AUD'S <br className="hidden md:block" /> SCENTS
                </h1>

                <p className="text-xl md:text-3xl text-white/60 max-w-3xl font-extralight leading-relaxed mb-16 tracking-wide">
                  Rare ingredients. Masterful blending. <br className="hidden md:block" />
                  Discover <span className="bg-gradient-to-b from-white via-white to-white/30 text-transparent bg-clip-text font-bold italic">genuine luxury</span> fragrances curated for the elite.
                </p>

                <div className="flex flex-col sm:flex-row gap-8 w-full sm:w-auto">
                  <Link href="/shop">
                    <Button size="lg" className="bg-white text-black hover:bg-teal-500 hover:text-white transition-all duration-700 px-12 h-20 text-xl font-bold rounded-none group shadow-[0_0_30px_rgba(255,255,255,0.1)]">
                      EXPLORE COLLECTION
                      <ArrowRight className="ml-3 h-6 w-6 group-hover:translate-x-2 transition-transform" />
                    </Button>
                  </Link>
                </div>

                {/* Stat Bar */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-24 mt-32 border-t border-white/10 pt-16 w-full">
                  {[
                    { label: "Happy Customers", val: "350+" },
                    { label: "Expert Selection", val: "Selective" },
                    { label: "Delivery", val: "Free" },
                    { label: "Dispatch Time", val: "48h" }
                  ].map((stat, i) => (
                    <div key={i} className="flex flex-col items-center lg:items-start group cursor-default">
                      <span className="md:text-black text-3xl font-black tracking-tighter group-hover:text-teal-400 transition-colors">{stat.val}</span>
                      <span className="md:text-black/50 text-[11px] uppercase tracking-[0.3em] mt-2 group-hover:text-black/100 transition-colors">{stat.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Decorative Elements */}
          <div className="absolute top-1/2 right-12 -translate-y-1/2 hidden xl:block">
            <div className="text-[10px] text-white/10 uppercase tracking-[1em] [writing-mode:vertical-lr] font-bold">
              SINCE 2025 • LUXURY DEFINED
            </div>
          </div>

          <div className="absolute bottom-0 left-0 right-0 h-64 bg-gradient-to-t from-[#fafafa] to-[#fff0]"></div>
        </section>

        {/* TOP RATED SECTION */}
        <section className="py-16 bg-[#fafafa]">
          <div className="container mx-auto px-4">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-8">
              <div className="max-w-2xl">
                <div className="flex items-center gap-3 text-teal-600 mb-6">
                  <div className="h-[2px] w-12 bg-teal-600"></div>
                  <Crown className="h-5 w-5" />
                  <span className="text-xs font-black uppercase tracking-[0.5em]">The Hall of Fame</span>
                </div>
                <h2 className="text-5xl md:text-[5.5rem] font-black tracking-tighter text-black uppercase leading-[0.9] mb-6">
                  Most <span className="text-teal-600">Coveted</span> <br /> Masterpieces
                </h2>
                <p className="text-black/40 text-lg md:text-xl font-light tracking-wide">
                  The fragrances that defined the year. Voted by our community of scent enthusiasts.
                </p>
              </div>
              <Link href="/shop" className="group flex items-center gap-3 text-black/60 hover:text-teal-600 transition-all">
                <span className="text-sm font-black uppercase tracking-[0.3em]">Catalog</span>
                <div className="w-10 h-10 rounded-full border border-black/10 flex items-center justify-center group-hover:border-teal-600 transition-colors">
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12">
              {loading ? (
                [...Array(8)].map((_, i) => (
                  <div key={i} className="aspect-[3/4] bg-white border border-gray-100 animate-pulse-slow rounded-none p-8 flex flex-col justify-end">
                    <div className="h-4 w-1/2 bg-gray-100 mb-2"></div>
                    <div className="h-8 w-3/4 bg-gray-100"></div>
                  </div>
                ))
              ) : (
                topRatedItems.map((item) => (
                  <ProductCard key={item.id} item={item} />
                ))
              )}
            </div>
          </div>
        </section>

        {/* PREMIUM CATEGORIES - AAA GRID */}
        <section className="py-6 bg-white">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-1 grid-auto-rows-fr">
              {[
                { title: "MEN", subtitle: "Deep, Bold, & Dominant", color: "bg-slate-900", link: "/shop/men" },
                { title: "WOMEN", subtitle: "Floral, Sweet, & Enchanting", color: "bg-rose-950", link: "/shop/women" },
                { title: "UNISEX", subtitle: "Transcending Gender", color: "bg-[#0c1a1a]", link: "/shop/unisex" }
              ].map((cat, i) => (
                <Link href={cat.link} key={i} className="group relative overflow-hidden aspect-[16/9]">
                  <div className={`absolute inset-0 ${cat.color} group-hover:scale-105 transition-transform duration-[2000ms] ease-out`}></div>
                  <div className="absolute inset-x-0 bottom-0 p-12 z-10">
                    <span className="text-teal-400 text-[10px] font-black uppercase tracking-[0.8em] mb-4 block opacity-0 group-hover:opacity-100 group-hover:translate-y-0 translate-y-4 transition-all duration-700">Explore</span>
                    <h3 className="text-5xl font-black text-white tracking-tighter mb-4 group-hover:translate-x-2 transition-transform duration-700">{cat.title}</h3>
                    <p className="text-white/40 text-xs font-light uppercase tracking-[0.4em] mb-8">{cat.subtitle}</p>
                    <div className="h-[1px] w-full bg-white/10 relative overflow-hidden">
                      <div className="absolute inset-y-0 left-0 w-full bg-teal-500 -translate-x-full group-hover:translate-x-0 transition-transform duration-1000"></div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* TRUST SIGNALS - AAA FOOTER */}
        <section className="py-10 pl-8 pr-2 bg-[#050505] text-white overflow-hidden relative">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[1px] bg-gradient-to-r from-transparent via-teal-500/20 to-transparent"></div>
          <div className="container mx-auto px-4 relative z-10">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
              {[
                { icon: Truck, title: "Free Delivery", desc: "Free delivery on all orders." },
                { icon: Zap, title: "Immediate Support", desc: "Our support is available 24/7 for consultations." },
                { icon: Award, title: "Luxury Guarantee", desc: "The highest standards of quality control in every single product." }
              ].map((feature, i) => (
                <div key={i} className="group">
                  <div className="w-16 h-16 rounded-full border border-white/5 flex items-center justify-center mb-4 group-hover:border-teal-500 transition-all duration-500">
                    <feature.icon className="h-7 w-7 text-teal-400 group-hover:scale-110 transition-transform" />
                  </div>
                  <h4 className="text-2xl font-black mb-4 tracking-tight uppercase group-hover:text-teal-400 transition-colors">{feature.title}</h4>
                  <p className="text-white/30 text-base leading-relaxed font-light">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      <style jsx global>{`
        @keyframes pulse-slow {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.7; }
        }
        .animate-pulse-slow {
          animation: pulse-slow 3s ease-in-out infinite;
        }
      `}</style>
    </>
  )
}
