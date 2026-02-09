import React, { useState, useEffect, useCallback, useRef } from 'react'
import { motion } from 'framer-motion'
import { Zap, AlertTriangle } from 'lucide-react'

const EMOJIS = ['🧼', '🧹', '🧽', '🪣', '🧴']

const QTEMiniGame = ({ onComplete, difficulty = 1 }) => {
    const [targetPos, setTargetPos] = useState({ x: 50, y: 50 })
    const [score, setScore] = useState(0)
    const [misses, setMisses] = useState(0)
    const [timeLeft, setTimeLeft] = useState(8)
    const [gameState, setGameState] = useState('READY')
    const [emoji, setEmoji] = useState('🧼')
    const moveTimer = useRef(null)

    const moveInterval = Math.max(600, 1400 - difficulty * 200 - score * 80)

    const generateTarget = useCallback(() => {
        setTargetPos({
            x: 10 + Math.random() * 75,
            y: 10 + Math.random() * 70
        })
        setEmoji(EMOJIS[Math.floor(Math.random() * EMOJIS.length)])
    }, [])

    // Target escapes to a new position periodically
    useEffect(() => {
        if (gameState !== 'PLAYING') return
        moveTimer.current = setInterval(() => {
            setMisses(prev => prev + 1)
            generateTarget()
        }, moveInterval)
        return () => clearInterval(moveTimer.current)
    }, [gameState, moveInterval, generateTarget])

    // Countdown timer
    useEffect(() => {
        if (gameState !== 'PLAYING') return
        if (timeLeft <= 0) {
            setGameState('FAIL')
            setTimeout(() => {
                setScore(0)
                setMisses(0)
                setTimeLeft(8)
                setGameState('READY')
            }, 1500)
            return
        }
        const timer = setInterval(() => setTimeLeft(prev => Math.max(0, prev - 0.1)), 100)
        return () => clearInterval(timer)
    }, [gameState, timeLeft])

    const handleTargetClick = () => {
        if (gameState !== 'PLAYING') return
        const newScore = score + 1
        setScore(newScore)

        // Reset move timer so it doesn't immediately jump after click
        clearInterval(moveTimer.current)

        if (newScore >= 5) {
            setGameState('WIN')
            setTimeout(onComplete, 800)
        } else {
            generateTarget()
        }
    }

    const handleAreaMiss = (e) => {
        if (gameState !== 'PLAYING') return
        if (e.target === e.currentTarget) {
            setMisses(prev => prev + 1)
        }
    }

    return (
        <div className="flex flex-col items-center gap-4 p-8 bg-slate-900/95 backdrop-blur-2xl rounded-[3rem] border-4 border-slate-700 shadow-2xl max-w-md w-full h-[420px] select-none relative overflow-hidden">
            <div className="text-center z-10">
                <h2 className="text-xl font-black text-white uppercase tracking-tighter mb-1">
                    REFLEKS SZYMONA ⚡
                </h2>
                <p className="text-slate-400 text-xs">Kliknij uciekający przedmiot 5 razy!</p>
            </div>

            {gameState === 'READY' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/90 z-20">
                    <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => {
                            setGameState('PLAYING')
                            generateTarget()
                        }}
                        className="px-10 py-3 bg-amber-500 text-black font-black text-xl rounded-full shadow-lg"
                    >
                        START!
                    </motion.button>
                </div>
            )}

            {gameState === 'FAIL' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-red-950/90 z-20">
                    <AlertTriangle className="text-red-500 mb-2" size={48} />
                    <h2 className="text-2xl font-black text-white uppercase">ZA WOLNO!</h2>
                    <p className="text-red-300 text-sm mt-1">Jeszcze raz...</p>
                </div>
            )}

            {gameState === 'WIN' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-emerald-950/90 z-20">
                    <Zap className="text-emerald-400 mb-2" size={48} />
                    <h2 className="text-2xl font-black text-white uppercase">ZŁAPANE!</h2>
                </div>
            )}

            {/* Game Area */}
            <div
                onClick={handleAreaMiss}
                className="flex-1 w-full rounded-2xl bg-slate-950/50 border-2 border-slate-800 relative overflow-hidden cursor-crosshair"
            >
                {gameState === 'PLAYING' && (
                    <motion.button
                        key={`target-${score}-${misses}`}
                        initial={{ scale: 0, rotate: -30 }}
                        animate={{ scale: [1, 1.05, 1], rotate: 0 }}
                        transition={{ scale: { repeat: Infinity, duration: 0.6 } }}
                        onClick={(e) => {
                            e.stopPropagation()
                            handleTargetClick()
                        }}
                        className="absolute w-16 h-16 bg-white rounded-2xl border-4 border-slate-200 shadow-xl flex items-center justify-center text-3xl cursor-pointer hover:scale-110 active:scale-90 transition-transform"
                        style={{
                            left: `${targetPos.x}%`,
                            top: `${targetPos.y}%`,
                            transform: 'translate(-50%, -50%)'
                        }}
                    >
                        {emoji}
                    </motion.button>
                )}
            </div>

            {/* Stats */}
            <div className="w-full flex justify-between items-center text-white font-black uppercase text-xs">
                <div className="flex items-center gap-2">
                    <div className="w-20 h-2 bg-slate-800 rounded-full overflow-hidden">
                        <motion.div
                            className="h-full bg-amber-500 rounded-full"
                            animate={{ width: `${(score / 5) * 100}%` }}
                        />
                    </div>
                    <span>{score}/5</span>
                </div>
                <div className={timeLeft < 2 ? 'text-red-500 animate-pulse' : 'text-slate-400'}>
                    {timeLeft.toFixed(1)}s
                </div>
            </div>
        </div>
    )
}

export default QTEMiniGame
