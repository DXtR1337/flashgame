import React, { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const WAVE_CONFIG = [
    { wave: 1, items: 5, fallSpeed: 2.0, label: "Fala 1: Rozgrzewka" },
    { wave: 2, items: 7, fallSpeed: 1.8, label: "Fala 2: Resztki obiadu" },
    { wave: 3, items: 9, fallSpeed: 1.6, label: "Fala 3: Obierki Szymona" },
    { wave: 4, items: 10, fallSpeed: 1.5, label: "Fala 4: Puszki po napojach" },
    { wave: 5, items: 12, fallSpeed: 1.3, label: "Fala 5: Papierki od cukierków" },
    { wave: 6, items: 14, fallSpeed: 1.2, label: "Fala 6: Opakowania po chipsach" },
    { wave: 7, items: 16, fallSpeed: 1.0, label: "Fala 7: 14 opakowań po jogurcie" },
    { wave: 8, items: 18, fallSpeed: 0.8, label: "Fala 8: BOSS — Worek Widmo" },
]

const EMOJIS = ['🍌', '📄', '🥫', '🍕', '🧃', '🫙', '📦', '🧻', '🍎']
const MAX_MISSES = 5
const WAVE_BREAK = 1500

const SurvivalMiniGame = ({ onComplete }) => {
    const [gamePhase, setGamePhase] = useState('intro') // intro, waveIntro, playing, gameOver, victory
    const [currentWave, setCurrentWave] = useState(0) // 0-indexed
    const [items, setItems] = useState([]) // active falling items
    const [caught, setCaught] = useState(0)
    const [missed, setMissed] = useState(0)
    const [bottomFlash, setBottomFlash] = useState(false)
    const [confetti, setConfetti] = useState([])

    const spawnTimerRef = useRef(null)
    const itemIdRef = useRef(0)
    const spawnedCountRef = useRef(0)
    const missedRef = useRef(0)
    const gamePhaseRef = useRef(gamePhase)

    // Keep refs in sync
    useEffect(() => {
        gamePhaseRef.current = gamePhase
    }, [gamePhase])

    useEffect(() => {
        missedRef.current = missed
    }, [missed])

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (spawnTimerRef.current) clearInterval(spawnTimerRef.current)
        }
    }, [])

    // Start game
    const startGame = useCallback(() => {
        setCaught(0)
        setMissed(0)
        missedRef.current = 0
        setCurrentWave(0)
        setItems([])
        setGamePhase('waveIntro')
    }, [])

    // Wave intro -> start playing after delay
    useEffect(() => {
        if (gamePhase !== 'waveIntro') return

        const timeout = setTimeout(() => {
            setGamePhase('playing')
        }, WAVE_BREAK)

        return () => clearTimeout(timeout)
    }, [gamePhase, currentWave])

    // Spawn items when playing
    useEffect(() => {
        if (gamePhase !== 'playing') return

        const wave = WAVE_CONFIG[currentWave]
        if (!wave) return

        spawnedCountRef.current = 0
        const spawnInterval = (wave.fallSpeed / wave.items) * 2 * 1000

        const spawnItem = () => {
            if (gamePhaseRef.current !== 'playing') return
            if (spawnedCountRef.current >= wave.items) {
                if (spawnTimerRef.current) {
                    clearInterval(spawnTimerRef.current)
                    spawnTimerRef.current = null
                }
                return
            }

            const id = ++itemIdRef.current
            const emoji = EMOJIS[Math.floor(Math.random() * EMOJIS.length)]
            const x = 5 + Math.random() * 90 // 5% to 95%

            const newItem = {
                id,
                emoji,
                x,
                fallSpeed: wave.fallSpeed,
                spawnTime: Date.now(),
                caught: false,
            }

            setItems(prev => [...prev, newItem])
            spawnedCountRef.current++
        }

        // Spawn first item immediately
        spawnItem()

        spawnTimerRef.current = setInterval(spawnItem, spawnInterval)

        return () => {
            if (spawnTimerRef.current) {
                clearInterval(spawnTimerRef.current)
                spawnTimerRef.current = null
            }
        }
    }, [gamePhase, currentWave])

    // Handle item reaching bottom (fall timeout)
    const handleItemFell = useCallback((itemId) => {
        if (gamePhaseRef.current !== 'playing') return

        setItems(prev => prev.filter(item => item.id !== itemId))

        setMissed(prev => {
            const newMissed = prev + 1
            missedRef.current = newMissed

            if (newMissed >= MAX_MISSES) {
                setGamePhase('gameOver')
            }
            return newMissed
        })

        // Red flash
        setBottomFlash(true)
        setTimeout(() => setBottomFlash(false), 300)
    }, [])

    // Handle click on item
    const handleCatchItem = useCallback((itemId) => {
        setItems(prev => {
            const item = prev.find(i => i.id === itemId)
            if (!item || item.caught) return prev
            return prev.map(i => i.id === itemId ? { ...i, caught: true } : i)
        })

        setCaught(prev => prev + 1)

        // Remove after pop animation
        setTimeout(() => {
            setItems(prev => prev.filter(i => i.id !== itemId))
        }, 300)
    }, [])

    // Check if wave is complete (all items spawned and cleared)
    useEffect(() => {
        if (gamePhase !== 'playing') return

        const wave = WAVE_CONFIG[currentWave]
        if (!wave) return

        // Check if all items for this wave have been spawned and resolved
        const allSpawned = spawnedCountRef.current >= wave.items
        const allResolved = items.length === 0 && allSpawned

        if (!allResolved) return

        // Small delay to let animations finish
        const timeout = setTimeout(() => {
            if (gamePhaseRef.current !== 'playing') return

            if (currentWave >= WAVE_CONFIG.length - 1) {
                // All waves complete - victory!
                setGamePhase('victory')
            } else {
                // Next wave
                setCurrentWave(prev => prev + 1)
                setGamePhase('waveIntro')
            }
        }, 500)

        return () => clearTimeout(timeout)
    }, [gamePhase, items, currentWave])

    // Game over -> restart after 2s
    useEffect(() => {
        if (gamePhase === 'gameOver') {
            if (spawnTimerRef.current) {
                clearInterval(spawnTimerRef.current)
                spawnTimerRef.current = null
            }
            const timeout = setTimeout(() => {
                startGame()
            }, 2000)
            return () => clearTimeout(timeout)
        }
    }, [gamePhase, startGame])

    // Victory -> confetti + onComplete
    useEffect(() => {
        if (gamePhase === 'victory') {
            if (spawnTimerRef.current) {
                clearInterval(spawnTimerRef.current)
                spawnTimerRef.current = null
            }

            // Generate confetti
            const confettiPieces = Array.from({ length: 40 }, (_, i) => ({
                id: i,
                x: Math.random() * 100,
                delay: Math.random() * 0.5,
                color: ['#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#a855f7'][Math.floor(Math.random() * 5)],
                rotation: Math.random() * 360,
            }))
            setConfetti(confettiPieces)

            const timeout = setTimeout(() => {
                onComplete()
            }, 3000)
            return () => clearTimeout(timeout)
        }
    }, [gamePhase, onComplete])

    // INTRO
    if (gamePhase === 'intro') {
        return (
            <div className="fixed inset-0 z-50 bg-slate-950 flex items-center justify-center">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center max-w-md px-4"
                >
                    <h1 className="text-3xl font-black text-amber-400 mb-4">
                        {'🗑️'} Kosz Niekończący się
                    </h1>
                    <p className="text-slate-400 mb-2">Śmieci spadają z nieba!</p>
                    <p className="text-slate-500 mb-1 text-sm">Klikaj spadające przedmioty, zanim dotrą do podłogi.</p>
                    <p className="text-slate-500 mb-6 text-sm">Maksymalnie 5 pudeł — potem game over!</p>
                    <button
                        onClick={startGame}
                        className="px-8 py-4 bg-amber-500 hover:bg-amber-400 text-white font-black rounded-2xl uppercase tracking-widest transition-colors"
                    >
                        ROZPOCZNIJ
                    </button>
                </motion.div>
            </div>
        )
    }

    // GAME OVER
    if (gamePhase === 'gameOver') {
        return (
            <div className="fixed inset-0 z-50 bg-slate-950 flex items-center justify-center">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center"
                >
                    <h1 className="text-3xl font-black text-red-500 mb-4">Podłoga wygrywa. Spróbuj ponownie.</h1>
                    <p className="text-slate-500">Restartuję...</p>
                </motion.div>
            </div>
        )
    }

    // VICTORY
    if (gamePhase === 'victory') {
        return (
            <div className="fixed inset-0 z-50 bg-slate-950 flex items-center justify-center overflow-hidden">
                {/* Confetti */}
                {confetti.map(piece => (
                    <motion.div
                        key={piece.id}
                        initial={{ y: -20, x: `${piece.x}vw`, opacity: 1, rotate: 0 }}
                        animate={{ y: '100vh', opacity: 0, rotate: piece.rotation + 360 }}
                        transition={{ duration: 2.5, delay: piece.delay, ease: 'easeIn' }}
                        className="absolute top-0 w-3 h-3 rounded-sm"
                        style={{ backgroundColor: piece.color, left: `${piece.x}%` }}
                    />
                ))}
                <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center z-10"
                >
                    <motion.h1
                        className="text-4xl font-black text-emerald-400 mb-4"
                        animate={{ scale: [1, 1.1, 1] }}
                        transition={{ duration: 0.8, repeat: Infinity }}
                    >
                        {'🎉'} ZWYCIĘSTWO!
                    </motion.h1>
                    <p className="text-slate-400 mb-2">Wszystkie fale pokonane!</p>
                    <p className="text-slate-500">Złapano: {caught} przedmiotów</p>
                </motion.div>
            </div>
        )
    }

    // WAVE INTRO
    if (gamePhase === 'waveIntro') {
        const wave = WAVE_CONFIG[currentWave]
        return (
            <div className="fixed inset-0 z-50 bg-slate-950 flex items-center justify-center">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -30 }}
                    className="text-center"
                >
                    <motion.h2
                        className="text-3xl font-black text-amber-400 mb-2"
                        initial={{ scale: 0.8 }}
                        animate={{ scale: 1 }}
                    >
                        {wave.label}
                    </motion.h2>
                    <p className="text-slate-500">Przygotuj się...</p>
                </motion.div>
            </div>
        )
    }

    // PLAYING
    const wave = WAVE_CONFIG[currentWave]

    return (
        <div className="fixed inset-0 z-50 bg-slate-950 overflow-hidden select-none">
            {/* HUD Top */}
            <div className="absolute top-0 left-0 right-0 z-50 flex justify-between items-start p-4">
                {/* Title + score */}
                <div className="flex flex-col gap-2">
                    <div className="bg-slate-900/90 backdrop-blur px-4 py-2 rounded-xl border border-slate-700">
                        <span className="text-amber-400 font-black text-sm sm:text-base">{'🗑️'} Kosz Niekończący się</span>
                    </div>
                    <div className="bg-slate-900/90 backdrop-blur px-4 py-2 rounded-xl border border-emerald-500/50">
                        <span className="text-emerald-400 font-bold text-sm">Złapane: {caught}</span>
                    </div>
                </div>

                {/* Wave + misses */}
                <div className="flex flex-col gap-2 items-end">
                    <div className="bg-slate-900/90 backdrop-blur px-4 py-2 rounded-xl border border-slate-700">
                        <span className="text-slate-300 font-bold text-sm">Fala {currentWave + 1}/{WAVE_CONFIG.length}</span>
                    </div>
                    <div className={`bg-slate-900/90 backdrop-blur px-4 py-2 rounded-xl border ${missed >= 3 ? 'border-red-500' : 'border-slate-700'}`}>
                        <span className={`font-bold text-sm ${missed >= 3 ? 'text-red-400' : 'text-red-300'}`}>
                            Pudła: {missed}/{MAX_MISSES}
                        </span>
                    </div>
                </div>
            </div>

            {/* Play area */}
            <div className="absolute inset-0 pt-24 pb-20">
                <AnimatePresence>
                    {items.map(item => (
                        <FallingItem
                            key={item.id}
                            item={item}
                            onCatch={handleCatchItem}
                            onFell={handleItemFell}
                        />
                    ))}
                </AnimatePresence>
            </div>

            {/* Bottom flash on miss */}
            <AnimatePresence>
                {bottomFlash && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 0.6 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.15 }}
                        className="absolute bottom-0 left-0 right-0 h-20 bg-red-500/40 z-40"
                    />
                )}
            </AnimatePresence>

            {/* Trash bin at bottom */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30">
                <div className="text-5xl opacity-40">{'🗑️'}</div>
            </div>

            {/* Wave label floating */}
            <div className="absolute bottom-16 left-4 z-30">
                <span className="text-slate-600 text-xs">{wave?.label}</span>
            </div>
        </div>
    )
}

// Individual falling item component
const FallingItem = ({ item, onCatch, onFell }) => {
    const fellRef = useRef(false)
    const [popped, setPopped] = useState(false)

    // Set timeout for when item reaches bottom
    useEffect(() => {
        if (item.caught) return

        const timeout = setTimeout(() => {
            if (!fellRef.current && !item.caught) {
                fellRef.current = true
                onFell(item.id)
            }
        }, item.fallSpeed * 1000)

        return () => clearTimeout(timeout)
    }, [item.id, item.fallSpeed, item.caught, onFell])

    const handleClick = (e) => {
        e.stopPropagation()
        if (item.caught || fellRef.current) return
        fellRef.current = true // prevent double actions
        setPopped(true)
        onCatch(item.id)
    }

    if (item.caught || popped) {
        return (
            <motion.div
                className="absolute text-3xl sm:text-4xl cursor-pointer z-20"
                style={{ left: `${item.x}%` }}
                initial={{ scale: 1 }}
                animate={{ scale: 1.8, opacity: 0 }}
                transition={{ duration: 0.3 }}
            >
                {item.emoji}
            </motion.div>
        )
    }

    return (
        <motion.button
            className="absolute text-3xl sm:text-4xl cursor-pointer z-20 hover:scale-125 transition-transform focus:outline-none"
            style={{ left: `${item.x}%` }}
            initial={{ top: '-5%' }}
            animate={{ top: '95%' }}
            transition={{
                duration: item.fallSpeed,
                ease: 'linear',
            }}
            onClick={handleClick}
            onTouchStart={handleClick}
        >
            {item.emoji}
        </motion.button>
    )
}

export default SurvivalMiniGame
