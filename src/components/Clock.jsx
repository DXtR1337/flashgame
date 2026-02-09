import React from 'react'
import { motion } from 'framer-motion'
import { useGameStore } from '../store/useGameStore'
import { Sun, CloudSun, Moon, Sunrise } from 'lucide-react'

const Clock = () => {
    const { time, timeOfDay } = useGameStore()

    const getIcon = () => {
        switch (timeOfDay) {
            case 'morning': return Sunrise
            case 'afternoon': return Sun
            case 'evening': return CloudSun
            case 'night': return Moon
            default: return Sun
        }
    }

    const Icon = getIcon()

    const getColors = () => {
        switch (timeOfDay) {
            case 'morning': return 'text-amber-300 from-amber-500/20 to-orange-500/10'
            case 'afternoon': return 'text-sky-300 from-sky-400/20 to-blue-500/10'
            case 'evening': return 'text-orange-400 from-orange-600/20 to-purple-800/10'
            case 'night': return 'text-indigo-200 from-indigo-900/40 to-black/20'
            default: return 'text-white'
        }
    }

    return (
        <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className={`flex items-center gap-3 px-4 py-2 rounded-2xl bg-gradient-to-br ${getColors()} backdrop-blur-md border border-white/5 shadow-lg`}
        >
            <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
                <Icon size={20} />
            </motion.div>

            <div className="flex flex-col">
                <span className="text-xl font-black tracking-tighter text-white tabular-nums">
                    {time}
                </span>
                <span className="text-[8px] font-black uppercase tracking-[0.2em] opacity-60 m-0 leading-none">
                    {timeOfDay}
                </span>
            </div>
        </motion.div>
    )
}

export default Clock
