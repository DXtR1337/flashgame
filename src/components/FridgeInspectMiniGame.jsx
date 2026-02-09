import React, { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const BAD_ITEMS = [
    { id: 'b1', emoji: '\u{1F34C}', name: 'Banany', date: '3 tygodnie temu', bad: true },
    { id: 'b2', emoji: '\u{1F9C0}', name: 'Ser', date: 'ple\u015B\u0144 (to nie Roquefort)', bad: true },
    { id: 'b3', emoji: '\u{1F4E6}', name: 'Tajemniczy pojemnik', date: '???', bad: true },
    { id: 'b4', emoji: '\u{1F95B}', name: 'Jogurt grecki', date: '2 miesi\u0105ce temu', bad: true },
    { id: 'b5', emoji: '\u{1F34B}', name: 'P\u00F3\u0142 cytryny', date: 'mumifikacja', bad: true },
    { id: 'b6', emoji: '\u{1FAD9}', name: 'Ketchup', date: '2019', bad: true },
    { id: 'b7', emoji: '\u{1FAD6}', name: 'Herbata mro\u017Cona', date: 'zamro\u017Cona dos\u0142ownie', bad: true },
]

const GOOD_ITEMS = [
    { id: 'g1', emoji: '\u{1F9C8}', name: 'Mas\u0142o', date: 'wczoraj', bad: false },
    { id: 'g2', emoji: '\u{1F95B}', name: 'Mleko', date: '2 dni', bad: false },
    { id: 'g3', emoji: '\u{1F95A}', name: 'Jajka', date: 'tydzie\u0144', bad: false },
    { id: 'g4', emoji: '\u{1F9C3}', name: 'Sok pomara\u0144czowy', date: '3 dni', bad: false },
    { id: 'g5', emoji: '\u{1F4A7}', name: 'Woda mineralna', date: 'zawsze \u015Bwie\u017Ca', bad: false },
]

const ALL_ITEMS = [...BAD_ITEMS, ...GOOD_ITEMS]

const TOTAL_BAD = BAD_ITEMS.length
const TIMER_SECONDS = 45

function shuffle(arr) {
    const a = [...arr]
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[a[i], a[j]] = [a[j], a[i]]
    }
    return a
}

function distributeToShelves(items) {
    const shuffled = shuffle(items)
    return [
        shuffled.slice(0, 4),
        shuffled.slice(4, 8),
        shuffled.slice(8, 12),
    ]
}

const FridgeInspectMiniGame = ({ onComplete }) => {
    const [shelves, setShelves] = useState(() => distributeToShelves(ALL_ITEMS))
    const [trashedCount, setTrashedCount] = useState(0)
    const [timeLeft, setTimeLeft] = useState(TIMER_SECONDS)
    const [feedback, setFeedback] = useState(null)
    const [sparkles, setSparkles] = useState([])
    const [gameOver, setGameOver] = useState(false)
    const [won, setWon] = useState(false)
    const trashRef = useRef(null)
    const timerRef = useRef(null)

    // Timer
    useEffect(() => {
        if (won || gameOver) return
        timerRef.current = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    clearInterval(timerRef.current)
                    setGameOver(true)
                    return 0
                }
                return prev - 1
            })
        }, 1000)
        return () => clearInterval(timerRef.current)
    }, [won, gameOver])

    // Handle lose: show message then retry
    useEffect(() => {
        if (!gameOver || won) return
        const timeout = setTimeout(() => {
            setGameOver(false)
            setTrashedCount(0)
            setTimeLeft(TIMER_SECONDS)
            setShelves(distributeToShelves(ALL_ITEMS))
        }, 2000)
        return () => clearTimeout(timeout)
    }, [gameOver, won])

    const showFeedback = useCallback((text, type) => {
        setFeedback({ text, type })
        setTimeout(() => setFeedback(null), 2000)
    }, [])

    const addSparkle = useCallback((x, y) => {
        const id = Date.now() + Math.random()
        setSparkles(prev => [...prev, { id, x, y }])
        setTimeout(() => {
            setSparkles(prev => prev.filter(s => s.id !== id))
        }, 700)
    }, [])

    const isOverTrash = (info) => {
        if (!trashRef.current) return false
        const rect = trashRef.current.getBoundingClientRect()
        const px = info.point.x
        const py = info.point.y
        return px >= rect.left && px <= rect.right && py >= rect.top && py <= rect.bottom
    }

    const handleDragEnd = (e, info, item) => {
        if (gameOver || won) return
        if (!isOverTrash(info)) return

        if (item.bad) {
            // Remove item from shelves
            setShelves(prev =>
                prev.map(shelf => shelf.filter(i => i.id !== item.id))
            )
            const newCount = trashedCount + 1
            setTrashedCount(newCount)
            addSparkle(info.point.x, info.point.y)

            if (newCount >= TOTAL_BAD) {
                setWon(true)
                clearInterval(timerRef.current)
                showFeedback('Lod\u00F3wka czysta! Brak zagro\u017Ce\u0144 biologicznych!', 'success')
                setTimeout(() => onComplete(), 1500)
            }
        } else {
            // Good item dragged to trash
            showFeedback('To jest \u015Bwie\u017Ce! Micha\u0142 za to zap\u0142aci\u0142!', 'error')
        }
    }

    const timerPercent = (timeLeft / TIMER_SECONDS) * 100
    const timerColor = timeLeft <= 10 ? 'bg-red-500' : timeLeft <= 20 ? 'bg-amber-500' : 'bg-emerald-500'

    return (
        <div className="flex flex-col items-center gap-4 p-6 bg-slate-900/98 backdrop-blur-2xl rounded-[3rem] border-4 border-slate-700 shadow-2xl max-w-5xl w-full h-[650px] select-none overflow-hidden relative">
            {/* Header */}
            <div className="text-center z-10">
                <h2 className="text-3xl font-black text-white uppercase tracking-tighter mb-1 italic">
                    {'\u{1F9CA}'} Inspekcja lod\u00F3wki
                </h2>
                <p className="text-slate-400 text-sm">Wyrzuć przeterminowane produkty do kosza!</p>
            </div>

            {/* Timer + Counter row */}
            <div className="flex items-center justify-between w-full px-4 z-10">
                <div className="flex items-center gap-2">
                    <span className="text-slate-400 text-xs font-bold uppercase tracking-widest">Czas:</span>
                    <span className={`font-black text-lg ${timeLeft <= 10 ? 'text-red-400 animate-pulse' : 'text-white'}`}>
                        {timeLeft}s
                    </span>
                </div>
                <div className="text-slate-300 font-black text-sm uppercase tracking-widest">
                    Wyrzucone: {trashedCount}/{TOTAL_BAD}
                </div>
            </div>

            {/* Timer bar */}
            <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden mx-4 z-10">
                <motion.div
                    className={`h-full ${timerColor} shadow-lg`}
                    animate={{ width: `${timerPercent}%` }}
                    transition={{ duration: 0.5 }}
                />
            </div>

            {/* Main area: Fridge + Trash */}
            <div className="flex flex-1 w-full gap-4 mt-2 relative">
                {/* Fridge interior */}
                <div className="flex-1 bg-gradient-to-b from-blue-100 via-blue-50 to-white rounded-2xl border-2 border-blue-200 shadow-inner flex flex-col justify-between p-3 relative overflow-visible">
                    {/* Fridge shelves */}
                    {shelves.map((shelf, shelfIdx) => (
                        <div
                            key={shelfIdx}
                            className="flex items-end justify-around px-2 py-1 relative"
                            style={{ flex: 1 }}
                        >
                            {/* Shelf line */}
                            {shelfIdx < 2 && (
                                <div className="absolute bottom-0 left-2 right-2 h-[2px] bg-blue-200 rounded-full" />
                            )}
                            <AnimatePresence>
                                {shelf.map(item => (
                                    <motion.div
                                        key={item.id}
                                        drag
                                        dragSnapToOrigin
                                        dragMomentum={false}
                                        onDragEnd={(e, info) => handleDragEnd(e, info, item)}
                                        className="cursor-grab active:cursor-grabbing z-20 relative"
                                        initial={{ scale: 0, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        exit={{ scale: 0, opacity: 0, transition: { duration: 0.25 } }}
                                        whileDrag={{ scale: 1.15, zIndex: 50 }}
                                        layout
                                    >
                                        <div className={`bg-white p-2 rounded-xl shadow-lg border-2 flex flex-col items-center gap-0.5 min-w-[90px] max-w-[110px] ${item.bad ? 'border-red-200 hover:border-red-400' : 'border-green-200 hover:border-green-400'} transition-colors`}>
                                            <span className="text-2xl leading-none">{item.emoji}</span>
                                            <span className="text-[9px] font-black uppercase text-slate-800 tracking-tighter text-center leading-tight">
                                                {item.name}
                                            </span>
                                            <span className={`text-[8px] italic ${item.bad ? 'text-red-500' : 'text-green-600'}`}>
                                                {item.date}
                                            </span>
                                        </div>
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </div>
                    ))}
                </div>

                {/* Trash zone */}
                <div
                    ref={trashRef}
                    className="w-36 bg-red-950/40 border-2 border-dashed border-red-500/60 rounded-2xl flex flex-col items-center justify-center gap-3 transition-colors hover:bg-red-900/50"
                >
                    <span className="text-5xl">{'\u{1F5D1}\u{FE0F}'}</span>
                    <span className="text-[10px] font-black uppercase tracking-widest text-red-400">
                        Kosz
                    </span>
                    <span className="text-[9px] text-red-400/70 text-center px-2">
                        Przeci\u0105gnij tu przeterminowane
                    </span>
                </div>
            </div>

            {/* Green sparkles on successful trash */}
            <AnimatePresence>
                {sparkles.map(s => (
                    <motion.div
                        key={s.id}
                        className="fixed pointer-events-none z-[999]"
                        style={{ left: s.x - 20, top: s.y - 20 }}
                        initial={{ opacity: 1, scale: 0.5 }}
                        animate={{ opacity: 0, scale: 2 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.7 }}
                    >
                        <span className="text-3xl">{'\u2728'}</span>
                    </motion.div>
                ))}
            </AnimatePresence>

            {/* Feedback toast */}
            <AnimatePresence>
                {feedback && (
                    <motion.div
                        initial={{ opacity: 0, y: 50, scale: 0.8 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.5 }}
                        className={`absolute bottom-16 left-1/2 -translate-x-1/2 px-8 py-3 rounded-full font-black uppercase tracking-widest shadow-2xl z-50 text-sm text-center max-w-md ${
                            feedback.type === 'success'
                                ? 'bg-emerald-500 text-white'
                                : 'bg-red-500 text-white'
                        }`}
                    >
                        {feedback.text}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Game over overlay */}
            <AnimatePresence>
                {gameOver && !won && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-black/70 rounded-[3rem] flex items-center justify-center z-[100]"
                    >
                        <motion.div
                            initial={{ scale: 0.5 }}
                            animate={{ scale: 1 }}
                            className="text-center"
                        >
                            <p className="text-3xl font-black text-red-400 uppercase tracking-tighter mb-2">
                                Za wolno!
                            </p>
                            <p className="text-red-300 text-lg">
                                Ple\u015B\u0144 si\u0119 rozprzestrzenia!
                            </p>
                            <p className="text-slate-500 text-xs mt-4 uppercase tracking-widest">
                                Ponowna pr\u00F3ba...
                            </p>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Progress bar at bottom */}
            <div className="absolute bottom-3 left-8 right-8 h-1 bg-slate-800 rounded-full overflow-hidden">
                <motion.div
                    className="h-full bg-emerald-500 shadow-[0_0_10px_#10b981]"
                    animate={{ width: `${(trashedCount / TOTAL_BAD) * 100}%` }}
                />
            </div>
        </div>
    )
}

export default FridgeInspectMiniGame
