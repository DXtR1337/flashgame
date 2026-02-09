import React, { useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const GREEN_MIN = 30
const GREEN_MAX = 70
const FAIL_MIN = 5
const FAIL_MAX = 95
const DRIFT_INTERVAL_MS = 100
const PROGRESS_PER_FRAME = 100 / (8 * 60) // ~8 seconds at 60fps to fill
const RESET_MSG_DURATION = 1000

const BalanceMiniGame = ({ onComplete, difficulty = 1 }) => {
    const [ballPos, setBallPos] = useState(50)
    const [progress, setProgress] = useState(0)
    const [failed, setFailed] = useState(false)
    const [failMsg, setFailMsg] = useState(false)
    const [completed, setCompleted] = useState(false)

    const containerRef = useRef(null)
    const ballPosRef = useRef(50)
    const progressRef = useRef(0)
    const playerForceRef = useRef(0)
    const keysHeldRef = useRef({ left: false, right: false })
    const animFrameRef = useRef(null)
    const driftTimerRef = useRef(null)
    const failedRef = useRef(false)
    const completedRef = useRef(false)

    // Clamp difficulty to 1-3
    const clampedDifficulty = Math.max(1, Math.min(3, difficulty))

    // Sync refs
    useEffect(() => { ballPosRef.current = ballPos }, [ballPos])
    useEffect(() => { progressRef.current = progress }, [progress])
    useEffect(() => { failedRef.current = failed }, [failed])
    useEffect(() => { completedRef.current = completed }, [completed])

    // Handle completion
    useEffect(() => {
        if (progress >= 100 && !completed) {
            setCompleted(true)
            completedRef.current = true
            setTimeout(() => {
                onComplete()
            }, 500)
        }
    }, [progress, completed, onComplete])

    // Reset after failure
    const handleFail = useCallback(() => {
        setFailed(true)
        failedRef.current = true
        setFailMsg(true)
        setProgress(0)
        progressRef.current = 0

        setTimeout(() => {
            setBallPos(50)
            ballPosRef.current = 50
            setFailed(false)
            failedRef.current = false
            setFailMsg(false)
            playerForceRef.current = 0
        }, RESET_MSG_DURATION)
    }, [])

    // Random drift applied every 100ms
    useEffect(() => {
        if (completed) return

        driftTimerRef.current = setInterval(() => {
            if (failedRef.current || completedRef.current) return

            const driftRange = 2 * clampedDifficulty
            const drift = (Math.random() - 0.5) * 2 * driftRange

            const newPos = Math.max(0, Math.min(100, ballPosRef.current + drift))
            ballPosRef.current = newPos
            setBallPos(newPos)
        }, DRIFT_INTERVAL_MS)

        return () => {
            if (driftTimerRef.current) clearInterval(driftTimerRef.current)
        }
    }, [clampedDifficulty, completed])

    // Main game loop: apply player force, update progress, check fail
    useEffect(() => {
        if (completed) return

        const gameLoop = () => {
            if (failedRef.current || completedRef.current) {
                animFrameRef.current = requestAnimationFrame(gameLoop)
                return
            }

            // Apply keyboard force
            let keyForce = 0
            if (keysHeldRef.current.left) keyForce -= 3
            if (keysHeldRef.current.right) keyForce += 3

            // Combine mouse/touch force with keyboard force
            const totalForce = playerForceRef.current + keyForce

            // Apply force — player force pushes ball toward center
            let newPos = ballPosRef.current + totalForce * 0.15
            newPos = Math.max(0, Math.min(100, newPos))
            ballPosRef.current = newPos
            setBallPos(newPos)

            // Check fail condition
            if (newPos < FAIL_MIN || newPos > FAIL_MAX) {
                handleFail()
                animFrameRef.current = requestAnimationFrame(gameLoop)
                return
            }

            // Update progress if in green zone
            if (newPos >= GREEN_MIN && newPos <= GREEN_MAX) {
                const newProgress = Math.min(100, progressRef.current + PROGRESS_PER_FRAME)
                progressRef.current = newProgress
                setProgress(newProgress)
            }

            animFrameRef.current = requestAnimationFrame(gameLoop)
        }

        animFrameRef.current = requestAnimationFrame(gameLoop)

        return () => {
            if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current)
        }
    }, [handleFail, completed])

    // Keyboard controls
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'ArrowLeft') keysHeldRef.current.left = true
            if (e.key === 'ArrowRight') keysHeldRef.current.right = true
        }
        const handleKeyUp = (e) => {
            if (e.key === 'ArrowLeft') keysHeldRef.current.left = false
            if (e.key === 'ArrowRight') keysHeldRef.current.right = false
        }

        window.addEventListener('keydown', handleKeyDown)
        window.addEventListener('keyup', handleKeyUp)
        return () => {
            window.removeEventListener('keydown', handleKeyDown)
            window.removeEventListener('keyup', handleKeyUp)
        }
    }, [])

    // Mouse/touch position -> force
    const handlePointerMove = useCallback((clientX) => {
        if (!containerRef.current || failedRef.current || completedRef.current) return
        const rect = containerRef.current.getBoundingClientRect()
        const relX = (clientX - rect.left) / rect.width // 0 to 1
        const centered = (relX - 0.5) * 2 // -1 to 1
        // Apply opposite correction: if mouse is right of center, push ball left
        playerForceRef.current = -centered * 4
    }, [])

    const handleMouseMove = useCallback((e) => {
        handlePointerMove(e.clientX)
    }, [handlePointerMove])

    const handleTouchMove = useCallback((e) => {
        if (e.touches.length > 0) {
            handlePointerMove(e.touches[0].clientX)
        }
    }, [handlePointerMove])

    const handlePointerLeave = useCallback(() => {
        playerForceRef.current = 0
    }, [])

    // Determine ball zone for color
    const inGreen = ballPos >= GREEN_MIN && ballPos <= GREEN_MAX
    const inDanger = ballPos < FAIL_MIN + 10 || ballPos > FAIL_MAX - 10

    return (
        <div className="flex flex-col items-center gap-8 p-8 bg-slate-900/95 backdrop-blur-2xl rounded-[3rem] border-4 border-slate-700 shadow-2xl max-w-2xl w-full select-none">
            {/* Title */}
            <div className="text-center">
                <h2 className="text-2xl font-black text-white uppercase tracking-tighter mb-2 italic">
                    ⚖️ Utrzymaj balans!
                </h2>
                <p className="text-slate-400 text-sm">
                    Ruszaj myszką lub strzałkami ← → aby utrzymać równowagę!
                </p>
            </div>

            {/* Balance Meter Area */}
            <div
                ref={containerRef}
                onMouseMove={handleMouseMove}
                onMouseLeave={handlePointerLeave}
                onTouchMove={handleTouchMove}
                onTouchEnd={handlePointerLeave}
                className="w-full relative px-4 py-12 rounded-[2.5rem] border-8 border-slate-700/50 shadow-inner bg-slate-800/50"
                style={{ touchAction: 'none' }}
            >
                {/* Balance bar track */}
                <div className="relative w-full h-8 rounded-full overflow-hidden border-2 border-slate-600">
                    {/* Gradient: red edges -> yellow -> green center -> yellow -> red */}
                    <div
                        className="absolute inset-0"
                        style={{
                            background: 'linear-gradient(to right, #dc2626 0%, #f59e0b 20%, #22c55e 30%, #22c55e 70%, #f59e0b 80%, #dc2626 100%)',
                        }}
                    />

                    {/* Green zone markers */}
                    <div
                        className="absolute top-0 bottom-0 border-l-2 border-r-2 border-white/20"
                        style={{
                            left: `${GREEN_MIN}%`,
                            width: `${GREEN_MAX - GREEN_MIN}%`,
                        }}
                    />

                    {/* Ball indicator */}
                    <motion.div
                        className="absolute top-1/2 z-10"
                        animate={{ left: `${ballPos}%` }}
                        transition={{ type: 'tween', duration: 0.05 }}
                        style={{ transform: 'translate(-50%, -50%)' }}
                    >
                        <div
                            className={`w-7 h-7 rounded-full border-3 shadow-lg transition-colors duration-150 ${
                                failed
                                    ? 'bg-red-400 border-red-200 shadow-red-500/50'
                                    : inGreen
                                        ? 'bg-white border-emerald-300 shadow-emerald-400/50'
                                        : inDanger
                                            ? 'bg-orange-200 border-orange-400 shadow-orange-500/50'
                                            : 'bg-white border-slate-300 shadow-white/30'
                            }`}
                            style={{ borderWidth: 3 }}
                        />
                        {/* Glow under ball when in green zone */}
                        {inGreen && !failed && (
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 bg-emerald-400/30 rounded-full blur-xl pointer-events-none" />
                        )}
                    </motion.div>
                </div>

                {/* Zone labels */}
                <div className="flex justify-between mt-2 px-2">
                    <span className="text-red-400 text-xs font-bold uppercase">Upadek</span>
                    <span className="text-emerald-400 text-xs font-bold uppercase">Strefa bezpieczna</span>
                    <span className="text-red-400 text-xs font-bold uppercase">Upadek</span>
                </div>

                {/* Fail message overlay */}
                <AnimatePresence>
                    {failMsg && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.8 }}
                            transition={{ duration: 0.2 }}
                            className="absolute inset-0 flex items-center justify-center z-30 rounded-[2rem]"
                        >
                            <span className="text-lg font-black text-red-400 bg-black/70 px-6 py-3 rounded-2xl shadow-lg border border-red-500/30">
                                Ups! Balans utracony!
                            </span>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Completion overlay */}
                <AnimatePresence>
                    {completed && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="absolute inset-0 flex items-center justify-center z-40 bg-emerald-500/20 rounded-[2rem]"
                        >
                            <motion.span
                                initial={{ scale: 0.5, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                                className="text-3xl font-black text-emerald-400 drop-shadow-[0_0_20px_rgba(52,211,153,0.8)] uppercase tracking-widest"
                            >
                                Wyśmienity balans!
                            </motion.span>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Difficulty indicator */}
            {clampedDifficulty > 1 && (
                <div className="flex items-center gap-2">
                    <span className="text-slate-500 text-xs font-bold uppercase tracking-widest">Trudność:</span>
                    <div className="flex gap-1">
                        {[1, 2, 3].map(d => (
                            <div
                                key={d}
                                className={`w-3 h-3 rounded-full ${
                                    d <= clampedDifficulty
                                        ? 'bg-orange-500 shadow-[0_0_6px_rgba(249,115,22,0.6)]'
                                        : 'bg-slate-700'
                                }`}
                            />
                        ))}
                    </div>
                </div>
            )}

            {/* Progress Bar */}
            <div className="flex items-center gap-4">
                <div className="h-2 w-48 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
                    <motion.div
                        animate={{ width: `${Math.min(progress, 100)}%` }}
                        transition={{ duration: 0.15 }}
                        className={`h-full shadow-[0_0_10px] ${
                            completed
                                ? 'bg-emerald-400 shadow-emerald-400'
                                : inGreen
                                    ? 'bg-emerald-500 shadow-emerald-500'
                                    : 'bg-amber-500 shadow-amber-500'
                        }`}
                    />
                </div>
                <span className="text-emerald-400 font-black text-xs uppercase tracking-widest">
                    Postęp: {Math.round(progress)}%
                </span>
            </div>
        </div>
    )
}

export default BalanceMiniGame
