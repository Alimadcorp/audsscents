"use client"

import { useState, useEffect } from "react"

export function LuxuryLoader() {
    const [progress, setProgress] = useState(0)
    const [isDone, setIsDone] = useState(false)

    useEffect(() => {
        const timer = setInterval(() => {
            setProgress((prev) => {
                if (prev >= 100) {
                    clearInterval(timer)
                    return 100
                }
                let increment = prev < 30 ? 4 : prev < 70 ? 1.5 : 0.4;
                increment *= 2;
                return Math.min(prev + Math.random() * increment, 100)
            })
        }, 40)

        return () => clearInterval(timer)
    }, [])

    useEffect(() => {
        if (progress === 100) {
            setTimeout(() => setIsDone(true), 800)
        }
    }, [progress])

    if (isDone) return null

    return (
        <div className={`fixed inset-0 z-[100] font-sans flex flex-col items-center justify-center bg-[#050505] transition-opacity duration-1000 ${progress === 100 ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
            {/* Background Glows */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-teal-500/10 blur-[120px] rounded-full animate-pulse opacity-50" />

            <div className="relative flex flex-col items-center">
                {/* Brand Name */}
                <div className="mb-16 overflow-hidden py-4">
                    <h1 className="text-5xl md:text-8xl font-black tracking-tighter text-center bg-gradient-to-r from-white via-teal-200 to-white bg-clip-text text-transparent animate-shimmer bg-[size:200%_auto]">
                        AUD'S SCENTS
                    </h1>
                    <div className="mt-4 flex justify-center gap-12">
                        <span className="h-[1px] w-12 bg-white/20 self-center"></span>
                        <span className="text-[10px] font-mono md:text-xs tracking-[1em] text-center text-teal-400/60 font-light uppercase">
                            Curating Elegance
                        </span>
                        <span className="h-[1px] w-12 bg-white/20 self-center"></span>
                    </div>
                </div>

                {/* Circular Progress (AAA feel) */}
                <div className="relative w-32 h-32 mb-12 group">
                    <svg className="w-full h-full transform -rotate-90">
                        <circle
                            cx="64"
                            cy="64"
                            r="60"
                            stroke="currentColor"
                            strokeWidth="1"
                            fill="transparent"
                            className="text-white/5"
                        />
                        <circle
                            cx="64"
                            cy="64"
                            r="60"
                            stroke="currentColor"
                            strokeWidth="2"
                            fill="transparent"
                            strokeDasharray={377}
                            strokeDashoffset={377 - (377 * progress) / 100}
                            className="text-teal-500 transition-all duration-300 ease-out"
                            strokeLinecap="round"
                        />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center flex-col">
                        <span className="text-3xl font-mono font-bold text-transparent bg-clip-text bg-gradient-to-b from-white via-white to-white/30">{Math.round(progress)}%</span>
                    </div>

                    <div className="absolute inset-0 rounded-full border border-teal-500/20 blur-[8px] animate-pulse"></div>
                </div>
                <div className="flex flex-col items-center gap-4">
                    <span className="text-md text-white/40 font-mono font-bold">
                        Loading...
                    </span>
                </div>
            </div>

            {/* Footer Details */}
            <div className="absolute bottom-16 left-16 right-16 flex justify-between items-center text-[9px] text-white/20 font-mono font-bold uppercase">
                <span>Authentic</span>
                <div className="h-[1px] flex-1 mx-12 bg-white/5"></div>
                <span>Premium</span>
            </div>

            <style jsx global>{`
        @keyframes shimmer {
          0% { background-position: 200% center; }
          100% { background-position: -200% center; }
        }
        .animate-shimmer {
          animation: shimmer 5s linear infinite;
        }
      `}</style>
        </div>
    )
}
