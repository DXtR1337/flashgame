import React from 'react'
import { motion } from 'framer-motion'
import { useGameStore } from '../store/useGameStore'

const TrustMeter = () => {
    const { trust } = useGameStore()

    const getEmoji = (value) => {
        if (value >= 80) return '😊'
        if (value >= 50) return '🙂'
        if (value >= 20) return '😐'
        return '😤'
    }

    const getColor = (value) => {
        if (value >= 80) return 'bg-emerald-500'
        if (value >= 50) return 'bg-lime-500'
        if (value >= 20) return 'bg-amber-500'
        return 'bg-red-500'
    }

    return (
        <div className="fixed top-20 right-4 z-50 bg-slate-900/90 backdrop-blur-xl rounded-2xl p-4 border border-slate-700 shadow-xl">
            <h3 className="text-xs uppercase tracking-widest text-slate-500 mb-3">Zaufanie</h3>

            {/* Michał */}
            <div className="mb-3">
                <div className="flex items-center gap-2 mb-1">
                    <span className="text-lg">{getEmoji(trust.michal)}</span>
                    <span className="text-sm text-slate-400 flex-1">Michał</span>
                    <span className="text-xs text-slate-500">{trust.michal}%</span>
                </div>
                <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                    <motion.div
                        className={`h-full ${getColor(trust.michal)}`}
                        animate={{ width: `${trust.michal}%` }}
                        transition={{ duration: 0.3 }}
                    />
                </div>
            </div>

            {/* Bartek */}
            <div>
                <div className="flex items-center gap-2 mb-1">
                    <span className="text-lg">{getEmoji(trust.bartek)}</span>
                    <span className="text-sm text-slate-400 flex-1">Bartek</span>
                    <span className="text-xs text-slate-500">{trust.bartek}%</span>
                </div>
                <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                    <motion.div
                        className={`h-full ${getColor(trust.bartek)}`}
                        animate={{ width: `${trust.bartek}%` }}
                        transition={{ duration: 0.3 }}
                    />
                </div>
            </div>
        </div>
    )
}

export default TrustMeter
