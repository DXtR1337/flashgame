import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useGameStore } from '../store/useGameStore'

const SENDER_CONFIG = {
    'Michał': { emoji: '🧑‍💼', bg: 'bg-red-900/20', border: 'border-red-700/50', text: 'text-red-200', nameColor: 'text-red-400/70' },
    'Bartek': { emoji: '🎸', bg: 'bg-blue-900/20', border: 'border-blue-700/50', text: 'text-blue-200', nameColor: 'text-blue-400/70' },
    'System': { emoji: '⚙️', bg: 'bg-amber-900/20', border: 'border-amber-700/50', text: 'text-amber-200', nameColor: 'text-amber-400/70' },
    'Szymon': { emoji: '🧹', bg: 'bg-slate-800/80', border: 'border-slate-600/50', text: 'text-slate-100', nameColor: 'text-slate-400/70' },
}

const DialogBox = () => {
    const { dialogs } = useGameStore()
    const [, tick] = useState(0)

    // Re-render every second to dismiss old dialogs
    useEffect(() => {
        const timer = setInterval(() => tick(t => t + 1), 1000)
        return () => clearInterval(timer)
    }, [])

    if (!dialogs || dialogs.length === 0) return null

    // Show only last 3 dialogs that are less than 6s old
    const now = Date.now()
    const visibleDialogs = dialogs
        .filter(d => now - d.id < 6000)
        .slice(-3)

    if (visibleDialogs.length === 0) return null

    return (
        <div className="fixed bottom-32 left-8 w-full max-w-sm px-4 pointer-events-none z-50">
            <div className="space-y-2">
                <AnimatePresence mode="popLayout">
                    {visibleDialogs.map((dialog) => {
                        const config = SENDER_CONFIG[dialog.sender] || SENDER_CONFIG['System']
                        const age = now - dialog.id
                        const fadeOut = age > 4500

                        return (
                            <motion.div
                                key={dialog.id}
                                initial={{ y: 20, opacity: 0, scale: 0.9, x: -10 }}
                                animate={{
                                    y: 0,
                                    opacity: fadeOut ? 0.4 : 1,
                                    scale: 1,
                                    x: 0
                                }}
                                exit={{ opacity: 0, x: -20, scale: 0.9, transition: { duration: 0.2 } }}
                                className={`p-3 rounded-2xl shadow-2xl border backdrop-blur-md pointer-events-auto flex gap-3 items-start
                                    ${config.bg} ${config.border} ${config.text}
                                `}
                            >
                                {/* Sender Avatar */}
                                <div className="shrink-0 w-8 h-8 rounded-full bg-black/20 flex items-center justify-center text-lg border border-white/10">
                                    {config.emoji}
                                </div>

                                <div className="flex-1 min-w-0">
                                    <span className={`font-black uppercase tracking-widest text-[9px] ${config.nameColor}`}>
                                        {dialog.sender}
                                    </span>
                                    <p className="text-sm font-medium leading-snug mt-0.5">
                                        {dialog.text || dialog.message}
                                    </p>
                                </div>
                            </motion.div>
                        )
                    })}
                </AnimatePresence>
            </div>
        </div>
    )
}

export default DialogBox
