import React, { useState, useRef, useEffect } from 'react'
import { motion, useMotionValue, useTransform, AnimatePresence } from 'framer-motion'
import { Zap, ArrowRight, Check } from 'lucide-react'

const STEPS = [
    { distance: 150, label: 'Chwytaj worek...', emoji: '✊' },
    { distance: 200, label: 'Zawiązuj...', emoji: '🪢' },
    { distance: 250, label: 'CIĄGNIJ!', emoji: '💪' },
]

const SwipeMiniGame = ({ onComplete }) => {
    const [currentStep, setCurrentStep] = useState(0)
    const [isDone, setIsDone] = useState(false)
    const [showSnap, setShowSnap] = useState(false)
    const x = useMotionValue(0)

    const step = STEPS[currentStep]
    const totalSteps = STEPS.length

    const background = useTransform(
        x,
        [0, step?.distance || 200],
        ["rgba(239, 68, 68, 0.1)", "rgba(16, 185, 129, 0.3)"]
    )
    const width = useTransform(x, [0, step?.distance || 200], ["0%", "100%"])

    useEffect(() => {
        const unsubscribe = x.on('change', latest => {
            if (latest >= (step?.distance || 200) && !isDone && !showSnap) {
                setShowSnap(true)

                // Shake effect
                document.body.style.transform = 'translateX(3px)'
                setTimeout(() => { document.body.style.transform = 'translateX(-3px)' }, 50)
                setTimeout(() => { document.body.style.transform = '' }, 100)

                setTimeout(() => {
                    setShowSnap(false)
                    if (currentStep < totalSteps - 1) {
                        setCurrentStep(prev => prev + 1)
                        x.set(0)
                    } else {
                        setIsDone(true)
                        setTimeout(onComplete, 600)
                    }
                }, 400)
            }
        })
        return () => unsubscribe()
    }, [x, isDone, onComplete, currentStep, showSnap, step])

    const progressPercent = ((currentStep + (isDone ? 1 : 0)) / totalSteps) * 100

    return (
        <div className="flex flex-col items-center gap-6 p-8 bg-slate-900/95 backdrop-blur-2xl rounded-[3rem] border-4 border-slate-700 shadow-2xl max-w-md w-full select-none">
            <div className="text-center">
                <h2 className="text-2xl font-black text-white uppercase tracking-tighter mb-1 italic">
                    POŁĄCZ I ZAWIĄŻ ⚡
                </h2>
                <p className="text-slate-400 text-sm">Przesuń suwak 3 razy, aby zabezpieczyć worek.</p>
            </div>

            {/* Step indicator */}
            <div className="flex items-center gap-2">
                {STEPS.map((s, i) => (
                    <div key={i} className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold transition-all ${
                        i < currentStep ? 'bg-emerald-900/50 text-emerald-400' :
                        i === currentStep && !isDone ? 'bg-amber-900/50 text-amber-300 scale-110' :
                        isDone ? 'bg-emerald-900/50 text-emerald-400' :
                        'bg-slate-800 text-slate-600'
                    }`}>
                        {i < currentStep || isDone ? <Check size={12} /> : <span>{s.emoji}</span>}
                        <span className="hidden sm:inline">{s.label}</span>
                    </div>
                ))}
            </div>

            {/* Current step label */}
            <AnimatePresence mode="wait">
                {!isDone && (
                    <motion.div
                        key={currentStep}
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="text-amber-300 font-black text-lg"
                    >
                        {step?.emoji} {step?.label}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Slider track */}
            <div className="w-full h-24 bg-slate-950 rounded-full border-4 border-slate-800 relative overflow-hidden flex items-center p-2 shadow-inner">
                <motion.div
                    style={{ width, background }}
                    className="absolute inset-y-0 left-0 rounded-full"
                />

                <div className="absolute right-4 w-16 h-16 rounded-full border-4 border-dashed border-emerald-500/30 flex items-center justify-center">
                    <Zap className="text-emerald-500/20" size={32} />
                </div>

                <motion.div
                    drag={isDone || showSnap ? false : "x"}
                    dragConstraints={{ left: 0, right: step?.distance || 200 }}
                    dragElastic={currentStep === 2 ? 0.3 : 0.1}
                    style={{ x }}
                    className="w-16 h-16 bg-white rounded-full shadow-2xl flex items-center justify-center cursor-grab active:cursor-grabbing z-10 border-4 border-slate-200"
                >
                    <ArrowRight className="text-slate-900" size={32} />
                </motion.div>

                <div className="absolute inset-x-0 text-center pointer-events-none text-white/10 font-black uppercase text-xs tracking-[0.5em]">
                    PRZESUŃ W PRAWO
                </div>
            </div>

            {/* Snap feedback */}
            <AnimatePresence>
                {showSnap && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: 1, scale: 1.2 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        className="text-emerald-400 font-black text-2xl uppercase"
                    >
                        SNAP! 🔥
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Overall progress */}
            <div className="w-full">
                <div className="flex justify-between text-[10px] text-slate-500 font-bold uppercase mb-1">
                    <span>Postęp</span>
                    <span>{currentStep + (isDone ? 1 : 0)}/{totalSteps}</span>
                </div>
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                    <motion.div
                        animate={{ width: `${progressPercent}%` }}
                        className="h-full bg-gradient-to-r from-amber-500 to-emerald-500 rounded-full"
                    />
                </div>
            </div>

            <AnimatePresence>
                {isDone && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-emerald-400 font-black uppercase tracking-widest text-sm"
                    >
                        WOREK ZAWIĄZANY! ✨
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}

export default SwipeMiniGame
