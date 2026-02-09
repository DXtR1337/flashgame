import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const PlagaCutscene = ({ onComplete }) => {
    const [phase, setPhase] = useState(0)
    const [showSkip, setShowSkip] = useState(false)

    const scenes = [
        { text: "3 TYGODNIE WCZEŚNIEJ...", style: "text-red-500 text-4xl" },
        { text: "Szymon kupił banany.", style: "text-white text-2xl" },
        { text: "\"Będę jadł zdrowo\" — powiedział.", style: "text-slate-400 text-xl italic" },
        { text: "Banany trafiły do lodówki.", style: "text-white text-2xl" },
        { text: "Szymon o nich zapomniał.", style: "text-slate-400 text-xl" },
        { text: "Tydzień minął.", style: "text-amber-500 text-xl" },
        { text: "Dwa tygodnie minęły.", style: "text-orange-500 text-xl" },
        { text: "Trzy tygodnie...", style: "text-red-500 text-xl" },
        { text: "🪰", style: "text-6xl" },
        { text: "🪰🪰🪰", style: "text-6xl" },
        { text: "🪰🪰🪰🪰🪰🪰🪰🪰🪰", style: "text-6xl" },
        { text: "P L A G A", style: "text-red-600 text-6xl font-black tracking-[0.5em]" },
        { text: "DZISIAJ", style: "text-white text-3xl font-bold" }
    ]

    useEffect(() => {
        const timer = setTimeout(() => setShowSkip(true), 2000)
        return () => clearTimeout(timer)
    }, [])

    useEffect(() => {
        if (phase < scenes.length - 1) {
            const duration = phase < 3 ? 2000 : phase < 8 ? 1500 : 1000
            const timer = setTimeout(() => setPhase(phase + 1), duration)
            return () => clearTimeout(timer)
        } else {
            const timer = setTimeout(onComplete, 2000)
            return () => clearTimeout(timer)
        }
    }, [phase, onComplete])

    return (
        <div className="fixed inset-0 z-[1000] bg-black flex items-center justify-center">
            {/* Fly particles in background */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                {phase >= 8 && [...Array(Math.min((phase - 7) * 10, 50))].map((_, i) => (
                    <motion.div
                        key={i}
                        className="absolute text-xl"
                        initial={{
                            x: `${Math.random() * 100}%`,
                            y: `${Math.random() * 100}%`,
                            opacity: 0
                        }}
                        animate={{
                            x: [`${Math.random() * 100}%`, `${Math.random() * 100}%`],
                            y: [`${Math.random() * 100}%`, `${Math.random() * 100}%`],
                            opacity: 1
                        }}
                        transition={{
                            duration: 2 + Math.random() * 3,
                            repeat: Infinity,
                            repeatType: 'reverse'
                        }}
                    >
                        🪰
                    </motion.div>
                ))}
            </div>

            {/* Main Text */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={phase}
                    initial={{ opacity: 0, scale: 0.8, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 1.1, y: -20 }}
                    transition={{ duration: 0.5 }}
                    className={`text-center ${scenes[phase]?.style || 'text-white text-2xl'}`}
                >
                    {scenes[phase]?.text}
                </motion.div>
            </AnimatePresence>

            {/* Skip Button */}
            {showSkip && (
                <motion.button
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    onClick={() => {
                        onComplete()
                    }}
                    className="absolute bottom-8 right-8 px-4 py-2 text-slate-600 hover:text-white text-sm uppercase tracking-widest transition-colors"
                >
                    Pomiń →
                </motion.button>
            )}

            {/* Progress dots */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-1">
                {scenes.map((_, i) => (
                    <div
                        key={i}
                        className={`w-2 h-2 rounded-full transition-all ${i === phase ? 'bg-red-500 scale-125' :
                                i < phase ? 'bg-slate-600' : 'bg-slate-800'
                            }`}
                    />
                ))}
            </div>
        </div>
    )
}

export default PlagaCutscene
