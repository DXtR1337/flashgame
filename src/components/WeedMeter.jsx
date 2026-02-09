import React, { useEffect } from 'react'
import { motion } from 'framer-motion'
import { useGameStore } from '../store/useGameStore'

const WeedMeter = ({ className }) => {
    const { weedMeter, decreaseWeed, gameState } = useGameStore()

    // Decay timer — meter drops every 12s during gameplay
    useEffect(() => {
        if (gameState !== 'PLAYING') return
        const interval = setInterval(() => {
            decreaseWeed(5)
        }, 12000)
        return () => clearInterval(interval)
    }, [gameState, decreaseWeed])

    const level = weedMeter > 60 ? 'ok' : weedMeter > 30 ? 'low' : weedMeter > 0 ? 'crisis' : 'empty'

    const barColor = {
        ok: 'bg-emerald-500',
        low: 'bg-amber-400',
        crisis: 'bg-red-500',
        empty: 'bg-red-700'
    }[level]

    const statusText = {
        ok: 'Szymon jest spokojny',
        low: 'Szymon się denerwuje...',
        crisis: 'KRYZYS! Idź do okna!',
        empty: 'SZYMON ODMAWIA WSPÓŁPRACY'
    }[level]

    const statusEmoji = {
        ok: '🌿',
        low: '😤',
        crisis: '🫠',
        empty: '☠️'
    }[level]

    return (
        <motion.div
            animate={level === 'crisis' || level === 'empty' ? { x: [0, -2, 2, -1, 1, 0] } : {}}
            transition={level === 'crisis' || level === 'empty' ? { duration: 0.4, repeat: Infinity, repeatDelay: 2 } : {}}
            className={className || "fixed top-52 right-6 z-50 pointer-events-none"}
        >
            <div className={`bg-slate-900/90 backdrop-blur-xl border-2 rounded-2xl px-3 py-2.5 shadow-xl w-44 ${
                level === 'empty' ? 'border-red-500/60' :
                level === 'crisis' ? 'border-red-500/40' :
                level === 'low' ? 'border-amber-500/30' :
                'border-slate-700/50'
            }`}>
                <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-lg">{statusEmoji}</span>
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider leading-none">
                        Niedobór
                    </span>
                </div>

                {/* Bar */}
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden mb-1">
                    <motion.div
                        animate={{ width: `${weedMeter}%` }}
                        transition={{ duration: 0.5 }}
                        className={`h-full rounded-full ${barColor} ${
                            level === 'low' ? 'animate-pulse' : ''
                        }`}
                    />
                </div>

                {/* Status text */}
                <p className={`text-[8px] font-bold leading-none ${
                    level === 'empty' ? 'text-red-400' :
                    level === 'crisis' ? 'text-red-300' :
                    level === 'low' ? 'text-amber-400/80' :
                    'text-slate-500'
                }`}>
                    {statusText}
                </p>
            </div>
        </motion.div>
    )
}

export default WeedMeter
