import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useGameStore } from '../store/useGameStore'
import { Zap } from 'lucide-react'

const ComboCounter = () => {
    const { combo, maxCombo } = useGameStore()
    const [showEffect, setShowEffect] = useState(false)
    const [prevCombo, setPrevCombo] = useState(0)

    useEffect(() => {
        if (combo > prevCombo && combo > 0) {
            setShowEffect(true)
            const timer = setTimeout(() => setShowEffect(false), 500)
            return () => clearTimeout(timer)
        }
        setPrevCombo(combo)
    }, [combo])

    if (combo < 2) return null

    const getComboColor = () => {
        if (combo >= 12) return 'text-purple-400 border-purple-500 bg-purple-500/20'
        if (combo >= 8) return 'text-amber-400 border-amber-500 bg-amber-500/20'
        if (combo >= 5) return 'text-emerald-400 border-emerald-500 bg-emerald-500/20'
        return 'text-blue-400 border-blue-500 bg-blue-500/20'
    }

    const getComboTitle = () => {
        if (combo >= 12) return 'LATARNIK REBORN!'
        if (combo >= 8) return 'CLEANING FRENZY!'
        if (combo >= 5) return 'COMBO MASTER!'
        return 'COMBO!'
    }

    const getMultiplier = () => {
        if (combo >= 12) return '4x'
        if (combo >= 8) return '3x'
        if (combo >= 5) return '2x'
        return '1.5x'
    }

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0, x: 50, scale: 0.8 }}
                animate={{
                    opacity: 1,
                    x: 0,
                    scale: showEffect ? 1.1 : 1
                }}
                exit={{ opacity: 0, x: 50 }}
                className={`fixed top-32 right-4 z-50 px-4 py-3 rounded-2xl border-2 ${getComboColor()} backdrop-blur-xl`}
            >
                <div className="flex items-center gap-2">
                    <Zap className="w-5 h-5" />
                    <div>
                        <div className="text-xs uppercase tracking-widest opacity-70">
                            {getComboTitle()}
                        </div>
                        <div className="flex items-baseline gap-2">
                            <span className="text-2xl font-black">x{combo}</span>
                            <span className="text-sm opacity-70">{getMultiplier()} XP</span>
                        </div>
                    </div>
                </div>

                {/* Rainbow effect for max combo */}
                {combo >= 12 && (
                    <motion.div
                        className="absolute inset-0 rounded-2xl border-2 border-transparent"
                        style={{
                            background: 'linear-gradient(45deg, #ff0000, #ff7300, #fffb00, #48ff00, #00ffd5, #002bff, #7a00ff, #ff00c8, #ff0000)',
                            backgroundSize: '400% 400%'
                        }}
                        animate={{
                            backgroundPosition: ['0% 0%', '100% 100%']
                        }}
                        transition={{
                            duration: 2,
                            repeat: Infinity,
                            repeatType: 'reverse'
                        }}
                    />
                )}
            </motion.div>
        </AnimatePresence>
    )
}

export default ComboCounter
