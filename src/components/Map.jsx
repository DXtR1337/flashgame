import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useGameStore } from '../store/useGameStore'
import { Home, Refrigerator, Droplets, LayoutGrid, Star, MapPin } from 'lucide-react'

const Map = ({ isOpen, onClose }) => {
    const { roomStates, currentMissionId, completedMissions } = useGameStore()

    const rooms = [
        { id: 'kitchen', name: 'Kuchnia', icon: Refrigerator, x: 25, y: 30, w: 40, h: 40 },
        { id: 'bathroom', name: 'Łazienka', icon: Droplets, x: 70, y: 20, w: 25, h: 30 },
        { id: 'hallway', name: 'Przedpokój', icon: MapPin, x: 25, y: 75, w: 70, h: 20 },
        { id: 'szymonRoom', name: 'Pokój Szymona', icon: LayoutGrid, x: 70, y: 55, w: 25, h: 35 }
    ]

    const getCleanlinessColor = (total) => {
        if (total >= 100) return 'bg-emerald-500'
        if (total >= 70) return 'bg-green-500'
        if (total >= 40) return 'bg-yellow-500'
        return 'bg-red-500'
    }

    if (!isOpen) return null

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[100] flex items-center justify-center p-4"
                onClick={() => {
                    onClose()
                }}
            >
                <motion.div
                    initial={{ scale: 0.9, y: 20 }}
                    animate={{ scale: 1, y: 0 }}
                    className="relative w-full max-w-2xl aspect-[4/3] bg-slate-900 rounded-[2rem] border-4 border-slate-800 shadow-2xl p-8 overflow-hidden"
                    onClick={e => e.stopPropagation()}
                >
                    {/* Header */}
                    <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-3">
                            <Home className="text-emerald-400" size={32} />
                            <h2 className="text-3xl font-black text-white italic tracking-tighter uppercase">Mapa Mieszkania</h2>
                        </div>
                        <button onClick={() => {
                            onClose()
                        }} className="bg-slate-800 p-2 rounded-full text-slate-400 hover:text-white transition-colors">
                            <Star size={24} />
                        </button>
                    </div>

                    {/* House Layout Grid */}
                    <div className="relative w-full h-[70%] border-2 border-slate-800 rounded-xl bg-slate-950/50">
                        {rooms.map(room => {
                            const state = roomStates[room.id] || { total: 0 }
                            const colorClass = getCleanlinessColor(state.total)

                            return (
                                <motion.div
                                    key={room.id}
                                    whileHover={{ scale: 1.02 }}
                                    onClick={() => {}}
                                    className={`absolute rounded-xl border-2 border-white/10 flex flex-col items-center justify-center gap-2 transition-all cursor-pointer ${colorClass} bg-opacity-20 hover:bg-opacity-30`}
                                    style={{
                                        left: `${room.x}%`,
                                        top: `${room.y}%`,
                                        width: `${room.w}%`,
                                        height: `${room.h}%`,
                                        transform: 'translate(-50%, -50%)'
                                    }}
                                >
                                    <room.icon className="text-white/80" size={32} />
                                    <div className="text-center">
                                        <div className="text-[10px] font-black uppercase text-white/60 tracking-widest">{room.name}</div>
                                        <div className="text-xl font-black text-white">{state.total}%</div>
                                    </div>

                                    {/* Progress Bar Mini */}
                                    <div className="w-16 h-1.5 bg-black/30 rounded-full overflow-hidden mt-1">
                                        <div className={`h-full ${colorClass}`} style={{ width: `${state.total}%` }} />
                                    </div>
                                </motion.div>
                            )
                        })}
                    </div>

                    {/* Footer Info */}
                    <div className="mt-8 grid grid-cols-3 gap-4">
                        <div className="bg-slate-800/50 p-4 rounded-xl border border-white/5">
                            <div className="text-[10px] text-slate-500 font-bold uppercase mb-1">Status Ogólny</div>
                            <div className="text-xl font-black text-emerald-400">DOBRY</div>
                        </div>
                        <div className="bg-slate-800/50 p-4 rounded-xl border border-white/5">
                            <div className="text-[10px] text-slate-500 font-bold uppercase mb-1">Misje Ukończone</div>
                            <div className="text-xl font-black text-white">{completedMissions.length} / 15</div>
                        </div>
                        <div className="bg-slate-800/50 p-4 rounded-xl border border-white/5">
                            <div className="text-[10px] text-slate-500 font-bold uppercase mb-1">Zapach</div>
                            <div className="text-xl font-black text-blue-400 italic">MORZE</div>
                        </div>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    )
}

export default Map
