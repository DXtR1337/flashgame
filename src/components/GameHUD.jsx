import { useState } from 'react'
import { useGameStore } from '../store/useGameStore'
import { motion, AnimatePresence } from 'framer-motion'
import { Trophy, Shield, User, Map as MapIcon, X, Lock, Sun, CloudSun, Moon, Sunrise } from 'lucide-react'
import { ACHIEVEMENTS } from '../data/missions'

const TRUST_COLOR = (v) => {
    if (v >= 80) return 'bg-emerald-500'
    if (v >= 50) return 'bg-lime-500'
    if (v >= 20) return 'bg-amber-500'
    return 'bg-red-500'
}

const TRUST_TOOLTIP = {
    michal: (v) => v >= 80 ? 'Michał uważa Cię za kumpla' : v >= 50 ? 'Michał Ci ufa' : v >= 20 ? 'Michał jest neutralny' : 'Michał ledwo toleruje',
    bartek: (v) => v >= 80 ? 'Bartek jest Twoim ziomem' : v >= 50 ? 'Bartek Cię lubi' : v >= 20 ? 'Bartek jest obojętny' : 'Bartek unika kontaktu',
}

const TIME_ICON = { morning: Sunrise, afternoon: Sun, evening: CloudSun, night: Moon }
const TIME_LABEL = { morning: 'Rano', afternoon: 'Dzień', evening: 'Wieczór', night: 'Noc' }

const GameHUD = ({ onOpenMap }) => {
    const { xp, level, achievements, username, avatar, roomStates, trust, time, timeOfDay } = useGameStore()
    const [showAchievements, setShowAchievements] = useState(false)
    const [trustHover, setTrustHover] = useState(null)

    const totalCleanliness = Object.values(roomStates).reduce((acc, room) => acc + (room.total || 0), 0) / Object.keys(roomStates).length

    const TimeIcon = TIME_ICON[timeOfDay] || Sun

    return (
        <>
            {/* Single-row HUD bar */}
            <div className="fixed top-0 left-0 right-0 h-14 z-50 bg-surface/95 border-b border-[var(--border-subtle)] backdrop-blur-md">
                <div className="h-full max-w-[1600px] mx-auto px-5 flex items-center justify-between">

                    {/* LEFT: Player + Clock */}
                    <div className="flex items-center gap-4">
                        {/* Avatar + Name + XP */}
                        <div className="flex items-center gap-2.5">
                            <div className="relative shrink-0">
                                <div className="w-9 h-9 rounded-full bg-deep border-2 border-sage overflow-hidden shadow-[0_0_6px_rgba(92,184,122,0.2)]">
                                    {avatar ? (
                                        <img src={avatar} alt="Avatar" className="w-full h-full object-cover" />
                                    ) : (
                                        <User className="w-full h-full p-1.5 text-slate-400" />
                                    )}
                                </div>
                                <div className="absolute -bottom-0.5 -right-1.5 bg-sage text-[9px] font-bold rounded px-1 py-px text-deep border border-surface leading-none">
                                    L{level}
                                </div>
                            </div>
                            <div className="min-w-0">
                                <div className="text-sm font-semibold text-white/90 leading-none mb-1">{username}</div>
                                <div className="flex items-center gap-1.5">
                                    <div className="w-20 h-1.5 bg-deep rounded-full overflow-hidden">
                                        <motion.div
                                            className="h-full bg-sage rounded-full"
                                            animate={{ width: `${xp % 100}%` }}
                                        />
                                    </div>
                                    <span className="text-[10px] text-slate-500 tabular-nums">{xp} XP</span>
                                </div>
                            </div>
                        </div>

                        {/* Divider */}
                        <div className="w-px h-8 bg-[var(--border-subtle)]" />

                        {/* Clock */}
                        <div className="flex items-center gap-2">
                            <motion.div
                                animate={{ rotate: [0, 8, -8, 0] }}
                                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                            >
                                <TimeIcon size={16} className="text-amber-400/80" />
                            </motion.div>
                            <span className="text-base font-bold text-white tabular-nums">{time}</span>
                            <span className="text-[10px] text-slate-500 hidden sm:inline">{TIME_LABEL[timeOfDay] || ''}</span>
                        </div>
                    </div>

                    {/* CENTER: Cleanliness */}
                    <div className="flex items-center gap-2.5 group relative cursor-default">
                        <Shield className="text-sage" size={16} />
                        <span className="text-xs font-medium text-slate-400 uppercase tracking-wide hidden lg:inline">Czystość</span>
                        <span className="text-xl font-bold text-white tabular-nums leading-none">{Math.round(totalCleanliness)}%</span>

                        {/* Tooltip on hover */}
                        <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 bg-surface/95 border border-[var(--border-subtle)] px-4 py-2.5 rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                            <div className="space-y-1">
                                {Object.entries(roomStates).map(([key, room]) => (
                                    <div key={key} className="flex justify-between gap-6 text-xs">
                                        <span className="text-slate-400">{key === 'szymonRoom' ? 'Pokój Szymona' : key === 'kitchen' ? 'Kuchnia' : key === 'bathroom' ? 'Łazienka' : 'Przedpokój'}</span>
                                        <span className={`font-bold tabular-nums ${room.total >= 50 ? 'text-sage' : 'text-red-400'}`}>{room.total || 0}%</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* RIGHT: Trust + Actions */}
                    <div className="flex items-center gap-3">
                        {/* Trust Michał */}
                        <div
                            className="flex items-center gap-1.5 relative"
                            onMouseEnter={() => setTrustHover('michal')}
                            onMouseLeave={() => setTrustHover(null)}
                        >
                            <span className="text-sm" title="Michał">🧑‍💼</span>
                            <div className="w-16 h-2 bg-slate-800 rounded-full overflow-hidden">
                                <motion.div
                                    className={`h-full ${TRUST_COLOR(trust.michal)} rounded-full`}
                                    animate={{ width: `${trust.michal}%` }}
                                    transition={{ duration: 0.3 }}
                                />
                            </div>
                            <span className="text-[10px] text-slate-500 w-5 text-right tabular-nums">{trust.michal}</span>
                            <AnimatePresence>
                                {trustHover === 'michal' && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 4 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0 }}
                                        className="absolute top-full right-0 mt-1.5 bg-surface border border-[var(--border-subtle)] rounded-lg px-3 py-1.5 text-[11px] text-slate-400 whitespace-nowrap z-50 shadow-lg"
                                    >
                                        {TRUST_TOOLTIP.michal(trust.michal)}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* Trust Bartek */}
                        <div
                            className="flex items-center gap-1.5 relative"
                            onMouseEnter={() => setTrustHover('bartek')}
                            onMouseLeave={() => setTrustHover(null)}
                        >
                            <span className="text-sm" title="Bartek">🎸</span>
                            <div className="w-16 h-2 bg-slate-800 rounded-full overflow-hidden">
                                <motion.div
                                    className={`h-full ${TRUST_COLOR(trust.bartek)} rounded-full`}
                                    animate={{ width: `${trust.bartek}%` }}
                                    transition={{ duration: 0.3 }}
                                />
                            </div>
                            <span className="text-[10px] text-slate-500 w-5 text-right tabular-nums">{trust.bartek}</span>
                            <AnimatePresence>
                                {trustHover === 'bartek' && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 4 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0 }}
                                        className="absolute top-full right-0 mt-1.5 bg-surface border border-[var(--border-subtle)] rounded-lg px-3 py-1.5 text-[11px] text-slate-400 whitespace-nowrap z-50 shadow-lg"
                                    >
                                        {TRUST_TOOLTIP.bartek(trust.bartek)}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* Divider */}
                        <div className="w-px h-8 bg-[var(--border-subtle)]" />

                        {/* Achievements */}
                        <motion.button
                            whileHover={{ scale: 1.08 }}
                            whileTap={{ scale: 0.92 }}
                            onClick={() => setShowAchievements(true)}
                            className="flex items-center gap-1.5 text-gold hover:text-gold/80 transition-colors"
                        >
                            <Trophy size={16} />
                            <span className="font-bold text-sm tabular-nums">{achievements.length}</span>
                        </motion.button>

                        {/* Map */}
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={onOpenMap}
                            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-sage/10 border border-sage/20 text-sage hover:bg-sage/20 transition-colors text-xs font-bold uppercase tracking-wide"
                        >
                            <MapIcon size={14} />
                            Mapa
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
                        className="fixed inset-0 z-[70] flex items-center justify-center p-8"
                        style={{ backgroundColor: 'rgba(15, 17, 23, 0.85)' }}
                    >
                        <motion.div
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 20 }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-surface border border-gold/20 rounded-2xl p-6 max-w-lg w-full shadow-2xl max-h-[80vh] overflow-y-auto grain"
                        >
                            <div className="flex items-center justify-between mb-5">
                                <div className="flex items-center gap-3">
                                    <Trophy className="text-gold" size={24} />
                                    <h2 className="text-heading text-white">Osiągnięcia</h2>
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
                                            className={`flex items-center gap-3 p-3 rounded-lg border transition-colors ${
                                                unlocked
                                                    ? 'bg-gold/10 border-gold/20'
                                                    : 'bg-deep/50 border-[var(--border-subtle)]'
                                            }`}
                                        >
                                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-lg shrink-0 ${
                                                unlocked
                                                    ? 'bg-gold/20 text-gold'
                                                    : 'bg-elevated text-slate-600'
                                            }`}>
                                                {unlocked ? '🏆' : isHidden ? <Lock size={16} /> : '🔒'}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h3 className={`text-sm font-bold ${unlocked ? 'text-gold' : 'text-slate-500'}`}>
                                                    {isHidden ? '???' : ach.title}
                                                </h3>
                                                <p className={`text-caption ${unlocked ? 'text-gold/50' : ''}`}>
                                                    {isHidden ? 'Ukryte osiągnięcie' : ach.description}
                                                </p>
                                            </div>
                                            {unlocked && (
                                                <span className="text-caption text-gold/50 font-medium shrink-0">Zdobyte</span>
                                            )}
                                        </motion.div>
                                    )
                                })}
                            </div>

                            <div className="mt-4 text-center">
                                <span className="text-caption">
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
