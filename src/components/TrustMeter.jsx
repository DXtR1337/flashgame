import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useGameStore } from '../store/useGameStore'

const TOOLTIPS = {
    michal: (v) => v >= 80 ? 'Michał uważa Cię za kumpla' : v >= 50 ? 'Michał Ci ufa' : v >= 20 ? 'Michał jest neutralny' : 'Michał ledwo toleruje Twoją obecność',
    bartek: (v) => v >= 80 ? 'Bartek jest Twoim ziomem' : v >= 50 ? 'Bartek Cię lubi' : v >= 20 ? 'Bartek jest obojętny' : 'Bartek unika kontaktu wzrokowego',
}

const TrustMeter = () => {
    const { trust } = useGameStore()
    const [hover, setHover] = useState(null)

    const getColor = (value) => {
        if (value >= 80) return 'bg-emerald-500'
        if (value >= 50) return 'bg-lime-500'
        if (value >= 20) return 'bg-amber-500'
        return 'bg-red-500'
    }

    return (
        <div className="fixed top-20 right-4 z-50 bg-surface/90 rounded-lg px-3 py-2 border border-[var(--border-subtle)] shadow-md grain">
            <div className="flex items-center gap-3">
                {/* Michał */}
                <div
                    className="flex items-center gap-1.5 relative"
                    onMouseEnter={() => setHover('michal')}
                    onMouseLeave={() => setHover(null)}
                >
                    <span className="text-xs">🧑‍💼</span>
                    <div className="w-14 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                        <motion.div
                            className={`h-full ${getColor(trust.michal)}`}
                            animate={{ width: `${trust.michal}%` }}
                            transition={{ duration: 0.3 }}
                        />
                    </div>
                    <span className="text-[10px] text-slate-500 w-6 text-right">{trust.michal}</span>
                    <AnimatePresence>
                        {hover === 'michal' && (
                            <motion.div
                                initial={{ opacity: 0, y: 4 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0 }}
                                className="absolute top-full right-0 mt-1 bg-surface border border-[var(--border-subtle)] rounded-md px-2 py-1 text-[10px] text-slate-400 whitespace-nowrap z-50 shadow-lg"
                            >
                                {TOOLTIPS.michal(trust.michal)}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Bartek */}
                <div
                    className="flex items-center gap-1.5 relative"
                    onMouseEnter={() => setHover('bartek')}
                    onMouseLeave={() => setHover(null)}
                >
                    <span className="text-xs">🎸</span>
                    <div className="w-14 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                        <motion.div
                            className={`h-full ${getColor(trust.bartek)}`}
                            animate={{ width: `${trust.bartek}%` }}
                            transition={{ duration: 0.3 }}
                        />
                    </div>
                    <span className="text-[10px] text-slate-500 w-6 text-right">{trust.bartek}</span>
                    <AnimatePresence>
                        {hover === 'bartek' && (
                            <motion.div
                                initial={{ opacity: 0, y: 4 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0 }}
                                className="absolute top-full right-0 mt-1 bg-surface border border-[var(--border-subtle)] rounded-md px-2 py-1 text-[10px] text-slate-400 whitespace-nowrap z-50 shadow-lg"
                            >
                                {TOOLTIPS.bartek(trust.bartek)}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    )
}

export default TrustMeter
