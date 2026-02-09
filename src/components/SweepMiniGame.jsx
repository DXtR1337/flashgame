import React, { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Wind } from 'lucide-react'

const DIRT_EMOJIS = ['🍂', '🧶', '🪨', '💩', '🧻', '🗞️', '🥜', '🍿', '🧷']

const SweepMiniGame = ({ onComplete }) => {
    const [dirtParticles, setDirtParticles] = useState(() =>
        [...Array(15)].map((_, i) => ({
            id: i,
            x: Math.random() * 75 + 12,
            y: Math.random() * 75 + 12,
            size: Math.random() * 8 + 14,
            emoji: DIRT_EMOJIS[Math.floor(Math.random() * DIRT_EMOJIS.length)],
            rotation: Math.random() * 360,
            cleaned: false
        }))
    )
    const containerRef = useRef(null)
    const [mousePos, setMousePos] = useState({ x: 50, y: 50 })
    const [sweepCount, setSweepCount] = useState(0)

    const handleMouseMove = (e) => {
        if (!containerRef.current) return
        const rect = containerRef.current.getBoundingClientRect()
        const x = ((e.clientX - rect.left) / rect.width) * 100
        const y = ((e.clientY - rect.top) / rect.height) * 100
        setMousePos({ x, y })

        setDirtParticles(prev => prev.map(p => {
            if (p.cleaned) return p
            const dist = Math.sqrt(Math.pow(p.x - x, 2) + Math.pow(p.y - y, 2))
            if (dist < 15) {
                setSweepCount(c => c + 1)
                return { ...p, cleaned: true }
            }
            return p
        }))
    }

    // Touch support
    const handleTouchMove = (e) => {
        if (!containerRef.current) return
        const touch = e.touches[0]
        const rect = containerRef.current.getBoundingClientRect()
        const x = ((touch.clientX - rect.left) / rect.width) * 100
        const y = ((touch.clientY - rect.top) / rect.height) * 100
        setMousePos({ x, y })

        setDirtParticles(prev => prev.map(p => {
            if (p.cleaned) return p
            const dist = Math.sqrt(Math.pow(p.x - x, 2) + Math.pow(p.y - y, 2))
            if (dist < 15) {
                setSweepCount(c => c + 1)
                return { ...p, cleaned: true }
            }
            return p
        }))
    }

    const remaining = dirtParticles.filter(p => !p.cleaned).length

    useEffect(() => {
        if (remaining === 0) {
            setTimeout(onComplete, 800)
        }
    }, [remaining, onComplete])

    const progress = ((dirtParticles.length - remaining) / dirtParticles.length) * 100

    return (
        <div className="flex flex-col items-center gap-6 p-8 bg-slate-900/95 backdrop-blur-2xl rounded-[3rem] border-4 border-slate-700 shadow-2xl max-w-md w-full select-none">
            <div className="text-center">
                <h2 className="text-xl font-black text-white uppercase tracking-tighter mb-1">
                    OPERACJA: MIOTŁA 🧹
                </h2>
                <p className="text-slate-400 text-xs">Przesuwaj myszką aby zmieść brud!</p>
            </div>

            <div
                ref={containerRef}
                onMouseMove={handleMouseMove}
                onTouchMove={handleTouchMove}
                className="w-full aspect-square max-w-[340px] bg-gradient-to-br from-amber-950/30 to-amber-900/10 rounded-2xl border-4 border-amber-900/30 relative overflow-hidden shadow-inner cursor-none"
            >
                {/* Dirt Particles — emoji based, no external assets */}
                <AnimatePresence>
                    {dirtParticles.map(p => !p.cleaned && (
                        <motion.div
                            key={p.id}
                            initial={{ scale: 1, rotate: p.rotation }}
                            exit={{ scale: 0, opacity: 0, rotate: p.rotation + 180 }}
                            transition={{ duration: 0.3 }}
                            className="absolute pointer-events-none select-none"
                            style={{
                                left: `${p.x}%`,
                                top: `${p.y}%`,
                                fontSize: p.size,
                                transform: 'translate(-50%, -50%)',
                                filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))'
                            }}
                        >
                            {p.emoji}
                        </motion.div>
                    ))}
                </AnimatePresence>

                {/* Broom cursor */}
                <motion.div
                    className="absolute pointer-events-none z-10"
                    animate={{ left: `${mousePos.x}%`, top: `${mousePos.y}%` }}
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    style={{ transform: 'translate(-50%, -50%)' }}
                >
                    <div className="relative">
                        <Wind size={40} strokeWidth={3} className="text-amber-400 drop-shadow-[0_0_12px_rgba(245,158,11,0.5)]" />
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 bg-amber-500/10 rounded-full blur-2xl" />
                    </div>
                </motion.div>

                {/* Clean sparkles when sweeping */}
                {remaining < dirtParticles.length && remaining > 0 && (
                    <motion.div
                        key={sweepCount}
                        initial={{ opacity: 0.4 }}
                        animate={{ opacity: 0 }}
                        transition={{ duration: 0.5 }}
                        className="absolute text-2xl pointer-events-none"
                        style={{ left: `${mousePos.x}%`, top: `${mousePos.y}%`, transform: 'translate(-50%, -50%)' }}
                    >
                        ✨
                    </motion.div>
                )}

                {/* Win state */}
                {remaining === 0 && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="absolute inset-0 flex items-center justify-center bg-emerald-950/80"
                    >
                        <div className="text-center">
                            <div className="text-5xl mb-2">✨</div>
                            <h3 className="text-xl font-black text-emerald-400 uppercase">CZYSTO!</h3>
                        </div>
                    </motion.div>
                )}
            </div>

            {/* Progress */}
            <div className="w-full max-w-[280px]">
                <div className="flex justify-between text-[10px] text-slate-500 font-bold uppercase mb-1">
                    <span>Postęp zamiatania</span>
                    <span>{Math.round(progress)}%</span>
                </div>
                <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                    <motion.div
                        animate={{ width: `${progress}%` }}
                        className={`h-full rounded-full ${progress >= 100 ? 'bg-emerald-500' : 'bg-amber-500'}`}
                    />
                </div>
            </div>
        </div>
    )
}

export default SweepMiniGame
