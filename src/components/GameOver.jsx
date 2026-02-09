import React from 'react'
import { motion } from 'framer-motion'
import { useGameStore } from '../store/useGameStore'
import { RotateCcw, Home } from 'lucide-react'

const GameOver = ({ message }) => {
    const { resetGame, setGameState, stats } = useGameStore()

    const handleRetry = () => {
        resetGame()
        setGameState('START')
    }

    const gameOverMessages = {
        trash: {
            title: "THE WOREK... WAS FORGOTTEN",
            subtitle: "Klasyczny Latarnik. Śmieci wyrzucone, worek zapomniany.",
            emoji: "🗑️"
        },
        dishes: {
            title: "NACZYNIA CZEKAJĄ",
            subtitle: "Współlokatorzy znaleźli Twoje naczynia. Zaufanie spadło.",
            emoji: "🍽️"
        },
        xddd: {
            title: "XDDD NIE JEST ODPOWIEDZIĄ",
            subtitle: "Nigdy nie było. Nigdy nie będzie.",
            emoji: "😤"
        },
        escape: {
            title: "NIE TYM RAZEM, LATARNIK",
            subtitle: "Próba ucieczki nie powiodła się. Duch współlokatora blokuje drzwi.",
            emoji: "👻"
        },
        default: {
            title: "KONIEC GRY",
            subtitle: message || "Sprzątanie przerosło Twoje możliwości.",
            emoji: "💀"
        }
    }

    // Determine which message to show based on the message prop
    let msgType = 'default'
    if (message?.includes('worek') || message?.includes('Worek')) msgType = 'trash'
    else if (message?.includes('naczyni')) msgType = 'dishes'
    else if (message?.includes('XDDD')) msgType = 'xddd'
    else if (message?.includes('Wyszedł') || message?.includes('ucieczk')) msgType = 'escape'

    const content = gameOverMessages[msgType]

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-[500] bg-slate-950/95 backdrop-blur-xl flex items-center justify-center p-8"
        >
            <motion.div
                initial={{ scale: 0.8, y: 50 }}
                animate={{ scale: 1, y: 0 }}
                transition={{ type: 'spring', damping: 15 }}
                className="text-center max-w-md"
            >
                {/* Emoji */}
                <motion.div
                    animate={{
                        y: [0, -10, 0],
                        rotate: [0, -5, 5, 0]
                    }}
                    transition={{
                        duration: 2,
                        repeat: Infinity,
                        repeatType: 'loop'
                    }}
                    className="text-8xl mb-6"
                >
                    {content.emoji}
                </motion.div>

                {/* Title */}
                <h2 className="text-4xl md:text-5xl font-black italic text-red-500 mb-4 tracking-tighter uppercase">
                    {content.title}
                </h2>

                {/* Subtitle */}
                <p className="text-slate-400 font-medium mb-8 text-lg">
                    {content.subtitle}
                </p>

                {/* Stats */}
                {stats && (
                    <div className="bg-slate-900/50 rounded-xl p-4 mb-8 text-left">
                        <h3 className="text-xs uppercase tracking-widest text-slate-500 mb-2">Statystyki tej sesji</h3>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                            <div className="text-slate-400">Próby ucieczki:</div>
                            <div className="text-white font-bold">{stats.escapeAttempts || 0}</div>
                            <div className="text-slate-400">Odpowiedzi "XDDD":</div>
                            <div className="text-white font-bold">{stats.xdddCount || 0}</div>
                            <div className="text-slate-400">Game Overy:</div>
                            <div className="text-red-400 font-bold">{(stats.gameOvers || 0) + 1}</div>
                        </div>
                    </div>
                )}

                {/* Buttons */}
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={handleRetry}
                        className="px-8 py-4 bg-red-500 hover:bg-red-400 text-white font-black rounded-2xl transition-all uppercase tracking-widest flex items-center justify-center gap-2"
                    >
                        <RotateCcw size={20} />
                        Spróbuj ponownie
                    </motion.button>

                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => {
                            handleRetry()
                        }}
                        className="px-8 py-4 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-2xl transition-all flex items-center justify-center gap-2"
                    >
                        <Home size={20} />
                        Menu główne
                    </motion.button>
                </div>

                {/* Michał Quote */}
                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1 }}
                    className="mt-8 text-slate-600 text-sm italic"
                >
                    "NO KURWA POMYŚL CO SIĘ ROBI WTEDY CAŁY PROCES" — Michał
                </motion.p>
            </motion.div>
        </motion.div>
    )
}

export default GameOver
