import React, { useEffect } from 'react'
import { motion } from 'framer-motion'
import { Trophy, X } from 'lucide-react'

const AchievementToast = ({ achievement, onClose }) => {
    useEffect(() => {
        // Auto-close after 4 seconds
        const timer = setTimeout(onClose, 4000)
        return () => clearTimeout(timer)
    }, [onClose])

    if (!achievement) return null

    const isHidden = achievement.hidden
    const isPlagaAchievement = achievement.id?.includes('plaga') ||
        ['patient_zero', 'fridge_phoenix', 'exterminator', 'dezynfektor', 'penance', 'kosztowna_lekcja'].includes(achievement.id)

    return (
        <motion.div
            initial={{ y: -100, opacity: 0, scale: 0.8 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -100, opacity: 0, scale: 0.8 }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-[1000]"
        >
            <div className={`relative px-6 py-4 rounded-2xl shadow-2xl border-2 backdrop-blur-xl flex items-center gap-4
                ${isPlagaAchievement
                    ? 'bg-red-950/90 border-red-500'
                    : isHidden
                        ? 'bg-purple-950/90 border-purple-500'
                        : 'bg-amber-950/90 border-amber-500'
                }
            `}>
                {/* Icon */}
                <div className={`w-14 h-14 rounded-xl flex items-center justify-center text-2xl
                    ${isPlagaAchievement
                        ? 'bg-red-500/20'
                        : isHidden
                            ? 'bg-purple-500/20'
                            : 'bg-amber-500/20'
                    }
                `}>
                    {isHidden ? '🥚' : isPlagaAchievement ? '🏆' : <Trophy className="text-amber-400" size={28} />}
                </div>

                {/* Content */}
                <div>
                    <div className={`text-xs uppercase tracking-widest mb-1
                        ${isPlagaAchievement ? 'text-red-400' : isHidden ? 'text-purple-400' : 'text-amber-400'}
                    `}>
                        {isHidden ? 'SEKRETNY ACHIEVEMENT!' : 'ACHIEVEMENT ODBLOKOWANY!'}
                    </div>
                    <h3 className="text-white font-bold text-lg">
                        {achievement.title}
                    </h3>
                    <p className="text-slate-400 text-sm">
                        {achievement.description}
                    </p>
                </div>

                {/* Close button */}
                <button
                    onClick={() => {
                        onClose()
                    }}
                    className="absolute top-2 right-2 w-6 h-6 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white transition-colors"
                >
                    <X size={14} />
                </button>

                {/* Sparkle effect */}
                <motion.div
                    className="absolute inset-0 rounded-2xl pointer-events-none overflow-hidden"
                    initial={{ opacity: 1 }}
                    animate={{ opacity: 0 }}
                    transition={{ duration: 1 }}
                >
                    {[...Array(12)].map((_, i) => (
                        <motion.div
                            key={i}
                            className="absolute w-1 h-1 bg-white rounded-full"
                            initial={{
                                x: '50%',
                                y: '50%',
                                scale: 0
                            }}
                            animate={{
                                x: `${Math.random() * 100}%`,
                                y: `${Math.random() * 100}%`,
                                scale: [0, 1, 0],
                                opacity: [1, 1, 0]
                            }}
                            transition={{
                                duration: 0.8,
                                delay: i * 0.05
                            }}
                        />
                    ))}
                </motion.div>
            </div>
        </motion.div>
    )
}

export default AchievementToast
