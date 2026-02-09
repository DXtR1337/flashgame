import React, { useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles } from 'lucide-react'

const TARGET_STROKES = 20
const IDLE_TIMEOUT_MS = 2000
const FAST_THRESHOLD = 15

const ScrubMiniGame = ({ onComplete }) => {
    const [strokes, setStrokes] = useState(0)
    const [isHolding, setIsHolding] = useState(false)
    const [showIdleMsg, setShowIdleMsg] = useState(false)
    const [completed, setCompleted] = useState(false)
    const [sparkles, setSparkles] = useState([])

    const containerRef = useRef(null)
    const lastXRef = useRef(null)
    const lastDirRef = useRef(null) // 'left' or 'right'
    const idleTimerRef = useRef(null)
    const lastMoveTimeRef = useRef(Date.now())
    const strokesRef = useRef(0)
    const sparkleIdRef = useRef(0)

    // Keep strokesRef in sync
    useEffect(() => {
        strokesRef.current = strokes
    }, [strokes])

    const progress = Math.min(strokes / TARGET_STROKES, 1)

    // Completion handler
    useEffect(() => {
        if (strokes >= TARGET_STROKES && !completed) {
            setCompleted(true)
            setTimeout(() => {
                onComplete()
            }, 500)
        }
    }, [strokes, completed, onComplete])

    const resetIdleTimer = useCallback(() => {
        setShowIdleMsg(false)
        lastMoveTimeRef.current = Date.now()
        if (idleTimerRef.current) {
            clearTimeout(idleTimerRef.current)
        }
        idleTimerRef.current = setTimeout(() => {
            if (strokesRef.current < TARGET_STROKES) {
                setShowIdleMsg(true)
            }
        }, IDLE_TIMEOUT_MS)
    }, [])

    const addSparkle = useCallback((x, y) => {
        const id = sparkleIdRef.current++
        const newSparkle = {
            id,
            x,
            y,
            offsetX: (Math.random() - 0.5) * 30,
            offsetY: (Math.random() - 0.5) * 30,
        }
        setSparkles(prev => [...prev.slice(-12), newSparkle])
        setTimeout(() => {
            setSparkles(prev => prev.filter(s => s.id !== id))
        }, 600)
    }, [])

    const handleMove = useCallback((clientX, clientY) => {
        if (!isHolding || completed) return
        if (!containerRef.current) return

        const rect = containerRef.current.getBoundingClientRect()
        const relX = clientX - rect.left
        const relY = clientY - rect.top

        resetIdleTimer()

        if (lastXRef.current !== null) {
            const deltaX = relX - lastXRef.current
            const absDelta = Math.abs(deltaX)

            if (absDelta > 2) {
                const currentDir = deltaX > 0 ? 'right' : 'left'

                if (lastDirRef.current !== null && currentDir !== lastDirRef.current) {
                    // Direction changed — count a stroke
                    const bonus = absDelta > FAST_THRESHOLD ? 2 : 1
                    setStrokes(prev => Math.min(prev + bonus, TARGET_STROKES))

                    // Sparkles on fast movements
                    if (absDelta > FAST_THRESHOLD) {
                        addSparkle(relX, relY)
                        addSparkle(relX + 10, relY - 10)
                    } else {
                        addSparkle(relX, relY)
                    }
                }

                lastDirRef.current = currentDir
            }
        }

        lastXRef.current = relX
    }, [isHolding, completed, resetIdleTimer, addSparkle])

    const handlePointerDown = useCallback(() => {
        if (completed) return
        setIsHolding(true)
        lastXRef.current = null
        lastDirRef.current = null
        resetIdleTimer()
    }, [completed, resetIdleTimer])

    const handlePointerUp = useCallback(() => {
        setIsHolding(false)
        lastXRef.current = null
        lastDirRef.current = null
        setShowIdleMsg(false)
        if (idleTimerRef.current) {
            clearTimeout(idleTimerRef.current)
        }
    }, [])

    const handleMouseMove = useCallback((e) => {
        handleMove(e.clientX, e.clientY)
    }, [handleMove])

    const handleTouchMove = useCallback((e) => {
        if (e.touches.length > 0) {
            handleMove(e.touches[0].clientX, e.touches[0].clientY)
        }
    }, [handleMove])

    const handleTouchStart = useCallback((e) => {
        handlePointerDown()
        if (e.touches.length > 0) {
            const rect = containerRef.current?.getBoundingClientRect()
            if (rect) {
                lastXRef.current = e.touches[0].clientX - rect.left
            }
        }
    }, [handlePointerDown])

    // Cleanup timers
    useEffect(() => {
        return () => {
            if (idleTimerRef.current) {
                clearTimeout(idleTimerRef.current)
            }
        }
    }, [])

    // Global pointer up to handle release outside container
    useEffect(() => {
        const handleGlobalUp = () => {
            if (isHolding) {
                handlePointerUp()
            }
        }
        window.addEventListener('mouseup', handleGlobalUp)
        window.addEventListener('touchend', handleGlobalUp)
        return () => {
            window.removeEventListener('mouseup', handleGlobalUp)
            window.removeEventListener('touchend', handleGlobalUp)
        }
    }, [isHolding, handlePointerUp])

    return (
        <div className="flex flex-col items-center gap-8 p-8 bg-slate-900/95 backdrop-blur-2xl rounded-[3rem] border-4 border-slate-700 shadow-2xl max-w-2xl w-full select-none">
            {/* Title */}
            <div className="text-center">
                <h2 className="text-2xl font-black text-white uppercase tracking-tighter mb-2 italic">
                    🧽 Szoruj!
                </h2>
                <p className="text-slate-400 text-sm">
                    Trzymaj i ruszaj myszką w lewo-prawo!
                </p>
            </div>

            {/* Scrubbing Area */}
            <div
                ref={containerRef}
                onMouseDown={handlePointerDown}
                onMouseUp={handlePointerUp}
                onMouseMove={handleMouseMove}
                onTouchStart={handleTouchStart}
                onTouchEnd={handlePointerUp}
                onTouchMove={handleTouchMove}
                className="w-full relative overflow-hidden rounded-[2.5rem] border-8 border-amber-900/30 shadow-inner cursor-grab active:cursor-grabbing"
                style={{ height: 300, touchAction: 'none' }}
            >
                {/* Clean surface underneath */}
                <div className="absolute inset-0 bg-gradient-to-br from-sky-100 to-sky-200" />

                {/* Tile pattern on clean surface */}
                <div
                    className="absolute inset-0 opacity-20"
                    style={{
                        backgroundImage: 'repeating-conic-gradient(#cbd5e1 0% 25%, transparent 0% 50%)',
                        backgroundSize: '40px 40px',
                    }}
                />

                {/* Dirt layer — fades as progress increases */}
                <motion.div
                    className="absolute inset-0 bg-gradient-to-br from-amber-800 via-yellow-900 to-amber-950"
                    animate={{ opacity: 1 - progress }}
                    transition={{ duration: 0.3 }}
                />

                {/* Dirt texture noise */}
                <motion.div
                    className="absolute inset-0"
                    animate={{ opacity: (1 - progress) * 0.4 }}
                    transition={{ duration: 0.3 }}
                    style={{
                        backgroundImage: 'radial-gradient(circle, rgba(0,0,0,0.3) 1px, transparent 1px)',
                        backgroundSize: '8px 8px',
                    }}
                />

                {/* Sparkle particles */}
                <AnimatePresence>
                    {sparkles.map(s => (
                        <motion.div
                            key={s.id}
                            initial={{ opacity: 1, scale: 1, x: s.x, y: s.y }}
                            animate={{
                                opacity: 0,
                                scale: 0.2,
                                x: s.x + s.offsetX,
                                y: s.y + s.offsetY,
                            }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.6, ease: 'easeOut' }}
                            className="absolute pointer-events-none z-20"
                            style={{ left: 0, top: 0 }}
                        >
                            <Sparkles size={16} className="text-yellow-300 drop-shadow-[0_0_6px_rgba(253,224,71,0.8)]" />
                        </motion.div>
                    ))}
                </AnimatePresence>

                {/* Holding indicator */}
                {isHolding && !completed && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="absolute top-3 right-4 z-30"
                    >
                        <span className="text-xs font-bold text-white bg-black/50 px-3 py-1 rounded-full">
                            Szorowanie...
                        </span>
                    </motion.div>
                )}

                {/* Idle message */}
                <AnimatePresence>
                    {showIdleMsg && isHolding && !completed && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="absolute inset-0 flex items-center justify-center z-30"
                        >
                            <span className="text-sm font-bold text-white bg-red-600/80 px-4 py-2 rounded-2xl shadow-lg">
                                Głaskanie nie liczy się jako szorowanie.
                            </span>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Completion flash */}
                <AnimatePresence>
                    {completed && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: [0, 1, 0.8] }}
                            transition={{ duration: 0.4 }}
                            className="absolute inset-0 flex items-center justify-center z-40 bg-emerald-400/30"
                        >
                            <motion.span
                                initial={{ scale: 0.5, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                                className="text-4xl font-black text-emerald-400 drop-shadow-[0_0_20px_rgba(52,211,153,0.8)] uppercase tracking-widest"
                            >
                                CZYSTO!
                            </motion.span>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Progress Bar */}
            <div className="flex items-center gap-4">
                <div className="h-2 w-48 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
                    <motion.div
                        animate={{ width: `${progress * 100}%` }}
                        transition={{ duration: 0.2 }}
                        className={`h-full shadow-[0_0_10px] ${
                            completed
                                ? 'bg-emerald-400 shadow-emerald-400'
                                : 'bg-amber-500 shadow-amber-500'
                        }`}
                    />
                </div>
                <span className="text-amber-500 font-black text-xs uppercase tracking-widest">
                    Postęp: {strokes}/{TARGET_STROKES}
                </span>
            </div>
        </div>
    )
}

export default ScrubMiniGame
