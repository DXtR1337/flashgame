import { useState } from 'react'
import { useGameStore } from '../store/useGameStore'
import { motion } from 'framer-motion'
import { User, Play } from 'lucide-react'

const TUTORIAL_ITEMS = [
    { icon: '🧹', title: 'Narzędzia', desc: 'Klawisze 1-6 wybierają narzędzie. Każde zadanie wymaga odpowiedniego.', accent: 'border-l-gold' },
    { icon: '🌿', title: 'Przerwy', desc: 'Szymon potrzebuje przerw. Idź do okna gdy meter spada.', accent: 'border-l-sage' },
    { icon: '🎮', title: 'Mini-gry', desc: 'Szorowanie, zamiatanie, sortowanie — każde zadanie to wyzwanie.', accent: 'border-l-steel' },
    { icon: '💬', title: 'Dialogi', desc: 'Michał komentuje. Bartek milczy. Szymon narzeka. Jak w życiu.', accent: 'border-l-red-400' },
    { icon: '🥚', title: 'Sekrety', desc: 'Klikaj w meble. Szukaj skarpetek. Badaj. Nie wszystko jest takie jak wygląda.', accent: 'border-l-purple-400' },
]

const FLOAT_EMOJIS = ['🧹', '🧽', '🪣', '🧴', '🗑️', '🧦', '🍕', '🎮', '☕', '🪰']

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
        <div className="relative flex flex-col items-center justify-center p-8 text-center max-w-2xl mx-auto grain overflow-hidden">
            {/* Floating emoji background */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden -z-10">
                {FLOAT_EMOJIS.map((emoji, i) => (
                    <motion.div
                        key={i}
                        className="absolute text-2xl opacity-[0.06]"
                        initial={{
                            x: `${10 + (i * 9) % 80}%`,
                            y: '110%',
                        }}
                        animate={{
                            y: '-10%',
                            rotate: [0, 360],
                        }}
                        transition={{
                            duration: 15 + i * 2,
                            repeat: Infinity,
                            delay: i * 1.3,
                            ease: 'linear',
                        }}
                    >
                        {emoji}
                    </motion.div>
                ))}
            </div>

            <motion.div
                initial={{ y: -30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="mb-8"
            >
                <div className="text-5xl mb-4">🧹</div>
                <h1 className="font-pixel text-4xl text-gold drop-shadow-[0_0_20px_rgba(232,168,56,0.3)] mb-3">
                    LATARNIK
                </h1>
                <h2 className="font-pixel text-lg text-slate-400 mb-1">SIMULATOR 2026</h2>
                <p className="text-body text-slate-500 italic">Droga do Czystości</p>
                <div className="mt-3 text-caption p-2 bg-surface/80 rounded-lg border border-[var(--border-subtle)] italic">
                    Dedykowane Szymonowi "Latarnikowi" Prokopiukowi, na podstawie wydarzeń prawdziwych.
                </div>
            </motion.div>

            {/* Tutorial — always visible */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="w-full max-w-md mb-8"
            >
                <div className="grid grid-cols-2 gap-2">
                    {TUTORIAL_ITEMS.map((item, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.3 + i * 0.1 }}
                            className={`bg-elevated/90 border border-[var(--border-subtle)] border-l-4 ${item.accent} rounded-lg p-3 text-left ${i === 4 ? 'col-span-2' : ''}`}
                        >
                            <div className="flex items-center gap-2 mb-1">
                                <span className="text-lg">{item.icon}</span>
                                <span className="text-label text-white/90">{item.title}</span>
                            </div>
                            <p className="text-caption leading-snug">{item.desc}</p>
                        </motion.div>
                    ))}
                </div>
            </motion.div>

            {/* Avatar Upload */}
            <div className="mb-8 w-full max-w-sm">
                <label className="text-label mb-3 block">
                    Twój Avatar
                </label>
                <div className="relative group cursor-pointer">
                    <div className="w-24 h-24 mx-auto rounded-full border-2 border-[var(--border-subtle)] bg-surface flex items-center justify-center overflow-hidden transition-all group-hover:border-gold/50">
                        {preview ? (
                            <img src={preview} alt="Profile" className="w-full h-full object-cover" />
                        ) : (
                            <User className="w-10 h-10 text-slate-600 group-hover:text-gold/60" />
                        )}
                        <input
                            type="file"
                            onChange={handleAvatarUpload}
                            className="absolute inset-0 opacity-0 cursor-pointer"
                            accept="image/*"
                        />
                    </div>
                    {!preview && <p className="mt-2 text-caption text-center">Kliknij, aby wgrać zdjęcie</p>}
                </div>
            </div>

            {/* Start Button */}
            <motion.button
                onClick={() => setGameState('PLAYING')}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="flex items-center justify-center gap-3 bg-gold hover:bg-gold/90 px-12 py-4 rounded-xl font-pixel text-xl text-deep transition-colors shadow-lg"
            >
                <Play className="fill-current" size={22} />
                START
            </motion.button>

            {/* Version */}
            <p className="mt-6 text-[10px] text-slate-600 tracking-wider">Wersja 2026.02</p>
        </div>
    )
}

export default StartScreen
