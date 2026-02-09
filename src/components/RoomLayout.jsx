import React, { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useGameStore } from '../store/useGameStore'
import { Search, Trash2, Refrigerator, Coffee, Utensils, DoorOpen, Droplets, Wind, Sun, LayoutGrid, Archive, PlusCircle, Flame, Brush, MapPin, Shield, Eraser } from 'lucide-react'

const RoomLayout = ({ mission, currentTask, onTaskInteract, onSmoke }) => {
    const { avatar, username, roomStates, incrementStat, addDialog, inventory, selectedToolSlot, weedMeter, smoke } = useGameStore()
    const [playerPosition, setPlayerPosition] = useState({ x: 50, y: 80 })
    const [isMoving, setIsMoving] = useState(false)
    const [isCleaning, setIsCleaning] = useState(false)
    const [facingLeft, setFacingLeft] = useState(false)
    const [idleTime, setIdleTime] = useState(0)
    const [clickFlash, setClickFlash] = useState(null)
    const [glitchFrame, setGlitchFrame] = useState(0)
    const [hallucinationEmoji, setHallucinationEmoji] = useState(null)
    const roomRef = useRef(null)

    // Determine current room and its cleanliness
    const currentRoomKey = mission?.room || 'kitchen'
    const roomState = roomStates[currentRoomKey] || { total: 0 }
    const cleanliness = roomState.total || 0

    // Objects in the room based on mission/act/room
    const getRoomObjects = () => {
        const room = mission?.room || 'kitchen'

        if (room === 'kitchen') {
            return [
                { id: 'trash', label: 'Kosz', icon: Trash2, x: 20, y: 35, taskId: ['dispose', 'check_trash', 'prepare', 'open_trash', 'bind_bag', 'new_bag', 'trash_waves', 'collect_dead'], sprite: '/assets/room/indie_trash.png', size: 'w-24 h-24' },
                { id: 'fridge', label: 'Lodówka', icon: Refrigerator, x: 85, y: 30, taskId: ['open_fridge', 'remove_mold', 'clean_shelves', 'disinfect', 'check_dates', 'wipe_spills', 'organize', 'open_fridge', 'wipe_walls'], sprite: '/assets/room/indie_fridge.png', size: 'w-32 h-44' },
                { id: 'sink', label: 'Zlew', icon: Droplets, x: 50, y: 25, taskId: ['scrape', 'load', 'start_mach', 'check_drain', 'scrub', 'rinse', 'collect', 'unload', 'load_dirty', 'start_wash'], sprite: '/assets/room/indie_sink.png', size: 'w-32 h-32' },
                { id: 'stove', label: 'Kuchenka', icon: Flame, x: 67, y: 25, taskId: ['turn_off', 'cool_down'], size: 'w-24 h-28' },
                { id: 'table', label: 'Stół/Blat', icon: Coffee, x: 50, y: 70, taskId: ['check_tea', 'counter', 'clear_items', 'wipe_crumbs', 'dry_cloth', 'clean_fat'], sprite: '/assets/room/indie_table.png', size: 'w-48 h-32' },
                { id: 'cabinet', label: 'Szafka', icon: Archive, x: 35, y: 25, taskId: ['find', 'explain_self'], sprite: '/assets/room/indie_cabinet.png', size: 'w-24 h-24' },
                { id: 'window', label: 'Okno', icon: Wind, x: 92, y: 45, taskId: ['check_window', 'smoke_break'], sprite: '/assets/room/indie_window.png', size: 'w-24 h-32' },
                { id: 'peelings', label: 'Obierki', icon: Wind, x: 30, y: 75, taskId: ['sweep_floor'], sprite: '/assets/room/trash_clutter.png', size: 'w-32 h-20' },
                { id: 'door', label: 'Wyjście', icon: DoorOpen, x: 10, y: 85, taskId: ['take_out'], iconOnly: true }
            ]
        }

        if (room === 'bathroom') {
            return [
                { id: 'shower', label: 'Prysznic', icon: Droplets, x: 15, y: 30, taskId: ['drain_hair', 'mop_puddle', 'soap_pickup', 'drain_deep'], size: 'w-40 h-56' },
                { id: 'toilet', label: 'Toaleta', icon: Wind, x: 55, y: 35, taskId: ['find_brush', 'brush_scrub', 'disinfect_rim', 'toilet_final'], size: 'w-24 h-32' },
                { id: 'mirror', label: 'Lustro', icon: Sun, x: 85, y: 25, taskId: ['spray_mirror', 'polish_mirror', 'mirror_final'], size: 'w-28 h-36' },
                { id: 'floor', label: 'Podłoga', icon: Droplets, x: 50, y: 70, taskId: ['floor_mop'], iconOnly: true },
                { id: 'window_bath', label: 'Okno', icon: Wind, x: 90, y: 20, taskId: ['smoke_break'], iconOnly: true },
                { id: 'door', label: 'Wyjście', icon: DoorOpen, x: 10, y: 85, taskId: [], iconOnly: true }
            ]
        }

        if (room === 'hallway') {
            return [
                { id: 'shoe_rack', label: 'Półka na buty', icon: LayoutGrid, x: 30, y: 40, taskId: ['sort_shoes'], iconOnly: true },
                { id: 'boxes', label: 'Kartony', icon: Archive, x: 65, y: 50, taskId: ['crush_boxes'], iconOnly: true },
                { id: 'hanger', label: 'Wieszak', icon: PlusCircle, x: 85, y: 30, taskId: ['hanger_fix'], iconOnly: true },
                { id: 'balcony', label: 'Balkon', icon: Sun, x: 15, y: 25, taskId: ['smoke_break'], iconOnly: true },
                { id: 'door', label: 'Wyjście', icon: DoorOpen, x: 10, y: 85, taskId: [], iconOnly: true }
            ]
        }

        if (room === 'all') {
            return [
                { id: 'vacuum_area', label: 'Strefa odkurzania', icon: Wind, x: 50, y: 50, taskId: ['vacuum_snake', 'inspection'], iconOnly: true },
                { id: 'corridor_window', label: 'Okno', icon: Wind, x: 90, y: 30, taskId: ['smoke_break'], iconOnly: true },
                { id: 'door', label: 'Wyjście', icon: DoorOpen, x: 10, y: 85, taskId: [], iconOnly: true }
            ]
        }

        if (room === 'szymonRoom') {
            return [
                { id: 'desk', label: 'Biurko', icon: Coffee, x: 70, y: 35, taskId: ['cleanup_memory'], iconOnly: true },
                { id: 'bed', label: 'Łóżko', icon: Sun, x: 30, y: 45, taskId: [], iconOnly: true },
                { id: 'window_sz', label: 'Okno', icon: Wind, x: 85, y: 25, taskId: ['smoke_break'], iconOnly: true },
                { id: 'door', label: 'Wyjście', icon: DoorOpen, x: 10, y: 85, taskId: [], iconOnly: true }
            ]
        }

        return [
            { id: 'door', label: 'Wyjście', icon: DoorOpen, x: 10, y: 85, taskId: [], iconOnly: true }
        ]
    }

    const objects = getRoomObjects()

    const handleRoomClick = (e) => {
        if (!roomRef.current || isCleaning) return
        const rect = roomRef.current.getBoundingClientRect()
        const x = ((e.clientX - rect.left) / rect.width) * 100
        const y = ((e.clientY - rect.top) / rect.height) * 100
        setFacingLeft(x < playerPosition.x)
        setPlayerPosition({ x, y })
        setIsMoving(true)
        setIdleTime(0)
    }

    const handleObjectClick = (e, obj) => {
        e.stopPropagation()
        if (isCleaning) return
        setFacingLeft(obj.x < playerPosition.x)
        setIdleTime(0)
        const standPos = { x: obj.x, y: Math.min(92, obj.y + 10) }
        setPlayerPosition(standPos)
        setIsMoving(true)

        // Click flash feedback
        if (currentTask && obj.taskId.includes(currentTask.id)) {
            setClickFlash({ objId: obj.id, color: 'green' })
        } else if (obj.taskId.includes('smoke_break')) {
            setClickFlash({ objId: obj.id, color: 'teal' })
        } else {
            setClickFlash({ objId: obj.id, color: 'white' })
        }
        setTimeout(() => setClickFlash(null), 300)

        // Smoke break — triggers mini-game via onSmoke callback
        if (obj.taskId.includes('smoke_break')) {
            setTimeout(() => {
                setIsMoving(false)
                if (onSmoke) onSmoke()
            }, 300)
            return
        }

        if (currentTask && obj.taskId.includes(currentTask.id)) {
            setTimeout(() => {
                setIsMoving(false)
                setIsCleaning(true)
                setTimeout(() => {
                    onTaskInteract(currentTask)
                    setIsCleaning(false)
                }, 400)
            }, 300)
        } else if (obj.id === 'door') {
            setTimeout(() => {
                setIsMoving(false)
                incrementStat('escapeAttempts')
                const escapeQuotes = [
                    "Próba ucieczki? Nie tym razem, Latarnik.",
                    "Uciekasz? Michał zanotował.",
                    "Drzwi mówią: 'Wracaj do roboty.'",
                    "Wyjście awaryjne nie istnieje. Tutaj nie ma awaryjności.",
                ]
                addDialog(escapeQuotes[Math.floor(Math.random() * escapeQuotes.length)], "Michał")
            }, 300)
        } else if (obj.id === 'bed') {
            setTimeout(() => {
                setIsMoving(false)
                const bedQuotes = [
                    "Łóżko mówi: 'Wracaj.'",
                    "Drzemka? W środku sprzątania? Szymon, proszę.",
                    "Łóżko jest ciepłe i wygodne. Ale Michał patrzy.",
                    "Nie teraz. Sen to nagroda, nie opcja.",
                ]
                addDialog(bedQuotes[Math.floor(Math.random() * bedQuotes.length)], "System")
            }, 300)
        }
    }

    const springConfig = { type: "spring", stiffness: 300, damping: 30, mass: 0.8 }

    // Idle timer — tracks seconds since last action
    useEffect(() => {
        if (isMoving || isCleaning) {
            setIdleTime(0)
            return
        }
        const interval = setInterval(() => setIdleTime(t => t + 1), 1000)
        return () => clearInterval(interval)
    }, [isMoving, isCleaning])

    // Mood emoji based on state
    const moodEmoji = isCleaning ? '💪' :
        weedMeter < 30 ? '🫠' :
        isMoving ? null :
        idleTime > 8 ? '💤' :
        idleTime > 4 ? '📱' :
        null

    // 🌿 Hallucination effects — low weed meter
    useEffect(() => {
        if (weedMeter >= 30) {
            setGlitchFrame(0)
            setHallucinationEmoji(null)
            return
        }
        const glitchInterval = setInterval(() => {
            setGlitchFrame(f => (f + 1) % 6)
        }, weedMeter < 10 ? 300 : weedMeter < 20 ? 600 : 1000)

        const HALLUCINATION_EMOJIS = ['👁️', '🕷️', '👻', '🫠', '💀', '🌀', '😵‍💫', '🪳', '🐍', '🔥']
        const emojiInterval = setInterval(() => {
            if (Math.random() < (weedMeter < 10 ? 0.8 : 0.4)) {
                const emoji = HALLUCINATION_EMOJIS[Math.floor(Math.random() * HALLUCINATION_EMOJIS.length)]
                setHallucinationEmoji({
                    emoji,
                    x: 10 + Math.random() * 80,
                    y: 10 + Math.random() * 70,
                    id: Date.now()
                })
                setTimeout(() => setHallucinationEmoji(null), 1200)
            }
        }, weedMeter < 10 ? 1500 : 3000)

        return () => {
            clearInterval(glitchInterval)
            clearInterval(emojiInterval)
        }
    }, [weedMeter < 30, weedMeter < 20, weedMeter < 10])

    // Contextual action text based on current task
    const getActionText = () => {
        if (!currentTask) return "Pracuję... ✨"
        const t = currentTask.requiredTool
        if (t === 'bag') return "Worek... 🗑️"
        if (t === 'sponge') return "Szoruję... ✨"
        if (t === 'broom') return "Zamiatam... 🧹"
        if (t === 'mop') return "Mopuję... 🪣"
        if (t === 'detergent') return "Czyszczę... 🧴"
        if (t === 'wc_brush') return "Szorowanie... 🚽"
        if (currentTask.id.includes('vacuum')) return "Odkurzam... 💨"
        if (currentTask.id.includes('sort') || currentTask.id.includes('organize')) return "Sortuję... 📦"
        if (currentTask.id.includes('inspect')) return "Sprawdzam... 🔍"
        return "Pracuję... ✨"
    }

    // Clutter generation based on cleanliness
    const clutterItems = [
        { type: 'stain', src: '/assets/room/stain_1.png', x: 30, y: 60, size: 40 },
        { type: 'stain', src: '/assets/room/stain_2.png', x: 70, y: 40, size: 30 },
        { type: 'dust', src: '/assets/room/dust_bunny.png', x: 20, y: 80, size: 20 },
        { type: 'dust', src: '/assets/room/dust_bunny.png', x: 80, y: 70, size: 25 },
        { type: 'trash', src: '/assets/room/trash_clutter.png', x: 40, y: 50, size: 35 },
    ]

    return (
        <div
            ref={roomRef}
            onClick={handleRoomClick}
            className={`relative w-full h-[65vh] rounded-[3rem] border-[14px] overflow-hidden cursor-crosshair shadow-[0_40px_100px_-20px_rgba(0,0,0,0.5)] transition-all duration-1000 ${cleanliness < 50 ? 'border-[#3d2e24]' : 'border-[#9ca3af]'
                } ${weedMeter < 10 ? 'animate-pulse' : ''}`}
            style={{
                filter: weedMeter < 30
                    ? `hue-rotate(${glitchFrame * 15}deg) saturate(${1.3 + (glitchFrame % 3) * 0.2}) ${weedMeter < 10 ? 'blur(0.5px)' : ''}`
                    : 'none',
                transform: weedMeter < 15
                    ? `rotate(${(glitchFrame % 2 === 0 ? 1 : -1) * (weedMeter < 5 ? 1.5 : 0.5)}deg)`
                    : 'none',
                transition: 'filter 0.4s, transform 0.2s'
            }}
        >
            {/* Click detection layer */}
            <div className="absolute inset-0 z-0 pointer-events-auto" />

            {/* Premium Wood Floor */}
            <div
                className="absolute inset-0 z-0 transition-opacity duration-1000"
                style={{
                    backgroundColor: '#3d2b1f',
                    backgroundImage: `url('/assets/room/floor_wood.png')`,
                    backgroundSize: '300px',
                    backgroundRepeat: 'repeat',
                    opacity: cleanliness < 50 ? 0.7 : 0.9
                }}
            >
                <div className="absolute inset-0 bg-black/30 mix-blend-multiply" />
            </div>

            {/* Dynamic Clutter Layer */}
            <AnimatePresence>
                {cleanliness < 80 && clutterItems.map((item, idx) => (
                    <motion.img
                        key={`clutter-${idx}`}
                        src={item.src}
                        initial={{ opacity: 0, scale: 0 }}
                        animate={{
                            opacity: (80 - cleanliness) / 80,
                            scale: 1,
                            filter: cleanliness < 30 ? 'grayscale(0)' : 'grayscale(0.5)'
                        }}
                        exit={{ opacity: 0, scale: 0 }}
                        className="absolute pointer-events-none z-1 mix-blend-multiply"
                        style={{
                            left: `${item.x}%`,
                            top: `${item.y}%`,
                            width: `${item.size}px`,
                            transform: 'translate(-50%, -50%)'
                        }}
                    />
                ))}
            </AnimatePresence>

            {/* Ambient Lighting */}
            <div className="absolute inset-0 pointer-events-none z-40 bg-gradient-to-br from-white/10 via-transparent to-black/30" />
            <div className="absolute top-0 right-0 w-64 h-full bg-gradient-to-l from-yellow-500/10 to-transparent pointer-events-none z-40" />

            {/* 🌿 Hallucination Overlay — low weed effects */}
            {weedMeter < 30 && (
                <>
                    {/* Pulsing vignette */}
                    <motion.div
                        animate={{
                            opacity: [0.2, 0.5, 0.2],
                            background: weedMeter < 10
                                ? ['radial-gradient(circle, transparent 30%, rgba(139,0,0,0.6) 100%)',
                                   'radial-gradient(circle, transparent 20%, rgba(139,0,0,0.8) 100%)',
                                   'radial-gradient(circle, transparent 30%, rgba(139,0,0,0.6) 100%)']
                                : ['radial-gradient(circle, transparent 40%, rgba(0,50,0,0.4) 100%)',
                                   'radial-gradient(circle, transparent 30%, rgba(0,80,0,0.5) 100%)',
                                   'radial-gradient(circle, transparent 40%, rgba(0,50,0,0.4) 100%)']
                        }}
                        transition={{ duration: weedMeter < 10 ? 1.5 : 3, repeat: Infinity }}
                        className="absolute inset-0 pointer-events-none z-50"
                    />
                    {/* Random floating hallucination emoji */}
                    <AnimatePresence>
                        {hallucinationEmoji && (
                            <motion.div
                                key={hallucinationEmoji.id}
                                initial={{ opacity: 0, scale: 0, rotate: -180 }}
                                animate={{ opacity: 0.7, scale: 1.5, rotate: 0, y: -30 }}
                                exit={{ opacity: 0, scale: 0, rotate: 180 }}
                                transition={{ duration: 0.8 }}
                                className="absolute pointer-events-none z-50 text-4xl"
                                style={{ left: `${hallucinationEmoji.x}%`, top: `${hallucinationEmoji.y}%` }}
                            >
                                {hallucinationEmoji.emoji}
                            </motion.div>
                        )}
                    </AnimatePresence>
                    {/* Glitch scan lines */}
                    {weedMeter < 15 && (
                        <motion.div
                            animate={{ opacity: [0, 0.15, 0] }}
                            transition={{ duration: 0.3, repeat: Infinity, repeatDelay: 1.5 }}
                            className="absolute inset-0 pointer-events-none z-50"
                            style={{
                                background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,255,0,0.03) 2px, rgba(0,255,0,0.03) 4px)'
                            }}
                        />
                    )}
                    {/* "Potrzebuję przerwy" text flash */}
                    {weedMeter < 10 && glitchFrame === 0 && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: [0, 0.6, 0] }}
                            transition={{ duration: 2 }}
                            className="absolute inset-0 flex items-center justify-center pointer-events-none z-50"
                        >
                            <span className="text-red-500/60 text-4xl font-black uppercase tracking-widest rotate-[-5deg]">
                                POTRZEBUJĘ PRZERWY
                            </span>
                        </motion.div>
                    )}
                </>
            )}

            {/* Room Branding */}
            <div className="absolute top-0 left-0 w-full h-10 bg-black/40 flex items-center justify-between px-8 border-b border-white/10 z-40 backdrop-blur-md">
                <span className="text-[10px] uppercase font-black tracking-[0.8em] text-white/40 italic">Sector 4B - Latarnia Residence</span>
                <div className="flex gap-2">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                    <div className="w-2 h-2 rounded-full bg-emerald-500/30" />
                </div>
            </div>

            {/* Room Objects (Sprites) */}
            {objects.map(obj => {
                const isActiveTask = currentTask && obj.taskId.includes(currentTask.id)
                const isSmokable = obj.taskId.includes('smoke_break') && weedMeter < 60
                const isHighlighted = isActiveTask || isSmokable

                return (
                <motion.div
                    key={obj.id}
                    className="absolute group z-10"
                    style={{ left: `${obj.x}%`, top: `${obj.y}%`, transform: 'translate(-50%, -50%)' }}
                >
                    <motion.button
                        whileHover={isHighlighted ? { scale: 1.1, y: -10 } : { scale: 1.02, y: -2 }}
                        whileTap={isHighlighted ? { scale: 0.92 } : { scale: 0.98 }}
                        onClick={(e) => handleObjectClick(e, obj)}
                        className={`relative flex items-center justify-center transition-all ${
                            obj.iconOnly
                                ? `w-16 h-16 rounded-2xl border-4 ${isHighlighted ? 'bg-amber-900 border-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.3)]' : 'bg-slate-800/70 border-slate-700'}`
                                : ''
                        } ${isHighlighted ? 'cursor-pointer' : 'cursor-default opacity-60'}`}
                    >
                        {obj.sprite ? (
                            <div className={`relative ${obj.size} mix-blend-multiply drop-shadow-[0_20px_35px_rgba(0,0,0,0.5)] transition-all group-hover:drop-shadow-[0_30px_50px_rgba(0,0,0,0.7)]`}>
                                <img
                                    src={obj.sprite}
                                    alt={obj.label}
                                    className="w-full h-full object-contain"
                                    style={{ filter: cleanliness < 50 ? 'brightness(0.8) contrast(1.2)' : 'none' }}
                                />
                                {/* Bottom Shadow - Floor Anchor */}
                                <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-[90%] h-3 bg-black/60 rounded-full blur-md -z-10" />
                            </div>
                        ) : obj.id === 'stove' ? (
                            <div className="w-24 h-28 bg-gradient-to-br from-slate-700 to-slate-900 rounded-xl border-[5px] border-slate-800 shadow-[0_30px_60px_rgba(0,0,0,0.8),inset_0_-8px_0_rgba(0,0,0,0.5)] relative overflow-hidden group">
                                <div className="absolute top-0 w-full h-3 bg-slate-950 flex justify-around items-center px-1">
                                    <div className="w-4 h-1.5 bg-red-500/20 rounded-full blur-[1px] animate-pulse" />
                                    <div className="w-4 h-1.5 bg-red-500/20 rounded-full blur-[1px] animate-pulse delay-75" />
                                </div>
                                <div className="absolute top-8 left-2 right-2 bottom-4 bg-slate-950/90 rounded-lg border-2 border-slate-700 flex flex-col items-center justify-center overflow-hidden">
                                    <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/5 to-transparent shadow-[inset_0_0_20px_rgba(0,0,0,0.6)]" />
                                    <obj.icon className="text-amber-500/60 drop-shadow-[0_0_15px_rgba(245,158,11,0.3)] animate-pulse" size={32} />
                                    <div className="absolute top-2 w-12 h-1 bg-slate-700 rounded-full" />
                                </div>
                                <div className="absolute top-3 w-full flex justify-around px-2">
                                    {[...Array(4)].map((_, i) => (
                                        <div key={i} className="w-2 h-2 rounded-full bg-slate-600 border border-slate-500 shadow-inner" />
                                    ))}
                                </div>
                            </div>
                        ) : obj.id === 'shower' ? (
                            /* Premium CSS Shower Composition */
                            <div className="w-40 h-56 bg-white/5 rounded-t-3xl border-x-[8px] border-t-[8px] border-slate-300/30 backdrop-blur-sm relative overflow-hidden group shadow-[inset_0_20px_40px_rgba(255,255,255,0.1)]">
                                {/* Water droplets/steam effect */}
                                <div className="absolute inset-0 bg-gradient-to-b from-blue-300/5 to-transparent shadow-[inset_0_0_50px_rgba(255,255,255,0.05)]" />
                                {/* Shower Head */}
                                <div className="absolute top-4 left-1/2 -translate-x-1/2 w-12 h-6 bg-slate-400 rounded-lg border-2 border-slate-300 shadow-md">
                                    <div className="absolute bottom-[-10px] left-1/2 -translate-x-1/2 w-4 h-10 bg-blue-400/20 blur-[2px] animate-pulse" />
                                </div>
                                {/* Glass shine */}
                                <div className="absolute top-0 right-4 w-8 h-full bg-white/10 -skew-x-12" />
                                <obj.icon className="absolute bottom-8 left-1/2 -translate-x-1/2 text-blue-400 opacity-40 animate-pulse" size={48} />
                                {/* Bottom Shadow */}
                                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-[110%] h-4 bg-black/40 rounded-full blur-xl -z-10" />
                            </div>
                        ) : obj.id === 'toilet' ? (
                            /* Premium CSS Toilet Composition */
                            <div className="w-24 h-32 flex flex-col items-center group relative">
                                {/* Tank */}
                                <div className="w-20 h-12 bg-gradient-to-br from-slate-50 to-slate-200 rounded-t-lg border-[4px] border-slate-300 shadow-md" />
                                {/* Bowl */}
                                <div className="w-24 h-24 bg-gradient-to-b from-slate-100 to-slate-300 rounded-[2.5rem] border-[6px] border-slate-300 -mt-2 shadow-[0_20px_40px_rgba(0,0,0,0.3),inset_0_-10px_20px_rgba(0,0,0,0.1)] flex items-center justify-center relative overflow-hidden">
                                    <div className="absolute top-2 w-3/4 h-3/4 bg-blue-100/30 rounded-full blur-sm" />
                                    <obj.icon className="text-slate-400/50" size={32} />
                                </div>
                                {/* Bottom Shadow */}
                                <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-[120%] h-4 bg-black/40 rounded-full blur-xl -z-10" />
                            </div>
                        ) : obj.id === 'mirror' ? (
                            /* Premium CSS Mirror Composition */
                            <div className="w-28 h-36 bg-slate-800 rounded-[2rem] border-[8px] border-[#c0c0c0] shadow-[0_30px_60px_rgba(0,0,0,0.5),inset_0_10px_30px_rgba(0,0,0,0.4)] relative overflow-hidden group">
                                {/* Reflection Overlay */}
                                <div className="absolute inset-0 bg-gradient-to-tr from-blue-400/20 via-sky-200/5 to-transparent shadow-[inset_0_0_20px_rgba(0,0,0,0.6)]" />
                                <div className="absolute top-4 right-4 w-12 h-20 bg-white/10 -skew-x-12 blur-[1px]" />
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <obj.icon className="text-white/30 animate-pulse" size={40} />
                                </div>
                                {/* Dirt layer (for polish mission) - dynamic based on cleanliness */}
                                <div
                                    className="absolute inset-2 bg-slate-900/40 rounded-[1.5rem] backdrop-blur-[2px] shadow-[inset_0_0_10px_rgba(0,0,0,0.5)] transition-opacity duration-1000"
                                    style={{ opacity: cleanliness < 90 ? (100 - cleanliness) / 100 : 0 }}
                                />
                            </div>
                        ) : (
                            <div className="w-16 h-16 bg-amber-900/90 rounded-2xl border-[5px] border-amber-950 flex items-center justify-center shadow-[0_15px_30px_rgba(0,0,0,0.4)] overflow-hidden relative">
                                <div className="absolute top-0 w-full h-1/2 bg-white/5" />
                                <obj.icon className="text-white/95" size={32} />
                            </div>
                        )}

                        {/* Label */}
                        <div className="absolute -bottom-14 left-1/2 -translate-x-1/2 bg-slate-900/95 px-4 py-2 rounded-xl text-[10px] text-white font-black uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-all pointer-events-none border border-white/10 shadow-2xl scale-75 group-hover:scale-100 whitespace-nowrap z-50 ring-1 ring-white/10">
                            {obj.label}
                        </div>

                        {/* Highlight Glow */}
                        {isHighlighted && (
                            <motion.div
                                animate={{ opacity: [0.3, 0.6, 0.3], scale: [1, 1.2, 1] }}
                                transition={{ duration: 2, repeat: Infinity }}
                                className={`absolute -inset-4 rounded-[3rem] blur-2xl pointer-events-none ${
                                    isSmokable && !isActiveTask ? 'bg-emerald-400/20' : 'bg-amber-400/30'
                                }`}
                            />
                        )}

                        {/* 🌿 Weed Deficiency Beacon — smoke break objects */}
                        {isSmokable && weedMeter < 40 && (
                            <motion.div
                                animate={{ y: [0, -8, 0], scale: [1, 1.15, 1] }}
                                transition={{ duration: 1.5, repeat: Infinity }}
                                className="absolute -top-12 left-1/2 -translate-x-1/2 z-30 pointer-events-none flex flex-col items-center"
                            >
                                <span className={`text-3xl drop-shadow-[0_0_12px_rgba(34,197,94,0.6)] ${weedMeter < 15 ? 'animate-bounce' : ''}`}>
                                    🌿
                                </span>
                                {weedMeter < 20 && (
                                    <span className="text-[8px] text-emerald-400 font-black uppercase tracking-wider bg-emerald-500/20 px-2 py-0.5 rounded-full border border-emerald-500/30 mt-1 whitespace-nowrap">
                                        IDŹ TU!
                                    </span>
                                )}
                            </motion.div>
                        )}

                        {/* Click Flash */}
                        {clickFlash?.objId === obj.id && (
                            <motion.div
                                key={`flash-${Date.now()}`}
                                initial={{ opacity: 0.7 }}
                                animate={{ opacity: 0 }}
                                transition={{ duration: 0.3 }}
                                className={`absolute inset-0 rounded-2xl pointer-events-none z-30 ${
                                    clickFlash.color === 'green' ? 'bg-emerald-400/40' :
                                    clickFlash.color === 'teal' ? 'bg-teal-400/30' :
                                    'bg-white/20'
                                }`}
                            />
                        )}

                        {/* Task Indicator */}
                        {isActiveTask && (
                            <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                className={`absolute -top-4 -right-4 w-12 h-12 rounded-full flex items-center justify-center text-white text-lg font-black shadow-lg border-2 border-white z-20 
                                    ${inventory[selectedToolSlot]?.type === currentTask.requiredTool || !currentTask.requiredTool
                                        ? 'bg-amber-500 shadow-amber-500/50'
                                        : 'bg-red-500 shadow-red-500/50 animate-bounce'
                                    }`}
                            >
                                {currentTask.requiredTool ? (
                                    <div className="scale-75">
                                        {/* Show required tool icon if wrong tool selected */}
                                        {currentTask.requiredTool === 'bag' && <Trash2 size={24} />}
                                        {currentTask.requiredTool === 'sponge' && <Brush size={24} />}
                                        {currentTask.requiredTool === 'broom' && <Wind size={24} />}
                                        {currentTask.requiredTool === 'mop' && <Droplets size={24} />}
                                        {currentTask.requiredTool === 'wc_brush' && <Eraser size={24} />}
                                        {currentTask.requiredTool === 'detergent' && <Shield size={24} />}
                                        {!['bag', 'sponge', 'broom', 'mop', 'wc_brush', 'detergent'].includes(currentTask.requiredTool) && '!'}
                                    </div>
                                ) : '!'}
                            </motion.div>
                        )}
                    </motion.button>
                </motion.div>
                )
            })}

            {/* Character (Szymon) - Premium Humanoid Refinement */}
            <motion.div
                animate={{ left: `${playerPosition.x}%`, top: `${playerPosition.y}%` }}
                transition={springConfig}
                className="absolute w-24 h-40 z-30 pointer-events-none"
                style={{ transform: 'translate(-50%, -90%)' }}
            >
                <div className="relative w-full h-full flex flex-col items-center">
                    {/* Mood emoji bubble */}
                    <AnimatePresence>
                        {moodEmoji && (
                            <motion.div
                                key={moodEmoji}
                                initial={{ scale: 0, y: 5 }}
                                animate={{ scale: 1, y: [0, -3, 0] }}
                                exit={{ scale: 0 }}
                                transition={{ y: { duration: 2, repeat: Infinity } }}
                                className="absolute -top-16 text-2xl drop-shadow-md pointer-events-none z-50"
                            >
                                {moodEmoji}
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <AnimatePresence>
                        {(isMoving || isCleaning) && (
                            <motion.div
                                initial={{ opacity: 0, y: 10, scale: 0.5 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="absolute -top-12 bg-white text-slate-900 text-[10px] font-black px-5 py-2 rounded-2xl whitespace-nowrap shadow-2xl border-2 border-slate-200 uppercase tracking-tight z-50"
                            >
                                {isCleaning ? getActionText() : "W drodze... 🏃"}
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Humanoid Body Composition — flips based on movement direction */}
                    <div style={{ transform: facingLeft ? 'scaleX(-1)' : 'none' }} className="transition-transform duration-200">
                    <div className="relative flex flex-col items-center mt-4">

                        {/* 1. HEAD */}
                        <motion.div
                            animate={isMoving ? { rotate: [-5, 5, -5] } : isCleaning ? { rotate: [10, -10, 10] } : { y: [0, -2, 0] }}
                            transition={{ duration: 0.4, repeat: Infinity }}
                            className="w-14 h-14 bg-amber-300 rounded-full border-4 border-amber-600 shadow-lg relative z-20 flex items-center justify-center overflow-hidden"
                        >
                            {avatar && (avatar.startsWith('data:') || avatar.startsWith('http')) ? (
                                <img src={avatar} alt="Szymon" className="w-full h-full object-cover" />
                            ) : (
                                <span className="text-2xl drop-shadow-md">{avatar || '🧑‍🦱'}</span>
                            )}
                        </motion.div>

                        {/* 2. TORSO */}
                        <motion.div
                            animate={isMoving ? { skewX: [-5, 5, -5], scaleY: [1, 1.05, 1] } : isCleaning ? { scaleY: [1, 0.8, 1], rotate: [2, -2, 2] } : { scaleY: [1, 1.03, 1] }}
                            transition={{ duration: 0.4, repeat: Infinity }}
                            className="w-20 h-24 bg-gradient-to-br from-amber-400 to-amber-600 rounded-[2.5rem] border-4 border-amber-700 -mt-2 shadow-xl relative z-10 overflow-hidden"
                        >
                            <div className="absolute top-0 left-0 w-full h-1/2 bg-white/10" />
                            {/* Cleaning Effect */}
                            <AnimatePresence>
                                {isCleaning && (
                                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1.5 }} exit={{ scale: 0 }} className="absolute -right-1 -top-1 text-3xl z-40">
                                        🧼
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.div>

                        {/* 3. LEGS / FEET */}
                        <div className="flex gap-4 -mt-2">
                            <motion.div
                                animate={isMoving ? { y: [0, -10, 0] } : {}}
                                transition={{ duration: 0.2, repeat: Infinity, delay: 0 }}
                                className="w-6 h-10 bg-amber-700 rounded-full border-2 border-amber-900 shadow-md"
                            />
                            <motion.div
                                animate={isMoving ? { y: [0, -10, 0] } : {}}
                                transition={{ duration: 0.2, repeat: Infinity, delay: 0.1 }}
                                className="w-6 h-10 bg-amber-700 rounded-full border-2 border-amber-900 shadow-md"
                            />
                        </div>
                    </div>
                    </div>

                    {/* Natural Shadow */}
                    <div className="w-24 h-6 bg-black/40 rounded-full blur-xl -mt-2" />

                    {/* Floating Name Tag */}
                    <div className="mt-4 bg-slate-900/95 border border-white/20 px-5 py-2 rounded-full shadow-2xl backdrop-blur-sm">
                        <span className="text-[10px] text-white font-black uppercase tracking-[0.2em]">{username}</span>
                    </div>
                </div>
            </motion.div>

            {/* Ripple Effects on Click */}
            <AnimatePresence>
                {isMoving && (
                    <motion.div
                        key={`ripple-${Date.now()}`}
                        initial={{ scale: 0.2, opacity: 0.6 }}
                        animate={{ scale: 2.5, opacity: 0 }}
                        className="absolute w-16 h-16 border-4 border-white/30 rounded-full pointer-events-none z-10"
                        style={{ left: `${playerPosition.x}%`, top: `${playerPosition.y}%`, transform: 'translate(-50%, -50%)' }}
                    />
                )}
            </AnimatePresence>

            {/* Cleaning Particles (Sparkles) */}
            <div className="absolute inset-0 pointer-events-none z-50">
                {isCleaning && [...Array(12)].map((_, i) => (
                    <motion.div
                        key={`spark-${i}`}
                        initial={{ opacity: 0, x: playerPosition.x + '%', y: (playerPosition.y - 10) + '%' }}
                        animate={{
                            opacity: [0, 1, 0],
                            x: [(playerPosition.x) + '%', (playerPosition.x + (Math.random() * 30 - 15)) + '%'],
                            y: [(playerPosition.y - 10) + '%', (playerPosition.y - 30 - Math.random() * 30) + '%']
                        }}
                        transition={{ duration: 1, repeat: Infinity, delay: i * 0.08 }}
                        className="absolute w-3 h-3 bg-yellow-300 rounded-full blur-[1px] shadow-[0_0_10px_#fde047]"
                    />
                ))}
            </div>
        </div>
    )
}

export default RoomLayout
