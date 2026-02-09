import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useGameStore } from '../store/useGameStore'

const SENDER_CONFIG = {
    'Michał': {
        portrait: '/assets/portraits/portrait_michal.png',
        bg: 'bg-[#2a1818]/95',
        border: 'border-red-500/40',
        text: 'text-red-200',
        nameColor: 'text-red-400',
        tailColor: '#2a1818'
    },
    'Bartek': {
        portrait: '/assets/portraits/portrait_bartek.png',
        bg: 'bg-[#181e2a]/95',
        border: 'border-blue-500/40',
        text: 'text-blue-200',
        nameColor: 'text-blue-400',
        tailColor: '#181e2a'
    },
    'System': {
        portrait: '/assets/portraits/portrait_system.png',
        bg: 'bg-[#2a2418]/95',
        border: 'border-amber-500/40',
        text: 'text-amber-200',
        nameColor: 'text-amber-400',
        tailColor: '#2a2418'
    },
    'Szymon': {
        emoji: '🧹',
        bg: 'bg-[#1e1e22]/95',
        border: 'border-slate-500/40',
        text: 'text-slate-100',
        nameColor: 'text-slate-400',
        tailColor: '#1e1e22'
    },
}

const DialogBox = () => {
    const { dialogs } = useGameStore()
    const [, tick] = useState(0)

    useEffect(() => {
        const timer = setInterval(() => tick(t => t + 1), 1000)
        return () => clearInterval(timer)
    }, [])

    if (!dialogs || dialogs.length === 0) return null

    const now = Date.now()
    // Filter out Szymon (rendered above character in RoomLayout) + age filter
    const visibleDialogs = dialogs
        .filter(d => d.sender !== 'Szymon' && now - d.id < 8000)
        .slice(-3)

    if (visibleDialogs.length === 0) return null

    return (
        <div className="fixed bottom-40 left-20 max-w-lg pointer-events-none z-50">
            <div className="space-y-3">
                <AnimatePresence mode="popLayout">
                    {visibleDialogs.map((dialog) => {
                        const config = SENDER_CONFIG[dialog.sender] || SENDER_CONFIG['System']
                        const age = now - dialog.id
                        const fadeOut = age > 6500
                        const isNew = age < 500

                        return (
                            <motion.div
                                key={dialog.id}
                                initial={{ x: -40, opacity: 0, scale: 0.9 }}
                                animate={{
                                    x: 0,
                                    opacity: fadeOut ? 0.4 : 1,
                                    scale: 1
                                }}
                                exit={{ x: -30, opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                                transition={{ type: 'spring', damping: 20, stiffness: 300 }}
                                className="flex items-end gap-3 pointer-events-auto"
                            >
                                {/* Big Portrait */}
                                <div className={`shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 ${config.border} shadow-lg bg-black/30`}>
                                    {config.portrait
                                        ? <img src={config.portrait} alt={dialog.sender} className="w-full h-full object-cover image-rendering-pixelated" style={{ imageRendering: 'pixelated' }} />
                                        : <span className="w-full h-full flex items-center justify-center text-2xl">{config.emoji}</span>
                                    }
                                </div>

                                {/* Speech Bubble */}
                                <motion.div
                                    animate={isNew ? { borderColor: ['rgba(255,255,255,0.6)', 'rgba(255,255,255,0)', 'rgba(255,255,255,0)'] } : {}}
                                    transition={isNew ? { duration: 0.8 } : {}}
                                    className={`relative ${config.bg} backdrop-blur-sm rounded-xl rounded-bl-none px-4 py-3 max-w-[320px] shadow-lg border ${config.border}`}
                                >
                                    {/* Tail pointing to avatar */}
                                    <div
                                        className="absolute -left-2 bottom-2 w-0 h-0"
                                        style={{
                                            borderTop: '6px solid transparent',
                                            borderRight: `8px solid ${config.tailColor}`,
                                            borderBottom: '6px solid transparent',
                                        }}
                                    />
                                    <span className={`text-[11px] font-black uppercase tracking-wider block mb-1 ${config.nameColor}`}>
                                        {dialog.sender}
                                    </span>
                                    <p className={`text-base leading-snug ${config.text}`}>
                                        {dialog.text || dialog.message}
                                    </p>
                                </motion.div>
                            </motion.div>
                        )
                    })}
                </AnimatePresence>
            </div>
        </div>
    )
}

export default DialogBox
