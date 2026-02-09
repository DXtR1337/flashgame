import React, { useState, useRef, useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const SHOE_TYPES = [
    { type: 'sneakers', emoji: '\u{1F45F}', name: 'Adidasy' },
    { type: 'slippers', emoji: '\u{1F97F}', name: 'Kapcie' },
    { type: 'boots', emoji: '\u{1F97E}', name: 'Buty zimowe' },
    { type: 'flipflops', emoji: '\u{1FA74}', name: 'Japonki' },
]

const MYSTERY_SHOE = { id: 'mystery', type: 'mystery', emoji: '\u{1F45E}', name: '???', side: '?' }

function shuffle(arr) {
    const a = [...arr]
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[a[i], a[j]] = [a[j], a[i]]
    }
    return a
}

function generateShoes() {
    const shoes = []
    SHOE_TYPES.forEach(st => {
        shoes.push({ id: `${st.type}-L`, type: st.type, emoji: st.emoji, name: st.name, side: 'L' })
        shoes.push({ id: `${st.type}-R`, type: st.type, emoji: st.emoji, name: st.name, side: 'R' })
    })
    shoes.push({ ...MYSTERY_SHOE })
    return shoes
}

function randomScatterPositions(count) {
    const positions = []
    for (let i = 0; i < count; i++) {
        positions.push({
            x: 5 + Math.random() * 80,
            y: 10 + Math.random() * 55,
        })
    }
    return positions
}

const ShoePuzzleMiniGame = ({ onComplete }) => {
    const initialShoes = useMemo(() => shuffle(generateShoes()), [])
    const initialPositions = useMemo(() => randomScatterPositions(initialShoes.length), [initialShoes.length])

    const [scatterShoes, setScatterShoes] = useState(
        initialShoes.map((shoe, idx) => ({
            ...shoe,
            scatterX: initialPositions[idx].x,
            scatterY: initialPositions[idx].y,
        }))
    )

    // 4 slots, each can hold up to 2 shoes (a pair)
    const [slots, setSlots] = useState(
        SHOE_TYPES.map((_, idx) => ({ id: idx, shoes: [], completed: false }))
    )

    const [pairsCompleted, setPairsCompleted] = useState(0)
    const [feedback, setFeedback] = useState(null)
    const [mysteryMsg, setMysteryMsg] = useState(false)
    const [sparkleSlot, setSparkleSlot] = useState(null)
    const slotRefs = useRef([])

    const showFeedback = useCallback((text, type) => {
        setFeedback({ text, type })
        setTimeout(() => setFeedback(null), 1500)
    }, [])

    const getDroppedSlotIndex = (info) => {
        for (let i = 0; i < slotRefs.current.length; i++) {
            const el = slotRefs.current[i]
            if (!el) continue
            const rect = el.getBoundingClientRect()
            if (
                info.point.x >= rect.left &&
                info.point.x <= rect.right &&
                info.point.y >= rect.top &&
                info.point.y <= rect.bottom
            ) {
                return i
            }
        }
        return -1
    }

    const handleMysteryClick = () => {
        setMysteryMsg(true)
        setTimeout(() => setMysteryMsg(false), 3000)
    }

    const handleDragEnd = (e, info, shoe) => {
        if (shoe.type === 'mystery') return

        const slotIdx = getDroppedSlotIndex(info)
        if (slotIdx === -1) return

        const slot = slots[slotIdx]
        if (slot.completed) return

        if (slot.shoes.length === 0) {
            // First shoe in this slot
            setSlots(prev => {
                const next = [...prev]
                next[slotIdx] = { ...next[slotIdx], shoes: [shoe] }
                return next
            })
            setScatterShoes(prev => prev.filter(s => s.id !== shoe.id))
        } else if (slot.shoes.length === 1) {
            const existing = slot.shoes[0]

            // Check if same type and opposite side
            if (existing.type === shoe.type && existing.side !== shoe.side) {
                // Match! Complete the pair
                setSlots(prev => {
                    const next = [...prev]
                    next[slotIdx] = { ...next[slotIdx], shoes: [existing, shoe], completed: true }
                    return next
                })
                setScatterShoes(prev => prev.filter(s => s.id !== shoe.id))

                setSparkleSlot(slotIdx)
                setTimeout(() => setSparkleSlot(null), 800)

                const newCount = pairsCompleted + 1
                setPairsCompleted(newCount)

                if (newCount >= 4) {
                    showFeedback('Wszystkie pary na miejscu!', 'success')
                    setTimeout(() => onComplete(), 1500)
                }
            } else {
                // Mismatch: bounce both shoes back
                showFeedback('Nie ta para!', 'error')

                const bouncedShoe = existing
                setSlots(prev => {
                    const next = [...prev]
                    next[slotIdx] = { ...next[slotIdx], shoes: [] }
                    return next
                })
                // Return the existing shoe to scatter
                setScatterShoes(prev => [
                    ...prev,
                    {
                        ...bouncedShoe,
                        scatterX: 5 + Math.random() * 80,
                        scatterY: 10 + Math.random() * 55,
                    },
                ])
                // The dragged shoe snaps back automatically (dragSnapToOrigin)
            }
        }
    }

    return (
        <div className="flex flex-col items-center gap-4 p-6 bg-slate-900/98 backdrop-blur-2xl rounded-[3rem] border-4 border-slate-700 shadow-2xl max-w-5xl w-full h-[650px] select-none overflow-hidden relative">
            {/* Header */}
            <div className="text-center z-10">
                <h2 className="text-3xl font-black text-white uppercase tracking-tighter mb-1 italic">
                    {'\u{1F45F}'} Puzzle but\u00F3w
                </h2>
                <p className="text-slate-400 text-sm">Przeci\u0105gnij pasuj\u0105ce pary na p\u00F3\u0142k\u0119!</p>
            </div>

            {/* Counter */}
            <div className="text-slate-300 font-black text-sm uppercase tracking-widest z-10">
                Pary: {pairsCompleted}/4
            </div>

            {/* Shoe rack (slots) */}
            <div className="flex items-center justify-center gap-5 w-full px-4 z-10">
                {slots.map((slot, idx) => (
                    <div
                        key={slot.id}
                        ref={el => (slotRefs.current[idx] = el)}
                        className={`relative w-40 h-28 rounded-2xl border-2 border-dashed flex items-center justify-center gap-2 transition-all duration-300 ${
                            slot.completed
                                ? 'border-emerald-500 bg-emerald-950/40 shadow-[0_0_20px_rgba(16,185,129,0.2)]'
                                : slot.shoes.length > 0
                                ? 'border-amber-500/60 bg-amber-950/20'
                                : 'border-slate-600 bg-slate-800/40'
                        }`}
                    >
                        {slot.shoes.length === 0 && (
                            <span className="text-slate-600 text-xs font-bold uppercase tracking-widest">
                                P\u00F3\u0142ka {idx + 1}
                            </span>
                        )}
                        {slot.shoes.map(s => (
                            <div key={s.id} className="flex flex-col items-center">
                                <span className="text-3xl">{s.emoji}</span>
                                <span className="text-[8px] font-black uppercase text-slate-400">{s.side}</span>
                            </div>
                        ))}

                        {/* Sparkle animation on match */}
                        <AnimatePresence>
                            {sparkleSlot === idx && (
                                <motion.div
                                    className="absolute inset-0 flex items-center justify-center pointer-events-none"
                                    initial={{ opacity: 1, scale: 0.5 }}
                                    animate={{ opacity: 0, scale: 2 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: 0.8 }}
                                >
                                    <span className="text-4xl">{'\u2728'}</span>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {slot.completed && (
                            <div className="absolute -top-2 -right-2 bg-emerald-500 rounded-full w-6 h-6 flex items-center justify-center shadow-lg">
                                <span className="text-white text-xs font-black">{'\u2713'}</span>
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {/* Divider */}
            <div className="w-full h-[2px] bg-slate-700/50 rounded-full my-1" />

            {/* Scatter area */}
            <div className="flex-1 w-full relative bg-slate-800/30 rounded-2xl border border-slate-700/40 overflow-visible">
                <AnimatePresence>
                    {scatterShoes.map(shoe => (
                        <motion.div
                            key={shoe.id}
                            drag={shoe.type !== 'mystery'}
                            dragSnapToOrigin
                            dragMomentum={false}
                            onDragEnd={(e, info) => handleDragEnd(e, info, shoe)}
                            onClick={shoe.type === 'mystery' ? handleMysteryClick : undefined}
                            className={`absolute z-20 ${shoe.type === 'mystery' ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'}`}
                            style={{
                                left: `${shoe.scatterX}%`,
                                top: `${shoe.scatterY}%`,
                            }}
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0, opacity: 0, transition: { duration: 0.2 } }}
                            whileDrag={{ scale: 1.2, zIndex: 50 }}
                            layout
                        >
                            <div className={`bg-white p-2.5 rounded-xl shadow-lg border-2 flex flex-col items-center gap-0.5 min-w-[75px] transition-colors ${
                                shoe.type === 'mystery'
                                    ? 'border-purple-400 hover:border-purple-300 bg-purple-50'
                                    : 'border-slate-200 hover:border-amber-400'
                            }`}>
                                <span className="text-2xl leading-none">{shoe.emoji}</span>
                                <span className="text-[9px] font-black uppercase text-slate-800 tracking-tighter text-center leading-tight">
                                    {shoe.name}
                                </span>
                                {shoe.type !== 'mystery' && (
                                    <span className="text-[10px] font-bold text-slate-500">
                                        ({shoe.side})
                                    </span>
                                )}
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>

            {/* Mystery shoe message */}
            <AnimatePresence>
                {mysteryMsg && (
                    <motion.div
                        initial={{ opacity: 0, y: 30, scale: 0.8 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.5 }}
                        className="absolute bottom-24 left-1/2 -translate-x-1/2 px-6 py-3 rounded-full bg-purple-600 text-white font-bold text-sm shadow-2xl z-50 text-center max-w-sm whitespace-nowrap"
                    >
                        Nikt nie wie sk\u0105d ten but si\u0119 wzi\u0105\u0142. Ani czyj jest.
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Feedback toast */}
            <AnimatePresence>
                {feedback && (
                    <motion.div
                        initial={{ opacity: 0, y: 50, scale: 0.8 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.5 }}
                        className={`absolute bottom-16 left-1/2 -translate-x-1/2 px-8 py-3 rounded-full font-black uppercase tracking-widest shadow-2xl z-50 text-sm text-center ${
                            feedback.type === 'success'
                                ? 'bg-emerald-500 text-white'
                                : 'bg-red-500 text-white'
                        }`}
                    >
                        {feedback.text}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Progress bar at bottom */}
            <div className="absolute bottom-3 left-8 right-8 h-1 bg-slate-800 rounded-full overflow-hidden">
                <motion.div
                    className="h-full bg-amber-500 shadow-[0_0_10px_#f59e0b]"
                    animate={{ width: `${(pairsCompleted / 4) * 100}%` }}
                />
            </div>
        </div>
    )
}

export default ShoePuzzleMiniGame
