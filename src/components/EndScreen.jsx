import React, { useEffect } from 'react'
import { useGameStore } from '../store/useGameStore'
import { motion } from 'framer-motion'
import { Award, Printer, RotateCcw, Share2, CheckCircle2 } from 'lucide-react'
import confetti from 'canvas-confetti'

const EndScreen = () => {
    const { username, achievements, stats, trust, resetGame } = useGameStore()

    // Aggregate trust
    const avgTrust = (trust.michal + trust.bartek) / 2

    // Determine Ending Type
    let endingType = 'neutral'
    if (avgTrust >= 80) endingType = 'good'
    else if (avgTrust < 40) endingType = 'bad'

    const endingContent = {
        good: {
            title: "POZIOM CZYSTOŚCI: PERFEKCJA",
            subtitle: "Współlokatorzy są w szoku. Michał kupił pizzę. Czynsz nie wzrósł.",
            color: "text-emerald-400",
            emoji: "🍕",
            certTitle: "Certyfikat Wybitnego Latarnika"
        },
        neutral: {
            title: "POZIOM CZYSTOŚCI: AKCEPTOWALNY",
            subtitle: "Przeżyłeś. Mieszkanie wygląda lepiej, ale Michał nadal trzyma białą rękawiczkę w pogotowiu.",
            color: "text-amber-400",
            emoji: "🧹",
            certTitle: "Certyfikat Poprawnego Współżycia"
        },
        bad: {
            title: "POZIOM CZYSTOŚCI: DRAMAT",
            subtitle: "Sprzątanie profesjonalne kosztowało 350 PLN. Szymon śpi na balkonie dopóki nie wywietrzeje.",
            color: "text-red-400",
            emoji: "🏚️",
            certTitle: "Certyfikat Ostatniej Szansy"
        }
    }

    const content = endingContent[endingType]

    useEffect(() => {
        const duration = 5 * 1000
        const animationEnd = Date.now() + duration
        const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 }

        const randomInRange = (min, max) => Math.random() * (max - min) + min

        const interval = setInterval(() => {
            const timeLeft = animationEnd - Date.now()

            if (timeLeft <= 0) {
                return clearInterval(interval)
            }

            const particleCount = 50 * (timeLeft / duration)
            confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } })
            confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } })
        }, 250)

        return () => clearInterval(interval)
    }, [])

    return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 py-20 overflow-y-auto">
            <div className="max-w-4xl w-full">
                <motion.div
                    initial={{ y: 50, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="text-center mb-12"
                >
                    <div className="inline-block p-6 bg-slate-900 border-2 border-slate-800 rounded-3xl mb-6 shadow-2xl">
                        <motion.span
                            animate={{ scale: [1, 1.2, 1] }}
                            transition={{ duration: 2, repeat: Infinity }}
                            className="text-7xl block"
                        >
                            {content.emoji}
                        </motion.span>
                    </div>
                    <h1 className={`text-5xl font-black mb-4 italic uppercase tracking-tighter ${content.color}`}>
                        {content.title}
                    </h1>
                    <p className="text-xl text-slate-400 max-w-2xl mx-auto font-medium leading-relaxed">
                        {content.subtitle}
                    </p>
                </motion.div>

                {/* The Certificate */}
                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="bg-[#FFF8F0] text-slate-950 p-12 rounded-[40px] shadow-2xl relative overflow-hidden border-[16px] border-slate-900 mx-auto max-w-3xl"
                >
                    {/* Certificate Deco */}
                    <div className={`absolute top-0 left-0 w-full h-6 ${endingType === 'good' ? 'bg-emerald-500' : endingType === 'bad' ? 'bg-red-500' : 'bg-amber-500'}`} />

                    <div className="relative z-10 text-center border-[6px] border-slate-900/5 p-10 rounded-3xl">
                        <div className="mb-8">
                            <h2 className="text-4xl font-serif font-black uppercase tracking-[0.2em] text-slate-900 mb-2">
                                Świadectwo
                            </h2>
                            <div className="h-0.5 w-64 bg-slate-900 mx-auto" />
                            <p className="text-xs uppercase font-black tracking-widest text-slate-400 mt-2">{content.certTitle}</p>
                        </div>

                        <p className="text-xl font-serif italic text-slate-600 mb-2">Niniejszym zaświadczamy, że</p>
                        <h3 className="text-6xl font-black mb-8 text-slate-900 uppercase underline decoration-emerald-500 decoration-8 underline-offset-8 leading-tight">
                            {username || 'SZYMON'}
                        </h3>

                        <p className="max-w-xl mx-auto text-lg leading-relaxed text-slate-700 mb-12 font-medium">
                            ukończył misję <span className="text-slate-900 font-black">Latarnik 2026</span> z wynikiem <span className="font-extrabold">{avgTrust}% zaufania</span>.
                            Wykazał się determinacją w walce z muszkami oraz znikomą (choć zauważalną) chęcią do utrzymania ładu.
                        </p>

                        <div className="flex justify-between items-end mt-12 px-8">
                            <div className="text-center">
                                <div className="text-2xl mb-1">😤</div>
                                <div className="w-32 h-px bg-slate-300 mb-1" />
                                <p className="text-[10px] uppercase font-black text-slate-400 tracking-tighter">Michał</p>
                            </div>

                            <div className="relative">
                                <Award size={64} className={endingType === 'good' ? 'text-amber-500' : 'text-slate-300'} />
                                {endingType === 'good' && (
                                    <motion.div
                                        animate={{ scale: [1, 1.5, 1], opacity: [0, 0.5, 0] }}
                                        transition={{ duration: 2, repeat: Infinity }}
                                        className="absolute inset-0 bg-amber-400 rounded-full blur-xl"
                                    />
                                )}
                            </div>

                            <div className="text-center">
                                <div className="text-2xl mb-1">😐</div>
                                <div className="w-32 h-px bg-slate-300 mb-1" />
                                <p className="text-[10px] uppercase font-black text-slate-400 tracking-tighter">Bartek</p>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Final Stats Summary */}
                <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-slate-900/50 p-6 rounded-3xl border border-white/5 text-center">
                        <div className="text-[10px] uppercase font-black text-slate-500 tracking-widest mb-1">Przedmioty</div>
                        <div className="text-3xl font-black text-white">{stats.itemsCleaned}</div>
                    </div>
                    <div className="bg-slate-900/50 p-6 rounded-3xl border border-white/5 text-center">
                        <div className="text-[10px] uppercase font-black text-slate-500 tracking-widest mb-1">Combo Max</div>
                        <div className="text-3xl font-black text-amber-400">{stats.maxCombo}</div>
                    </div>
                    <div className="bg-slate-900/50 p-6 rounded-3xl border border-white/5 text-center">
                        <div className="text-[10px] uppercase font-black text-slate-500 tracking-widest mb-1">XDDD Count</div>
                        <div className="text-3xl font-black text-purple-400">{stats.xdddCount}</div>
                    </div>
                    <div className="bg-slate-900/50 p-6 rounded-3xl border border-white/5 text-center">
                        <div className="text-[10px] uppercase font-black text-slate-500 tracking-widest mb-1">Osiągnięcia</div>
                        <div className="text-3xl font-black text-emerald-400">{achievements.length}</div>
                    </div>
                </div>

                {/* Final Actions */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8 pointer-events-auto">
                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => {
                            window.print()
                        }}
                        className="flex items-center justify-center gap-3 bg-white text-slate-950 py-5 rounded-3xl font-black hover:bg-slate-100 transition-all uppercase tracking-tighter shadow-xl"
                    >
                        <Printer size={20} /> Wydrukuj
                    </motion.button>

                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => {
                            resetGame()
                        }}
                        className="flex items-center justify-center gap-3 bg-slate-800 text-white py-5 rounded-3xl font-black hover:bg-slate-700 transition-all uppercase tracking-tighter shadow-xl"
                    >
                        <RotateCcw size={20} /> Reset
                    </motion.button>

                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => {}}
                        className="flex items-center justify-center gap-3 bg-emerald-600 text-white py-5 rounded-3xl font-black hover:bg-emerald-500 transition-all uppercase tracking-tighter shadow-xl"
                    >
                        <Share2 size={20} /> Wyślij
                    </motion.button>
                </div>

                <p className="text-center text-slate-600 text-[10px] font-bold uppercase mt-12 tracking-[0.3em]">
                    Latarnik Simulator 2026 • Premium Edition
                </p>
            </div>
        </div>
    )
}

export default EndScreen
