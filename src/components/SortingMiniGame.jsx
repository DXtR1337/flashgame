import React, { useState, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Shield, Check, X } from 'lucide-react'

const SortingMiniGame = ({ onComplete }) => {
    const categories = [
        { id: 'cutlery', label: 'Szuflada Sztućców', items: ['widelec', 'nóż', 'łyżka'] },
        { id: 'plates', label: 'Szafka Talerzy', items: ['talerz_duży', 'talerz_głęboki'] },
        { id: 'cups', label: 'Półka Szklanek', items: ['szklanka', 'kubek'] }
    ]

    const initialItems = [
        { id: 1, type: 'cutlery', name: 'widelec', label: 'Widelec', x: 20, y: 70 },
        { id: 2, type: 'plates', name: 'talerz_duży', label: 'Talerz Duży', x: 40, y: 75 },
        { id: 3, type: 'cups', name: 'szklanka', label: 'Szklanka', x: 60, y: 70 },
        { id: 4, type: 'cutlery', name: 'łyżka', label: 'Łyżka', x: 30, y: 80 },
        { id: 5, type: 'plates', name: 'talerz_głęboki', label: 'Talerz Głęboki', x: 50, y: 85 },
        { id: 6, type: 'cups', name: 'kubek', label: 'Kubek', x: 70, y: 75 },
    ]

    const [items, setItems] = useState(initialItems)
    const [score, setScore] = useState(0)
    const [feedback, setFeedback] = useState(null)

    // Refs for each drop zone element, keyed by category id
    const zoneRefs = useRef({})

    // Register a ref for a given category id
    const setZoneRef = useCallback((categoryId) => (el) => {
        zoneRefs.current[categoryId] = el
    }, [])

    /**
     * Determine which drop zone (if any) the pointer landed in.
     * Uses getBoundingClientRect() on the actual rendered zone elements
     * and applies a 15% tolerance margin so near-miss drops still count.
     */
    const getDroppedZone = useCallback((pointerX, pointerY) => {
        const HIT_MARGIN = 0.15 // 15% of zone dimensions added as tolerance

        for (const cat of categories) {
            const el = zoneRefs.current[cat.id]
            if (!el) continue

            const rect = el.getBoundingClientRect()
            const marginX = rect.width * HIT_MARGIN
            const marginY = rect.height * HIT_MARGIN

            const expandedLeft = rect.left - marginX
            const expandedRight = rect.right + marginX
            const expandedTop = rect.top - marginY
            const expandedBottom = rect.bottom + marginY

            if (
                pointerX >= expandedLeft &&
                pointerX <= expandedRight &&
                pointerY >= expandedTop &&
                pointerY <= expandedBottom
            ) {
                return cat.id
            }
        }

        return null
    }, [categories])

    const handleDragEnd = (event, info, itemId, targetType) => {
        const item = items.find(i => i.id === itemId)
        const x = info.point.x
        const y = info.point.y

        const droppedZone = getDroppedZone(x, y)

        if (droppedZone && droppedZone === item.type) {
            setItems(prev => prev.filter(i => i.id !== itemId))
            setScore(prev => prev + 1)
            showFeedback('IDEALNIE! ✨', 'success')
            if (items.length <= 1) {
                setTimeout(onComplete, 1000)
            }
        } else if (droppedZone) {
            showFeedback('NIE TU! ❌', 'error')
        } else {
            showFeedback('UPUSC NA STREFE! ↑', 'error')
        }
    }

    const showFeedback = (text, type) => {
        setFeedback({ text, type })
        setTimeout(() => setFeedback(null), 1000)
    }

    return (
        <div className="flex flex-col items-center gap-8 p-8 bg-slate-900/98 backdrop-blur-2xl rounded-[3rem] border-4 border-slate-700 shadow-2xl max-w-4xl w-full h-[600px] select-none overflow-hidden relative">
            <div className="text-center">
                <h2 className="text-3xl font-black text-white uppercase tracking-tighter mb-2 italic">LOGISTYKA KUCHENNA 🍽️</h2>
                <p className="text-slate-400">Przeciągnij czyste przedmioty do właściwych stref.</p>
            </div>

            {/* Target Zones */}
            <div className="grid grid-cols-3 gap-4 w-full h-48 mt-4">
                {categories.map((cat, idx) => (
                    <div
                        key={cat.id}
                        ref={setZoneRef(cat.id)}
                        className="bg-slate-950/50 rounded-2xl border-2 border-dashed border-slate-700 flex flex-col items-center justify-center p-4 relative group"
                    >
                        <div className="text-[10px] uppercase font-black tracking-widest text-slate-500 mb-2">{cat.label}</div>
                        <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center group-hover:scale-110 transition-transform">
                            <Check className="text-slate-600" size={32} />
                        </div>
                    </div>
                ))}
            </div>

            {/* Items to Sort */}
            <div className="absolute inset-0 pointer-events-none mt-64">
                <AnimatePresence>
                    {items.map(item => (
                        <motion.div
                            key={item.id}
                            drag
                            dragSnapToOrigin
                            onDragEnd={(e, info) => handleDragEnd(e, info, item.id, item.type)}
                            className="absolute pointer-events-auto cursor-grab active:cursor-grabbing"
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0, opacity: 0 }}
                            style={{ left: `${item.x}%`, top: `${item.y}%` }}
                        >
                            <div className="bg-white p-4 rounded-xl shadow-2xl border-2 border-slate-200 flex flex-col items-center gap-2 min-w-[100px]">
                                <div className="text-2xl">
                                    {item.type === 'cutlery' && '🍴'}
                                    {item.type === 'plates' && '🍽️'}
                                    {item.type === 'cups' && '☕'}
                                </div>
                                <div className="text-[10px] font-black uppercase text-slate-800 tracking-tighter">{item.label}</div>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>

            {/* Feedback Alert */}
            <AnimatePresence>
                {feedback && (
                    <motion.div
                        initial={{ opacity: 0, y: 50 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.5 }}
                        className={`absolute bottom-12 px-8 py-3 rounded-full font-black uppercase tracking-widest shadow-2xl z-50 ${feedback.type === 'success' ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'
                            }`}
                    >
                        {feedback.text}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Progress Bar */}
            <div className="absolute bottom-4 left-8 right-8 h-1 bg-slate-800 rounded-full overflow-hidden">
                <motion.div
                    className="h-full bg-amber-500 shadow-[0_0_10px_#f59e0b]"
                    animate={{ width: `${(score / initialItems.length) * 100}%` }}
                />
            </div>
        </div>
    )
}

export default SortingMiniGame
