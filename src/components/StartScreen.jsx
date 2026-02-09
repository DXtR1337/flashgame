import React, { useState } from 'react'
import { useGameStore } from '../store/useGameStore'
import { motion } from 'framer-motion'
import { Trash2, User, Play, Wrench, Wind, Gamepad2, MessageCircle } from 'lucide-react'

const TUTORIAL_ITEMS = [
    { icon: '🧹', title: 'Narzędzia', desc: 'Klawisze 1-6 wybierają narzędzie. Każde zadanie wymaga odpowiedniego.' },
    { icon: '🌿', title: 'Przerwy', desc: 'Szymon potrzebuje przerw. Idź do okna gdy meter spada.' },
    { icon: '🎮', title: 'Mini-gry', desc: 'Szorowanie, zamiatanie, sortowanie — każde zadanie to wyzwanie.' },
    { icon: '💬', title: 'Dialogi', desc: 'Michał komentuje. Bartek milczy. Szymon narzeka. Jak w życiu.' },
]

const StartScreen = () => {
    const { setGameState, setAvatar, setUsername } = useGameStore()
    const [preview, setPreview] = useState(null)

    const handleAvatarUpload = (e) => {
        const file = e.target.files[0]
        if (file) {
            const reader = new FileReader()
            reader.onloadend = () => {
                setPreview(reader.result)
                setAvatar(reader.result)
            }
            reader.readAsDataURL(file)
        }
    }

    return (
        <div className="flex flex-col items-center justify-center p-8 text-center max-w-2xl mx-auto">
            <motion.div
                initial={{ y: -50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="mb-6"
            >
                <div className="relative inline-block">
                    <Trash2 className="w-20 h-20 text-slate-400 mb-3 mx-auto" />
                    <div className="absolute top-0 right-0 text-3xl animate-bounce">🙁</div>
                </div>
                <h1 className="text-5xl font-black bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent mb-2">
                    LATARNIK SIMULATOR 2026
                </h1>
                <p className="text-xl text-slate-400 font-medium">Droga do Czystości</p>
                <div className="mt-3 text-xs text-slate-500 italic p-2 bg-slate-900/50 rounded-lg">
                    Dedykowane Szymonowi "Latarnikowi" Prokopiukowi, na podstawie wydarzeń prawdziwych.
                </div>
            </motion.div>

            {/* Tutorial — always visible */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="w-full max-w-md mb-6"
            >
                <div className="grid grid-cols-2 gap-2">
                    {TUTORIAL_ITEMS.map((item, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.3 + i * 0.1 }}
                            className="bg-slate-800/80 border border-slate-700/50 rounded-xl p-3 text-left"
                        >
                            <div className="flex items-center gap-2 mb-1">
                                <span className="text-xl">{item.icon}</span>
                                <span className="text-xs font-black text-white uppercase tracking-wider">{item.title}</span>
                            </div>
                            <p className="text-[10px] text-slate-400 leading-snug">{item.desc}</p>
                        </motion.div>
                    ))}
                </div>
            </motion.div>

            {/* Avatar Upload */}
            <div className="mb-6 w-full max-w-sm">
                <label className="block text-sm font-bold text-slate-300 mb-3 uppercase tracking-widest">
                    TWÓJ AVATAR
                </label>
                <div className="relative group cursor-pointer">
                    <div className="w-28 h-28 mx-auto rounded-full border-4 border-slate-700 bg-slate-800 flex items-center justify-center overflow-hidden transition-all group-hover:border-emerald-500">
                        {preview ? (
                            <img src={preview} alt="Profile" className="w-full h-full object-cover" />
                        ) : (
                            <User className="w-12 h-12 text-slate-600 group-hover:text-emerald-500" />
                        )}
                        <input
                            type="file"
                            onChange={handleAvatarUpload}
                            className="absolute inset-0 opacity-0 cursor-pointer"
                            accept="image/*"
                        />
                    </div>
                    {!preview && <p className="mt-2 text-xs text-slate-500">Kliknij, aby wgrać zdjęcie</p>}
                </div>
            </div>

            {/* Start Button — big, pulsing amber */}
            <motion.button
                onClick={() => setGameState('PLAYING')}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="relative group w-full max-w-xs"
            >
                <div className="absolute inset-0 bg-amber-500/20 rounded-2xl blur-xl animate-pulse" />
                <div className="relative flex items-center justify-center gap-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 py-5 rounded-2xl font-black text-2xl text-slate-950 transition-all shadow-[0_0_30px_rgba(245,158,11,0.3)] border-2 border-amber-400/50">
                    <Play className="fill-current" size={28} />
                    ROZPOCZNIJ
                </div>
            </motion.button>
        </div>
    )
}

export default StartScreen
