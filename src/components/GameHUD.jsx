import React, { useState } from 'react'
import { useGameStore } from '../store/useGameStore'
import { motion, AnimatePresence } from 'framer-motion'
import { Trophy, Shield, User, Map as MapIcon, X, Lock } from 'lucide-react'
import { ACHIEVEMENTS } from '../data/missions'
import Clock from './Clock'

const GameHUD = ({ onOpenMap }) => {
    const { xp, level, achievements, username, avatar, roomStates } = useGameStore()
    const [showAchievements, setShowAchievements] = useState(false)

    const totalCleanliness = Object.values(roomStates).reduce((acc, room) => acc + (room.total || 0), 0) / Object.keys(roomStates).length

    return (
        <>
            <div className="fixed top-0 left-0 right-0 p-4 z-50 pointer-events-none">
                <div className="max-w-7xl mx-auto flex items-start justify-between">
                    {/* Left: Player Stats & Clock */}
                    <div className="flex flex-col gap-2">
                        <div className="flex items-center gap-3 bg-slate-900/90 backdrop-blur-2xl border-2 border-slate-700/50 p-3 rounded-2xl pointer-events-auto shadow-2xl">
                            <div className="relative">
                                <div className="w-11 h-11 rounded-full bg-slate-800 border-[3px] border-emerald-500 overflow-hidden shadow-[0_0_12px_rgba(16,185,129,0.3)]">
                                    {avatar ? (
                                        <img src={avatar} alt="Avatar" className="w-full h-full object-cover" />
                                    ) : (
                                        <User className="w-full h-full p-1.5 text-slate-400" />
                                    )}
                                </div>
                                <div className="absolute -bottom-1 -right-1 bg-emerald-500 text-[10px] font-black rounded-md px-1 py-0.5 text-slate-950 border-2 border-slate-900">
                                    L{level}
                                </div>
                            </div>
                            <div>
                                <div className="text-xs font-black text-white uppercase tracking-widest">{username}</div>
                                <div className="w-32 h-2 bg-slate-800 rounded-full mt-1 overflow-hidden border border-white/5">
                                    <motion.div
                                        className="h-full bg-gradient-to-r from-emerald-600 to-emerald-400"
                                        animate={{ width: `${xp % 100}%` }}
                                    />
                                </div>
                                <span className="text-[9px] text-slate-500 font-bold">{xp} XP</span>
                            </div>
                        </div>

                        <div className="pointer-events-auto">
                            <Clock />
                        </div>
                    </div>

                    {/* Center: Cleanliness */}
                    <div className="absolute left-1/2 -translate-x-1/2 top-4 pointer-events-auto">
                        <div className="bg-slate-950/90 backdrop-blur-3xl border-2 border-white/10 px-6 py-2 rounded-full flex items-center gap-3 shadow-2xl">
                            <Shield className="text-emerald-400" size={18} />
                            <div className="flex flex-col items-center">
                                <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest leading-none mb-0.5">Czystość</span>
                                <span className="text-xl font-black text-white tabular-nums leading-none">{Math.round(totalCleanliness)}%</span>
                            </div>
                        </div>
                    </div>

                    {/* Right: Achievements & Map */}
                    <div className="flex flex-col gap-2 items-end pointer-events-auto">
                        <motion.button
                            whileHover={{ scale: 1.05, y: -2 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setShowAchievements(true)}
                            className="flex items-center gap-2 bg-slate-900/90 backdrop-blur-2xl border-2 border-slate-700/50 p-3 rounded-2xl shadow-2xl text-amber-400 hover:border-amber-500/30 transition-colors"
                        >
                            <Trophy size={20} />
                            <span className="font-black text-lg">{achievements.length}</span>
                        </motion.button>

                        <motion.button
                            whileHover={{ scale: 1.05, y: -2 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={onOpenMap}
                            className="flex items-center gap-2 bg-slate-950/90 backdrop-blur-2xl border-2 border-white/10 p-3 rounded-2xl shadow-2xl text-emerald-400 hover:text-white transition-colors"
                        >
                            <MapIcon size={20} />
                            <span className="font-black text-[10px] uppercase tracking-widest">MAPA [M]</span>
                        </motion.button>
                    </div>
                </div>
            </div>

            {/* Achievements Modal */}
            <AnimatePresence>
                {showAchievements && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setShowAchievements(false)}
                        className="fixed inset-0 z-[70] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-8"
                    >
                        <motion.div
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 20 }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-slate-900 border-2 border-amber-500/30 rounded-3xl p-6 max-w-lg w-full shadow-2xl max-h-[80vh] overflow-y-auto"
                        >
                            <div className="flex items-center justify-between mb-5">
                                <div className="flex items-center gap-3">
                                    <Trophy className="text-amber-400" size={28} />
                                    <h2 className="text-xl font-black text-white uppercase tracking-tight">Osiągnięcia</h2>
                                </div>
                                <button
                                    onClick={() => setShowAchievements(false)}
                                    className="text-slate-500 hover:text-white transition-colors p-1"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <div className="space-y-2">
                                {ACHIEVEMENTS.map((ach) => {
                                    const unlocked = achievements.find(a => a.id === ach.id)
                                    const isHidden = ach.hidden && !unlocked

                                    return (
                                        <motion.div
                                            key={ach.id}
                                            whileHover={{ x: 4 }}
                                            className={`flex items-center gap-3 p-3 rounded-xl border-2 transition-colors ${
                                                unlocked
                                                    ? 'bg-amber-500/10 border-amber-500/30'
                                                    : 'bg-slate-800/50 border-slate-700/30'
                                            }`}
                                        >
                                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0 ${
                                                unlocked
                                                    ? 'bg-amber-500/20 text-amber-400'
                                                    : 'bg-slate-700/50 text-slate-600'
                                            }`}>
                                                {unlocked ? '🏆' : isHidden ? <Lock size={16} /> : '🔒'}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h3 className={`text-sm font-black ${unlocked ? 'text-amber-300' : 'text-slate-500'}`}>
                                                    {isHidden ? '???' : ach.title}
                                                </h3>
                                                <p className={`text-[11px] ${unlocked ? 'text-amber-200/60' : 'text-slate-600'}`}>
                                                    {isHidden ? 'Ukryte osiągnięcie' : ach.description}
                                                </p>
                                            </div>
                                            {unlocked && (
                                                <span className="text-[9px] text-amber-500/60 font-bold uppercase shrink-0">Zdobyte</span>
                                            )}
                                        </motion.div>
                                    )
                                })}
                            </div>

                            <div className="mt-4 text-center">
                                <span className="text-[10px] text-slate-600 font-bold">
                                    {achievements.length} / {ACHIEVEMENTS.length} odblokowanych
                                </span>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    )
}

export default GameHUD
