import React, { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useGameStore } from '../store/useGameStore'
import { Zap, Wind, Target, Shield } from 'lucide-react'

const FlyCombat = ({ mission, onComplete }) => {
    const { addXp, addDialog, killFlies, addTrap, incrementStat } = useGameStore()

    const [wave, setWave] = useState(1)
    const [flies, setFlies] = useState([])
    const [killed, setKilled] = useState(0)
    const [traps, setTraps] = useState([])
    const [vacuumActive, setVacuumActive] = useState(false)
    const [vacuumCooldown, setVacuumCooldown] = useState(0)
    const [gamePhase, setGamePhase] = useState('intro') // intro, combat, victory

    const waves = mission?.waves || [
        { wave: 1, flies: 20, description: "Łatwe cele" },
        { wave: 2, flies: 30, description: "Omijają pułapki" },
        { wave: 3, flies: 50, description: "BOSS WAVE" }
    ]

    const currentWave = waves[wave - 1]

    // Spawn flies for current wave
    useEffect(() => {
        if (gamePhase === 'combat' && currentWave) {
            const newFlies = []
            for (let i = 0; i < currentWave.flies; i++) {
                newFlies.push({
                    id: `fly-${wave}-${i}`,
                    x: Math.random() * 80 + 10,
                    y: Math.random() * 60 + 20,
                    speed: 0.5 + Math.random() * 1.5,
                    alive: true
                })
            }
            setFlies(newFlies)
        }
    }, [wave, gamePhase])

    // Fly movement
    useEffect(() => {
        if (gamePhase !== 'combat') return

        const interval = setInterval(() => {
            setFlies(prev => prev.map(fly => {
                if (!fly.alive) return fly

                // Check if caught by trap
                const caughtByTrap = traps.some(trap => {
                    const dist = Math.hypot(fly.x - trap.x, fly.y - trap.y)
                    return dist < 15 && Math.random() < trap.effectiveness
                })

                if (caughtByTrap) {
                    return { ...fly, alive: false }
                }

                // Random movement
                return {
                    ...fly,
                    x: Math.max(5, Math.min(95, fly.x + (Math.random() - 0.5) * fly.speed * 3)),
                    y: Math.max(10, Math.min(85, fly.y + (Math.random() - 0.5) * fly.speed * 3))
                }
            }))
        }, 100)

        return () => clearInterval(interval)
    }, [gamePhase, traps])

    // Check wave completion
    useEffect(() => {
        const aliveFlies = flies.filter(f => f.alive)
        if (gamePhase === 'combat' && flies.length > 0 && aliveFlies.length === 0) {
            if (wave >= waves.length) {
                setGamePhase('victory')
                addDialog("EKSTERMINACJA ZAKOŃCZONA. Muszki pokonane.", "System")
                setTimeout(onComplete, 2000)
            } else {
                addDialog(`Fala ${wave} ukończona! Przygotuj się na następną...`, "System")
                setTimeout(() => setWave(wave + 1), 1500)
            }
        }
    }, [flies, wave, gamePhase])

    // Vacuum cooldown
    useEffect(() => {
        if (vacuumCooldown > 0) {
            const timer = setTimeout(() => setVacuumCooldown(vacuumCooldown - 1), 1000)
            return () => clearTimeout(timer)
        }
    }, [vacuumCooldown])

    const handleFlyClick = (flyId) => {
        setFlies(prev => prev.map(f =>
            f.id === flyId ? { ...f, alive: false } : f
        ))
        setKilled(k => k + 1)
        addXp(2)
        killFlies(1)
    }

    const placeTrap = (type) => {
        const trap = {
            id: `trap-${Date.now()}`,
            type,
            x: 30 + Math.random() * 40,
            y: 30 + Math.random() * 40,
            effectiveness: type === 'vinegar' ? 0.3 : type === 'banana' ? 0.5 : 0.2
        }
        setTraps(prev => [...prev, trap])
        addTrap(trap)
        addXp(10)
        addDialog(`Pułapka ${type} postawiona!`, "Szymon")
    }

    const activateVacuum = () => {
        if (vacuumCooldown > 0) return

        setVacuumActive(true)
        addDialog("ODKURZACZ AKTYWOWANY!", "System")

        // Kill many flies
        setFlies(prev => {
            let killCount = 0
            return prev.map(f => {
                if (f.alive && Math.random() < 0.4 && killCount < 15) {
                    killCount++
                    return { ...f, alive: false }
                }
                return f
            })
        })

        setKilled(k => k + 15)
        killFlies(15)
        addXp(30)

        setTimeout(() => setVacuumActive(false), 2000)
        setVacuumCooldown(10)
    }

    if (gamePhase === 'intro') {
        return (
            <div className="fixed inset-0 z-50 bg-slate-950 flex items-center justify-center">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center"
                >
                    <h1 className="text-4xl font-black text-red-500 mb-4">POLOWANIE</h1>
                    <p className="text-slate-400 mb-8">Kliknij muszki aby je zabić. Stawiaj pułapki. Użyj odkurzacza!</p>
                    <button
                        onClick={() => {
                            setGamePhase('combat')
                        }}
                        className="px-8 py-4 bg-red-500 hover:bg-red-400 text-white font-black rounded-2xl uppercase tracking-widest"
                    >
                        ROZPOCZNIJ POLOWANIE
                    </button>
                </motion.div>
            </div>
        )
    }

    if (gamePhase === 'victory') {
        return (
            <div className="fixed inset-0 z-50 bg-slate-950 flex items-center justify-center">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center"
                >
                    <h1 className="text-4xl font-black text-emerald-500 mb-4">ZWYCIĘSTWO!</h1>
                    <p className="text-slate-400 mb-2">Muszki zabite: {killed}</p>
                    <p className="text-slate-400 mb-8">Pułapki użyte: {traps.length}</p>
                </motion.div>
            </div>
        )
    }

    const aliveCount = flies.filter(f => f.alive).length

    return (
        <div className="fixed inset-0 z-50 bg-slate-950 overflow-hidden">
            {/* HUD */}
            <div className="absolute top-4 left-4 right-4 flex justify-between items-center z-50">
                <div className="bg-slate-900/90 backdrop-blur px-4 py-2 rounded-xl border border-slate-700">
                    <span className="text-red-400 font-bold">FALA {wave}/{waves.length}</span>
                    <span className="text-slate-500 ml-4">{currentWave?.description}</span>
                </div>
                <div className="bg-slate-900/90 backdrop-blur px-4 py-2 rounded-xl border border-red-500/50">
                    <span className="text-white font-bold">🪰 {aliveCount}</span>
                    <span className="text-slate-500 mx-2">|</span>
                    <span className="text-emerald-400">💀 {killed}</span>
                </div>
            </div>

            {/* Combat Area */}
            <div className="absolute inset-0 pt-16 pb-24">
                {/* Traps */}
                {traps.map(trap => (
                    <motion.div
                        key={trap.id}
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute w-12 h-12 bg-amber-500/20 border-2 border-amber-500 rounded-full flex items-center justify-center"
                        style={{ left: `${trap.x}%`, top: `${trap.y}%` }}
                    >
                        <Target size={20} className="text-amber-400" />
                    </motion.div>
                ))}

                {/* Flies */}
                <AnimatePresence>
                    {flies.filter(f => f.alive).map(fly => (
                        <motion.button
                            key={fly.id}
                            initial={{ opacity: 0, scale: 0 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 2, rotate: 180 }}
                            onClick={() => handleFlyClick(fly.id)}
                            className="absolute text-2xl cursor-pointer hover:scale-150 transition-transform"
                            style={{
                                left: `${fly.x}%`,
                                top: `${fly.y}%`,
                                transform: 'translate(-50%, -50%)'
                            }}
                        >
                            🪰
                        </motion.button>
                    ))}
                </AnimatePresence>

                {/* Vacuum Effect */}
                {vacuumActive && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-blue-500/10 flex items-center justify-center"
                    >
                        <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 0.5, repeat: Infinity, ease: 'linear' }}
                            className="text-8xl"
                        >
                            🌀
                        </motion.div>
                    </motion.div>
                )}
            </div>

            {/* Controls */}
            <div className="absolute bottom-4 left-4 right-4 flex justify-center gap-4">
                <button
                    onClick={() => placeTrap('vinegar')}
                    className="px-4 py-3 bg-amber-500/20 border border-amber-500 rounded-xl flex items-center gap-2 hover:bg-amber-500/30"
                >
                    <Zap size={20} className="text-amber-400" />
                    <span className="text-amber-300 font-bold">Pułapka Ocet</span>
                </button>
                <button
                    onClick={() => placeTrap('banana')}
                    className="px-4 py-3 bg-yellow-500/20 border border-yellow-500 rounded-xl flex items-center gap-2 hover:bg-yellow-500/30"
                >
                    <Target size={20} className="text-yellow-400" />
                    <span className="text-yellow-300 font-bold">Pułapka Banan</span>
                </button>
                <button
                    onClick={activateVacuum}
                    disabled={vacuumCooldown > 0}
                    className={`px-6 py-3 rounded-xl flex items-center gap-2 font-bold
                        ${vacuumCooldown > 0
                            ? 'bg-slate-800 border border-slate-700 text-slate-600'
                            : 'bg-blue-500/20 border border-blue-500 text-blue-300 hover:bg-blue-500/30'
                        }`}
                >
                    <Wind size={20} />
                    {vacuumCooldown > 0 ? `(${vacuumCooldown}s)` : '⚡ ODKURZACZ'}
                </button>
            </div>
        </div>
    )
}

export default FlyCombat
