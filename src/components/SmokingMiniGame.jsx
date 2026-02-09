import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const PHASES = [
    { label: 'ZACIĄGNIJ SIĘ', action: 'inhale', emoji: '🌬️', color: 'emerald', duration: 2000 },
    { label: 'PRZYTRZYMAJ...', action: 'hold', emoji: '😶‍🌫️', color: 'amber', duration: 1500 },
    { label: 'WYDYCHAJ', action: 'exhale', emoji: '💨', color: 'sky', duration: 2000 },
]

const SmokingMiniGame = ({ onComplete, onPhaseChange }) => {
    const [round, setRound] = useState(0) // 0-2 = 3 rounds
    const [phase, setPhase] = useState(0) // 0=inhale, 1=hold, 2=exhale
    const [holding, setHolding] = useState(false)
    const [progress, setProgress] = useState(0)
    const [score, setScore] = useState(0)
    const [done, setDone] = useState(false)
    const [failed, setFailed] = useState(false)
    const intervalRef = useRef(null)
    const startRef = useRef(null)

    const currentPhase = PHASES[phase]
    const totalRounds = 3

    // Notify parent of phase changes for sprite sync
    useEffect(() => {
        if (onPhaseChange) onPhaseChange(done ? 'done' : currentPhase.action)
    }, [phase, round, done])

    // Progress bar fills while holding/clicking
    useEffect(() => {
        if (done) return
        if (holding && (currentPhase.action === 'inhale' || currentPhase.action === 'exhale')) {
            startRef.current = Date.now()
            intervalRef.current = setInterval(() => {
                const elapsed = Date.now() - startRef.current
                const p = Math.min(1, elapsed / currentPhase.duration)
                setProgress(p)
                if (p >= 1) {
                    clearInterval(intervalRef.current)
                    // Phase complete
                    setScore(s => s + 1)
                    advancePhase()
                }
            }, 30)
        } else if (!holding) {
            clearInterval(intervalRef.current)
            // If released too early during inhale/exhale
            if (progress > 0 && progress < 0.8 && (currentPhase.action === 'inhale' || currentPhase.action === 'exhale')) {
                setProgress(0) // Reset, try again
            }
        }
        return () => clearInterval(intervalRef.current)
    }, [holding, phase, round, done])

    // Hold phase auto-advances
    useEffect(() => {
        if (done) return
        if (currentPhase.action === 'hold') {
            const timer = setTimeout(() => {
                setScore(s => s + 1)
                advancePhase()
            }, currentPhase.duration)
            return () => clearTimeout(timer)
        }
    }, [phase, round, done])

    const advancePhase = () => {
        setProgress(0)
        setHolding(false)
        if (phase < 2) {
            setPhase(p => p + 1)
        } else {
            // Round complete
            if (round < totalRounds - 1) {
                setRound(r => r + 1)
                setPhase(0)
            } else {
                // All rounds done
                setDone(true)
                setTimeout(onComplete, 1500)
            }
        }
    }

    const handlePointerDown = () => {
        if (done) return
        if (currentPhase.action === 'hold') return // Hold is automatic
        setHolding(true)
    }

    const handlePointerUp = () => {
        if (done) return
        setHolding(false)
    }

    const colorMap = {
        emerald: { bg: 'bg-emerald-500', ring: 'ring-emerald-400', text: 'text-emerald-400', glow: 'rgba(16,185,129,0.3)' },
        amber: { bg: 'bg-amber-500', ring: 'ring-amber-400', text: 'text-amber-400', glow: 'rgba(245,158,11,0.3)' },
        sky: { bg: 'bg-sky-500', ring: 'ring-sky-400', text: 'text-sky-400', glow: 'rgba(14,165,233,0.3)' },
    }
    const colors = colorMap[currentPhase.color]

    return (
        <div
            className="select-none w-[340px] bg-surface border border-[var(--border-subtle)] rounded-2xl p-8 text-center grain"
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
        >
            <div className="text-label mb-1">
                Przerwa techniczna
            </div>
            <div className="text-2xl font-black text-white mb-6">
                🌿 Oddech Szymona
            </div>

            {/* Round indicator */}
            <div className="flex justify-center gap-2 mb-6">
                {[...Array(totalRounds)].map((_, i) => (
                    <div
                        key={i}
                        className={`w-3 h-3 rounded-full transition-all ${
                            i < round ? 'bg-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.5)]'
                            : i === round ? 'bg-amber-400 animate-pulse'
                            : 'bg-slate-700'
                        }`}
                    />
                ))}
            </div>

            {done ? (
                <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="py-8"
                >
                    <div className="text-6xl mb-3">😮‍💨</div>
                    <p className="text-emerald-400 text-xl font-black">Aaaa, lepiej.</p>
                    <p className="text-slate-500 text-xs mt-2">Szymon jest spokojny. Na razie.</p>
                </motion.div>
            ) : (
                <>
                    {/* Phase display */}
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={`${round}-${phase}`}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="mb-6"
                        >
                            <motion.div
                                animate={holding ? { scale: [1, 1.3, 1] } : { scale: 1 }}
                                transition={{ duration: 1, repeat: holding ? Infinity : 0 }}
                                className="text-6xl mb-3"
                            >
                                {currentPhase.emoji}
                            </motion.div>
                            <p className={`text-lg font-black uppercase tracking-wider ${colors.text}`}>
                                {currentPhase.label}
                            </p>
                        </motion.div>
                    </AnimatePresence>

                    {/* Circular progress / breathing circle */}
                    <div className="relative w-32 h-32 mx-auto mb-6">
                        <motion.div
                            animate={{
                                scale: currentPhase.action === 'inhale' ? [0.6, 0.6 + progress * 0.6]
                                    : currentPhase.action === 'hold' ? [1.2, 1.2]
                                    : [1.2, 1.2 - progress * 0.6],
                                opacity: [0.4, 0.8]
                            }}
                            transition={{ duration: 0.1 }}
                            className={`absolute inset-0 rounded-full ${colors.bg} opacity-30`}
                            style={{ boxShadow: `0 0 40px ${colors.glow}` }}
                        />
                        <div className={`absolute inset-2 rounded-full border-4 ${colors.ring} border-opacity-30 flex items-center justify-center`}>
                            <span className="text-3xl font-black text-white">
                                {currentPhase.action === 'hold' ? '...' : holding ? '●' : '○'}
                            </span>
                        </div>
                    </div>

                    {/* Progress bar */}
                    <div className="h-2 bg-slate-800 rounded-full overflow-hidden mb-4">
                        <motion.div
                            className={`h-full ${colors.bg} rounded-full`}
                            style={{ width: `${progress * 100}%` }}
                            transition={{ duration: 0.05 }}
                        />
                    </div>

                    {/* Instructions */}
                    <p className="text-xs text-slate-500 font-medium">
                        {currentPhase.action === 'hold'
                            ? 'Czekaj...'
                            : holding
                                ? 'Trzymaj...'
                                : 'Przytrzymaj przycisk myszy'}
                    </p>
                </>
            )}
        </div>
    )
}

export default SmokingMiniGame
