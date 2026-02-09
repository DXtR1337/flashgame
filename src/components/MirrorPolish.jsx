import React, { useState, useRef, useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const GRID_COLS = 10
const GRID_ROWS = 8
const TOTAL_CELLS = GRID_COLS * GRID_ROWS
const WIN_THRESHOLD = 0.85

// Szymon's reflection emoji face — revealed as you clean
const REFLECTION_EMOJIS = ['😳', '🫣', '😬', '🤨', '😅']

const MirrorPolish = ({ onComplete }) => {
    const [cleaned, setCleaned] = useState(() => new Set())
    const [isWiping, setIsWiping] = useState(false)
    const [isDone, setIsDone] = useState(false)
    const [message, setMessage] = useState(null)
    const [reflectionEmoji] = useState(() => REFLECTION_EMOJIS[Math.floor(Math.random() * REFLECTION_EMOJIS.length)])
    const containerRef = useRef(null)

    const progress = cleaned.size / TOTAL_CELLS

    const handleCellReveal = useCallback((index) => {
        if (isDone || !isWiping) return
        setCleaned(prev => {
            if (prev.has(index)) return prev
            const next = new Set(prev)
            next.add(index)
            // Also clean adjacent cells for a thicker "brush" feel
            const row = Math.floor(index / GRID_COLS)
            const col = index % GRID_COLS
            if (col > 0) next.add(row * GRID_COLS + col - 1)
            if (col < GRID_COLS - 1) next.add(row * GRID_COLS + col + 1)
            if (row > 0) next.add((row - 1) * GRID_COLS + col)
            if (row < GRID_ROWS - 1) next.add((row + 1) * GRID_COLS + col)
            return next
        })
    }, [isDone, isWiping])

    // Check win condition
    useEffect(() => {
        if (progress >= WIN_THRESHOLD && !isDone) {
            setIsDone(true)
            setMessage('Czy to... Twoja twarz? Dawno się nie widzieliście.')
            setTimeout(onComplete, 1500)
        } else if (progress > 0.4 && progress < 0.5 && !message) {
            setMessage('O! Coś się pojawia w lustrze...')
            setTimeout(() => setMessage(null), 2000)
        }
    }, [progress, isDone, onComplete, message])

    // Touch support
    const handleTouchMove = useCallback((e) => {
        if (!containerRef.current) return
        const touch = e.touches[0]
        const element = document.elementFromPoint(touch.clientX, touch.clientY)
        if (element?.dataset?.cellIndex) {
            handleCellReveal(parseInt(element.dataset.cellIndex))
        }
    }, [handleCellReveal])

    const cleanedPercent = Math.round(progress * 100)

    return (
        <div className="flex flex-col items-center gap-4 p-6 bg-slate-900/95 backdrop-blur-2xl rounded-[3rem] border-4 border-slate-700 shadow-2xl max-w-md w-full select-none">
            <div className="text-center">
                <h2 className="text-xl font-black text-white uppercase tracking-tighter mb-1">
                    🪞 Lustro Prawdy
                </h2>
                <p className="text-slate-400 text-xs">
                    Trzymaj i przeciągnij po lustrze, aby oczyścić brud!
                </p>
            </div>

            {/* Mirror surface */}
            <div
                ref={containerRef}
                onMouseDown={() => setIsWiping(true)}
                onMouseUp={() => setIsWiping(false)}
                onMouseLeave={() => setIsWiping(false)}
                onTouchStart={() => setIsWiping(true)}
                onTouchEnd={() => setIsWiping(false)}
                onTouchMove={handleTouchMove}
                className="relative bg-gradient-to-br from-sky-100/20 via-blue-200/10 to-cyan-100/20 rounded-2xl border-8 border-slate-600 overflow-hidden cursor-crosshair shadow-inner"
                style={{ width: GRID_COLS * 28 + 16, height: GRID_ROWS * 28 + 16, padding: 4 }}
            >
                {/* Reflection layer (visible when clean) */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <motion.div
                        animate={{ opacity: progress > 0.3 ? Math.min(1, (progress - 0.3) * 2) : 0 }}
                        className="flex flex-col items-center"
                    >
                        <span className="text-6xl mb-2">{reflectionEmoji}</span>
                        <span className="text-white/30 text-xs font-bold">Szymon?!</span>
                    </motion.div>
                </div>

                {/* Dirt grid */}
                <div
                    className="relative grid gap-0"
                    style={{ gridTemplateColumns: `repeat(${GRID_COLS}, 28px)` }}
                >
                    {Array.from({ length: TOTAL_CELLS }, (_, i) => {
                        const isClean = cleaned.has(i)
                        return (
                            <div
                                key={i}
                                data-cell-index={i}
                                onMouseEnter={() => handleCellReveal(i)}
                                className={`transition-all duration-200 ${
                                    isClean
                                        ? 'bg-transparent'
                                        : 'bg-slate-700/80 hover:bg-slate-600/70'
                                }`}
                                style={{ width: 28, height: 28 }}
                            >
                                {!isClean && (
                                    <div className="w-full h-full flex items-center justify-center">
                                        {Math.random() > 0.85 && (
                                            <span className="text-[8px] text-slate-500/40 font-bold">
                                                {['BRUD', 'SMIND', 'KURZ', 'XDDD'][Math.floor(Math.random() * 4)]}
                                            </span>
                                        )}
                                    </div>
                                )}
                            </div>
                        )
                    })}
                </div>

                {/* Sparkle effects on cursor during wiping */}
                {isWiping && (
                    <div className="absolute inset-0 pointer-events-none">
                        {[...Array(3)].map((_, i) => (
                            <motion.div
                                key={`sparkle-${i}-${Date.now()}`}
                                initial={{ opacity: 1, scale: 0 }}
                                animate={{ opacity: 0, scale: 2 }}
                                transition={{ duration: 0.6, delay: i * 0.1 }}
                                className="absolute w-2 h-2 bg-white rounded-full"
                                style={{
                                    left: `${30 + Math.random() * 40}%`,
                                    top: `${30 + Math.random() * 40}%`,
                                }}
                            />
                        ))}
                    </div>
                )}
            </div>

            {/* Message */}
            <AnimatePresence>
                {message && (
                    <motion.p
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="text-blue-300 text-xs font-bold text-center italic"
                    >
                        {message}
                    </motion.p>
                )}
            </AnimatePresence>

            {/* Progress */}
            <div className="w-full max-w-[280px]">
                <div className="flex justify-between text-[10px] text-slate-500 font-bold uppercase mb-1">
                    <span>Czystość lustra</span>
                    <span>{cleanedPercent}%</span>
                </div>
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                    <motion.div
                        animate={{ width: `${cleanedPercent}%` }}
                        className={`h-full rounded-full ${
                            cleanedPercent >= 85 ? 'bg-emerald-500' :
                            cleanedPercent >= 50 ? 'bg-blue-400' :
                            'bg-amber-500'
                        }`}
                    />
                </div>
            </div>

            <div className="text-slate-600 text-[10px] font-bold uppercase tracking-widest">
                {isDone ? '✨ LŚNI!' : isWiping ? '🧽 Szorujesz...' : 'Trzymaj i przeciągnij!'}
            </div>
        </div>
    )
}

export default MirrorPolish
