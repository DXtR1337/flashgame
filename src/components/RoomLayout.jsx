import React, { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useGameStore } from '../store/useGameStore'
import { Search, Trash2, Refrigerator, Coffee, Utensils, DoorOpen, Droplets, Wind, Sun, LayoutGrid, Archive, PlusCircle, Flame, Brush, MapPin, Shield, Eraser } from 'lucide-react'

// Flavor text for inactive room objects — triggered on click when no active task
const INACTIVE_FLAVOR = {
    trash: ["Kosz. Pełny. Jak zwykle.", "Zapach unosi się w powietrzu. Nie jest to perfumy.", "Śmieci patrzą na Ciebie z wyrzutem."],
    fridge: ["Lodówka mówi: 'Mam dość otwierania i zamykania.'", "Coś brzęczy w środku. Lepiej nie sprawdzać.", "Lodówka wygląda na zmęczoną życiem."],
    sink: ["Zlew jest... mokry. To normalne.", "Stos naczyń patrzy na Ciebie z nadzieją.", "Kran kapie. Miarowo. Jak zegar."],
    stove: ["Kuchenka jest wyłączona. Chyba.", "Na palniku coś się przypaliło. Kiedyś.", "Szymon boi się kuchenki. Słusznie."],
    table: ["Na stole: 3 kubki, talerz, i resztki nadziei.", "Blat pamięta lepsze czasy.", "Okruchy tworzą konstelacje."],
    cabinet: ["W szafce: 2 garnki i tajemnica.", "Szymon otwiera szafkę. Zamyka szafkę.", "Drzwiczki skrzypią dramatycznie."],
    shower: ["Prysznic. Mokro. Ślisko. Niebezpiecznie.", "Woda leci. Szymon patrzy. Nic się nie dzieje.", "Odpływ boi się Szymona."],
    toilet: ["Toaleta wygląda na obrażoną.", "Szymon i toaleta mają skomplikowaną relację.", "Niektóre bitwy zostawiają blizny."],
    mirror: ["Szymon patrzy w lustro. Lustro patrzy w Szymona.", "Odbicie ma lepszą fryzurę.", "Kto to? A, to ja."],
    shoe_rack: ["Buty. Dużo butów. Żadne nie na swoim miejscu.", "Półka na buty? Bardziej jak cmentarz butów.", "W pudłach: 3 pary butów, 2 lampy IKEA, i sens życia."],
    boxes: ["W pudłach: wspomnienia z Allegro.", "Kartony Amazon z 2024. Nigdy nie rozpakowane.", "Te pudła tu zamieszkały na stałe."],
    hanger: ["Wieszak. Trzy kurtki. Siedem toreb. Zero porządku.", "Wieszak wygląda na przeciążonego emocjonalnie.", "Pod kurtkami jest ściana. Podobno."],
    desk: ["Na biurku: laptop, 7 kubków, rachunek za prąd z marca.", "Biurko znika pod warstwą... rzeczy.", "Kiedyś tu stał monitor. Teraz stoją kubki."],
    window: ["Szymon tęskni za wolnością.", "Za oknem jest świat. Piękny, czysty świat.", "Okno jest brudne. Ale widok ładny."],
}

const CLUTTER_REACTIONS = {
    '👕': ["To koszulka z koncertu Dawida Podsiadły. 2019.", "Czysta? Brudna? Szara strefa."],
    '🧦': ["Samotna skarpeta. Jej para zaginęła w 2023.", "Skarpeta-sierota szuka domu."],
    '👖': ["Spodnie. Ostatnio prane... nie pamiętam.", "To nie są moje spodnie. Chyba."],
    '🍕': ["Pizza z zeszłego tygodnia. Jeszcze jadalna? ...nie.", "Archeologia kulinarna."],
    '🎮': ["Pad do PS5. Jedyna czysta rzecz w pokoju.", "Szymon chwyta pada odruchowo."],
    '📱': ["Stary telefon. 847 nieprzeczytanych od mamy.", "Ładowarka jest... gdzieś."],
    '🥫': ["Puszka fasoli. Awaryjny zapas na apokalipsę.", "Data ważności: optymistyczna."],
    '📦': ["Paczka z Allegro. Nigdy nie otwarta.", "Co w środku? Nikt nie pamięta."],
    '🧃': ["Sok jabłkowy. Prawdopodobnie.", "To już nie jest sok. To eksperyment."],
    '👟': ["But. Bez pary. Smutny but.", "Gdzie jest drugi? Nikt nie wie."],
    '🎧': ["Słuchawki. Kabel splątany w wymiarze 4D.", "Szymon słucha: szum. Bo bateria padła."],
    '📄': ["Rachunek za prąd. Nieopłacony.", "Kartka z listą zakupów: piwo, chipsy, piwo."],
    '🗑️': ["Mini kosz. Pełny. Jak duży kosz.", "Śmieci w śmieciach. Metaśmieci."],
}

const RoomLayout = ({ mission, currentTask, onTaskInteract, onSmoke }) => {
    const { username, roomStates, incrementStat, addDialog, dialogs, inventory, selectedToolSlot, weedMeter, setGameState,
            layoutEditMode, layoutOverrides, layoutSelectedId, setLayoutOverride, setLayoutSelectedId, timeOfDay } = useGameStore()
    const [playerPosition, setPlayerPosition] = useState({ x: 50, y: 80 })
    const [isMoving, setIsMoving] = useState(false)
    const [isCleaning, setIsCleaning] = useState(false)
    const [facingLeft, setFacingLeft] = useState(false)
    const [idleTime, setIdleTime] = useState(0)
    const [clickFlash, setClickFlash] = useState(null)
    const [spriteFrame, setSpriteFrame] = useState(0)
    const [glitchFrame, setGlitchFrame] = useState(0)
    const [hallucinationEmoji, setHallucinationEmoji] = useState(null)
    const [bartekAttack, setBartekAttack] = useState(null) // null | 1 | 2 | 3
    const roomRef = useRef(null)
    const bartekClicks = useRef(0)

    // Determine current room and its cleanliness
    const currentRoomKey = mission?.room || 'kitchen'
    const roomState = roomStates[currentRoomKey] || { total: 0 }
    const cleanliness = roomState.total || 0

    // Objects in the room based on mission/act/room
    const getRoomObjects = () => {
        const room = mission?.room || 'kitchen'

        if (room === 'kitchen') {
            return [
                { id: 'trash', label: 'Kosz', icon: Trash2, x: 21.8, y: 65.5, taskId: ['dispose', 'check_trash', 'prepare', 'open_trash', 'bind_bag', 'new_bag', 'trash_waves', 'collect_dead'], sprite: '/assets/room/indie_trash.png', size: 'w-[64px] h-[92px]' },
                { id: 'fridge', label: 'Lodówka', icon: Refrigerator, x: 62.2, y: 23.5, taskId: ['open_fridge', 'remove_mold', 'clean_shelves', 'disinfect', 'check_dates', 'wipe_spills', 'organize', 'open_fridge', 'wipe_walls'], sprite: '/assets/room/indie_fridge.png', size: 'w-28 h-40' },
                { id: 'sink', label: 'Zlew', icon: Droplets, x: 91.2, y: 23.7, taskId: ['scrape', 'load', 'start_mach', 'check_drain', 'scrub', 'rinse', 'collect', 'unload', 'load_dirty', 'start_wash'], sprite: '/assets/room/indie_sink.png', size: 'w-28 h-24' },
                { id: 'stove', label: 'Kuchenka', icon: Flame, x: 77.4, y: 25.1, taskId: ['turn_off', 'cool_down'], sprite: '/assets/room/indie_stove.png', size: 'w-24 h-28' },
                { id: 'table', label: 'Stół/Blat', icon: Coffee, x: 83.4, y: 75.1, taskId: ['check_tea', 'counter', 'clear_items', 'wipe_crumbs', 'dry_cloth', 'clean_fat'], sprite: '/assets/room/indie_table.png', size: 'w-[236px] h-[172px]' },
                { id: 'cabinet', label: 'Szafka', icon: Archive, x: 22.9, y: 27.4, taskId: ['find', 'explain_self'], sprite: '/assets/room/indie_cabinet.png', size: 'w-[200px] h-[236px]' },
                { id: 'window', label: 'Okno', icon: Wind, x: 43.3, y: 13.2, taskId: ['check_window', 'smoke_break'], sprite: '/assets/room/indie_window.png', size: 'w-20 h-24' },
                { id: 'peelings', label: 'Obierki', icon: Wind, x: 63.1, y: 77.8, taskId: ['sweep_floor'], sprite: '/assets/room/trash_clutter.png', size: 'w-[64px] h-[44px]' },
                { id: 'door', label: 'Wyjście', icon: DoorOpen, x: 10, y: 85, taskId: ['take_out'], iconOnly: true }
            ]
        }

        if (room === 'bathroom') {
            return [
                { id: 'shower', label: 'Prysznic', icon: Droplets, x: 87.2, y: 42.9, taskId: ['drain_hair', 'mop_puddle', 'soap_pickup', 'drain_deep'], sprite: '/assets/room/indie_shower.png', size: 'w-[168px] h-[244px]' },
                { id: 'toilet', label: 'Toaleta', icon: Wind, x: 86.4, y: 85.6, taskId: ['find_brush', 'brush_scrub', 'hard_stain', 'disinfect_rim', 'toilet_final'], sprite: '/assets/room/indie_toilet.png', size: 'w-[300px] h-[432px]' },
                { id: 'mirror', label: 'Lustro', icon: Sun, x: 63, y: 21.4, taskId: ['spray_mirror', 'polish_mirror', 'mirror_final'], sprite: '/assets/room/indie_mirror.png', size: 'w-24 h-32' },
                { id: 'floor', label: 'Podłoga', icon: Droplets, x: 50, y: 70, taskId: ['floor_mop'], iconOnly: true },
                { id: 'window_bath', label: 'Okno', icon: Wind, x: 90, y: 20, taskId: ['smoke_break'], iconOnly: true },
                { id: 'door', label: 'Wyjście', icon: DoorOpen, x: 10, y: 85, taskId: [], iconOnly: true }
            ]
        }

        if (room === 'hallway') {
            return [
                { id: 'shoe_rack', label: 'Półka na buty', icon: LayoutGrid, x: 70.8, y: 93.3, taskId: ['sort_shoes'], sprite: '/assets/room/indie_shoe_rack.png', size: 'w-28 h-28' },
                { id: 'boxes', label: 'Kartony', icon: Archive, x: 93.8, y: 54.3, taskId: ['crush_boxes'], sprite: '/assets/room/indie_boxes.png', size: 'w-24 h-32' },
                { id: 'hanger', label: 'Wieszak', icon: PlusCircle, x: 71, y: 35.1, taskId: ['hanger_fix'], sprite: '/assets/room/indie_hanger.png', size: 'w-[128px] h-[184px]' },
                { id: 'bartek_lying', label: 'Bartek', icon: Sun, x: 13.5, y: 90.5, taskId: [], sprite: '/assets/portraits/bartek_cathouse.png', size: 'w-[284px] h-[204px]', isBartek: true },
                { id: 'balcony', label: 'Balkon', icon: Sun, x: 15, y: 25, taskId: ['smoke_break'], iconOnly: true },
                { id: 'door', label: 'Wyjście', icon: DoorOpen, x: 10, y: 85, taskId: [], iconOnly: true }
            ]
        }

        if (room === 'all') {
            return [
                { id: 'vacuum_area', label: 'Strefa odkurzania', icon: Wind, x: 50, y: 50, taskId: ['vacuum_snake', 'inspection', 'inspection_kitchen', 'inspection_bathroom'], iconOnly: true },
                { id: 'corridor_door', label: 'Drzwi wejściowe', icon: DoorOpen, x: 30, y: 40, taskId: ['stall_pawel'], iconOnly: true },
                { id: 'corridor_window', label: 'Okno', icon: Wind, x: 90, y: 30, taskId: ['smoke_break'], iconOnly: true },
                { id: 'door', label: 'Wyjście', icon: DoorOpen, x: 10, y: 85, taskId: [], iconOnly: true }
            ]
        }

        if (room === 'szymonRoom') {
            return [
                { id: 'desk', label: 'Biurko', icon: Coffee, x: 62.3, y: 32.8, taskId: ['cleanup_memory'], sprite: '/assets/room/indie_desk.png', size: 'w-[280px] h-[216px]' },
                { id: 'bed', label: 'Łóżko', icon: Sun, x: 85, y: 65.5, taskId: [], sprite: '/assets/room/indie_bed.png', size: 'w-[248px] h-[132px]' },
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
        if (layoutEditMode) { setLayoutSelectedId(null); return }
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
        } else if (obj.isBartek) {
            bartekClicks.current++
            const clicks = bartekClicks.current
            setTimeout(() => {
                setIsMoving(false)
                if (clicks >= 5) {
                    addDialog("*syczy* NIE DOTYKAJ MNIE GDY LEŻĘ!", "Bartek")
                    setBartekAttack(1)
                    setTimeout(() => setBartekAttack(3), 700)   // pin down / grab
                    setTimeout(() => setBartekAttack(2), 1400)  // face attack / eat head
                    setTimeout(() => {
                        setBartekAttack(null)
                        setGameState('gameover')
                    }, 2400)
                    bartekClicks.current = 0
                } else {
                    const bartekMumbles = [
                        "*mruczy cicho* ...mmmrrr...",
                        "*burczy* ...odejdź...",
                        "Zzzz... wino... zzz...",
                        "*mruczy głośniej* ...zostaw mnie...",
                        "*otwiera jedno oko* ...jeszcze raz to dotkniesz...",
                    ]
                    addDialog(bartekMumbles[Math.min(clicks - 1, bartekMumbles.length - 1)], "Bartek")
                }
            }, 300)
        } else {
            // Flavor text for any inactive object
            setTimeout(() => {
                setIsMoving(false)
                const pool = INACTIVE_FLAVOR[obj.id] || INACTIVE_FLAVOR[obj.id.replace(/_bath|_sz/, '')] || ["Nic ciekawego. Na razie."]
                addDialog(pool[Math.floor(Math.random() * pool.length)], "System")
                incrementStat('inactiveClicks')
            }, 300)
        }
    }

    // ============== LAYOUT EDITOR HANDLERS ==============

    const handleEditMouseDown = (e, obj) => {
        e.stopPropagation()
        e.preventDefault()
        setLayoutSelectedId(obj.id)
        const startX = e.clientX
        const startY = e.clientY
        const rect = roomRef.current.getBoundingClientRect()
        const ov = layoutOverrides[currentRoomKey]?.[obj.id] || {}
        const startOX = ov.x ?? obj.x
        const startOY = ov.y ?? obj.y

        const onMove = (me) => {
            const dx = ((me.clientX - startX) / rect.width) * 100
            const dy = ((me.clientY - startY) / rect.height) * 100
            setLayoutOverride(currentRoomKey, obj.id, {
                x: Math.round((startOX + dx) * 10) / 10,
                y: Math.round((startOY + dy) * 10) / 10
            })
        }
        const onUp = () => {
            window.removeEventListener('mousemove', onMove)
            window.removeEventListener('mouseup', onUp)
        }
        window.addEventListener('mousemove', onMove)
        window.addEventListener('mouseup', onUp)
    }

    const handleResizeStart = (e, obj, corner) => {
        e.stopPropagation()
        e.preventDefault()
        const startX = e.clientX
        const startY = e.clientY
        const ov = layoutOverrides[currentRoomKey]?.[obj.id] || {}
        const defSize = parseTwSize(obj.size)
        const startW = ov.w ?? defSize.w
        const startH = ov.h ?? defSize.h

        const onMove = (me) => {
            const dx = me.clientX - startX
            const dy = me.clientY - startY
            let newW = startW, newH = startH
            if (corner.includes('e')) newW = startW + dx
            if (corner.includes('w')) newW = startW - dx
            if (corner.includes('s')) newH = startH + dy
            if (corner.includes('n')) newH = startH - dy
            newW = Math.max(16, Math.round(newW / 4) * 4)
            newH = Math.max(16, Math.round(newH / 4) * 4)
            setLayoutOverride(currentRoomKey, obj.id, { w: newW, h: newH })
        }
        const onUp = () => {
            window.removeEventListener('mousemove', onMove)
            window.removeEventListener('mouseup', onUp)
        }
        window.addEventListener('mousemove', onMove)
        window.addEventListener('mouseup', onUp)
    }

    const handleRotateStart = (e, obj) => {
        e.stopPropagation()
        e.preventDefault()
        const rect = roomRef.current.getBoundingClientRect()
        const ov = layoutOverrides[currentRoomKey]?.[obj.id] || {}
        const ox = ov.x ?? obj.x
        const oy = ov.y ?? obj.y
        const centerX = rect.left + (ox / 100) * rect.width
        const centerY = rect.top + (oy / 100) * rect.height

        const onMove = (me) => {
            const angle = Math.atan2(me.clientY - centerY, me.clientX - centerX) * 180 / Math.PI + 90
            setLayoutOverride(currentRoomKey, obj.id, { rot: Math.round(angle) })
        }
        const onUp = () => {
            window.removeEventListener('mousemove', onMove)
            window.removeEventListener('mouseup', onUp)
        }
        window.addEventListener('mousemove', onMove)
        window.addEventListener('mouseup', onUp)
    }

    const springConfig = { type: "spring", stiffness: 300, damping: 30, mass: 0.8 }

    // Sprite frame alternation
    useEffect(() => {
        const speed = isCleaning ? 400 : isMoving ? 300 : 1500
        const interval = setInterval(() => setSpriteFrame(f => 1 - f), speed)
        return () => clearInterval(interval)
    }, [isCleaning, isMoving])

    const getSzymonSprite = () => {
        if (isCleaning) return spriteFrame ? '/assets/szymon/szymon_clean_1.png' : '/assets/szymon/szymon_clean_2.png'
        if (isMoving) return spriteFrame ? '/assets/szymon/szymon_idle_1.png' : '/assets/szymon/szymon_idle_2.png'
        return spriteFrame ? '/assets/szymon/szymon_idle_1.png' : '/assets/szymon/szymon_idle_2.png'
    }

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

    // Szymon's latest speech bubble (rendered above character)
    const szymonDialog = dialogs
        ?.filter(d => d.sender === 'Szymon' && Date.now() - d.id < 6000)
        .slice(-1)[0] || null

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

    // Szymon's room floor clutter — permanent messy teenager vibes
    const szymonFloorClutter = [
        { emoji: '👕', x: 18, y: 55, rot: 25, size: 28 },
        { emoji: '🧦', x: 35, y: 72, rot: -40, size: 22 },
        { emoji: '🧦', x: 72, y: 88, rot: 15, size: 20 },
        { emoji: '👖', x: 28, y: 88, rot: -10, size: 30 },
        { emoji: '🍕', x: 45, y: 60, rot: 12, size: 24 },
        { emoji: '🥫', x: 55, y: 85, rot: -30, size: 18 },
        { emoji: '📦', x: 15, y: 78, rot: 5, size: 26 },
        { emoji: '🎮', x: 40, y: 45, rot: -15, size: 20 },
        { emoji: '📱', x: 52, y: 70, rot: 35, size: 18 },
        { emoji: '🧃', x: 68, y: 75, rot: -20, size: 16 },
        { emoji: '👟', x: 25, y: 65, rot: 45, size: 24 },
        { emoji: '🎧', x: 48, y: 50, rot: -8, size: 22 },
        { emoji: '📄', x: 60, y: 58, rot: 20, size: 16 },
        { emoji: '📄', x: 32, y: 48, rot: -25, size: 14 },
        { emoji: '🗑️', x: 20, y: 42, rot: 0, size: 20 },
    ]

    return (
        <div
            ref={roomRef}
            onClick={handleRoomClick}
            className={`relative w-full h-[65vh] rounded-2xl border-4 overflow-hidden cursor-crosshair shadow-[0_40px_100px_-20px_rgba(0,0,0,0.5)] transition-all duration-1000 ${cleanliness < 50 ? 'border-[#3d2e24]' : 'border-slate-600'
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

            {/* Szymon's Room Floor Clutter */}
            {currentRoomKey === 'szymonRoom' && szymonFloorClutter.map((item, idx) => (
                <div
                    key={`sz-clutter-${idx}`}
                    className="absolute z-[2] select-none cursor-pointer pointer-events-auto hover:scale-125 transition-transform"
                    style={{
                        left: `${item.x}%`,
                        top: `${item.y}%`,
                        transform: `translate(-50%, -50%) rotate(${item.rot}deg)`,
                        fontSize: `${item.size}px`,
                        opacity: 0.7,
                        filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.4))'
                    }}
                    onClick={(e) => {
                        e.stopPropagation()
                        const reactions = CLUTTER_REACTIONS[item.emoji] || ["Szymon patrzy na to i wzrusza ramionami."]
                        addDialog(reactions[Math.floor(Math.random() * reactions.length)], "Szymon")
                        incrementStat('inactiveClicks')
                    }}
                >
                    {item.emoji}
                </div>
            ))}

            {/* Ambient Lighting — dynamic time of day */}
            <div className={`absolute inset-0 pointer-events-none z-40 transition-all duration-[2000ms] ${
                timeOfDay === 'morning' ? 'bg-gradient-to-br from-amber-200/15 via-transparent to-black/20' :
                timeOfDay === 'evening' ? 'bg-gradient-to-br from-orange-500/15 via-transparent to-black/40' :
                timeOfDay === 'night' ? 'bg-gradient-to-br from-blue-900/20 via-transparent to-black/50' :
                'bg-gradient-to-br from-white/10 via-transparent to-black/30'
            }`} />
            <div className={`absolute top-0 right-0 w-64 h-full pointer-events-none z-40 transition-all duration-[2000ms] ${
                timeOfDay === 'morning' ? 'bg-gradient-to-l from-amber-300/15 to-transparent' :
                timeOfDay === 'evening' ? 'bg-gradient-to-l from-orange-400/12 to-transparent' :
                timeOfDay === 'night' ? 'bg-gradient-to-l from-blue-500/5 to-transparent' :
                'bg-gradient-to-l from-yellow-500/10 to-transparent'
            }`} />
            {/* Night mode — dim overlay */}
            {timeOfDay === 'night' && (
                <div className="absolute inset-0 pointer-events-none z-40 bg-blue-950/25 transition-opacity duration-[2000ms]" />
            )}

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
                            <span className="text-red-500/60 font-pixel text-2xl rotate-[-5deg]">
                                POTRZEBUJĘ PRZERWY
                            </span>
                        </motion.div>
                    )}
                </>
            )}

            {/* Room Branding */}
            <div className="absolute top-0 left-0 w-full h-10 bg-black/40 flex items-center justify-between px-8 border-b border-white/10 z-40 backdrop-blur-md">
                <span className="text-subhead text-white/30">Sector 4B - Latarnia Residence</span>
                <div className="flex gap-2">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                    <div className="w-2 h-2 rounded-full bg-emerald-500/30" />
                </div>
            </div>

            {/* Room Objects (Sprites) */}
            {objects.map(obj => {
                const isActiveTask = currentTask && obj.taskId.includes(currentTask.id)
                const isSmokable = obj.taskId.includes('smoke_break') && weedMeter < 60
                const isHighlighted = isActiveTask || isSmokable || obj.isBartek

                // Layout editor overrides
                const ov = layoutEditMode ? (layoutOverrides[currentRoomKey]?.[obj.id] || {}) : {}
                const ox = ov.x ?? obj.x
                const oy = ov.y ?? obj.y
                const orot = ov.rot ?? 0
                const hasSizeOv = ov.w != null || ov.h != null
                const isSelected = layoutEditMode && layoutSelectedId === obj.id

                return (
                <motion.div
                    key={obj.id}
                    className={`absolute group ${layoutEditMode ? 'z-20' : 'z-10'} ${isSelected ? 'z-30' : ''}`}
                    style={{ left: `${ox}%`, top: `${oy}%`, transform: `translate(-50%, -50%) rotate(${orot}deg)` }}
                    onMouseDown={layoutEditMode ? (e) => handleEditMouseDown(e, obj) : undefined}
                >
                    <motion.button
                        whileHover={layoutEditMode ? { scale: 1.05 } : isHighlighted ? { scale: 1.1, y: -10 } : { scale: 1.02, y: -2 }}
                        whileTap={layoutEditMode ? { scale: 1 } : isHighlighted ? { scale: 0.92 } : { scale: 0.98 }}
                        onClick={(e) => { if (layoutEditMode) { e.stopPropagation(); return } handleObjectClick(e, obj) }}
                        className={`relative flex items-center justify-center transition-all ${
                            obj.iconOnly
                                ? `w-16 h-16 rounded-2xl border-4 ${isHighlighted ? 'bg-amber-900 border-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.3)]' : 'bg-slate-800/70 border-slate-700'}`
                                : ''
                        } ${layoutEditMode ? 'cursor-move' : isHighlighted ? 'cursor-pointer' : 'cursor-default opacity-60'}`}
                    >
                        {obj.sprite ? (
                            <div
                                className={`relative ${hasSizeOv ? '' : obj.size} drop-shadow-[0_20px_35px_rgba(0,0,0,0.5)] transition-all group-hover:drop-shadow-[0_30px_50px_rgba(0,0,0,0.7)]`}
                                style={hasSizeOv ? { width: `${ov.w}px`, height: `${ov.h}px` } : undefined}
                            >
                                <img
                                    src={obj.sprite}
                                    alt={obj.label}
                                    className="w-full h-full object-contain"
                                    style={{ filter: cleanliness < 50 ? 'brightness(0.8) contrast(1.2)' : 'none' }}
                                />
                                {/* Bottom Shadow - Floor Anchor */}
                                <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-[90%] h-3 bg-black/60 rounded-full blur-md -z-10" />
                            </div>
                        ) : (
                            <div className="w-16 h-16 bg-amber-900/90 rounded-2xl border-[5px] border-amber-950 flex items-center justify-center shadow-[0_15px_30px_rgba(0,0,0,0.4)] overflow-hidden relative">
                                <div className="absolute top-0 w-full h-1/2 bg-white/5" />
                                <obj.icon className="text-white/95" size={32} />
                            </div>
                        )}

                        {/* Label */}
                        <div className="absolute -bottom-12 left-1/2 -translate-x-1/2 bg-surface/95 px-3 py-1.5 rounded-lg text-caption text-white font-medium opacity-0 group-hover:opacity-100 transition-all pointer-events-none border border-[var(--border-subtle)] shadow-lg scale-75 group-hover:scale-100 whitespace-nowrap z-50">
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
                                    <span className="text-caption text-emerald-400 font-medium bg-emerald-500/20 px-2 py-0.5 rounded-full border border-emerald-500/30 mt-1 whitespace-nowrap">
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

                    {/* Layout Editor Handles */}
                    {isSelected && (
                        <div className="absolute inset-0 pointer-events-none z-50">
                            {/* Selection border */}
                            <div className="absolute inset-0 border-2 border-sky-400 rounded" />
                            {/* Info label */}
                            <div className="absolute -bottom-7 left-1/2 -translate-x-1/2 text-[9px] bg-slate-900/95 text-sky-300 px-2 py-0.5 rounded whitespace-nowrap font-mono border border-sky-500/30">
                                {obj.id} ({ox}, {oy}) r{orot}
                            </div>
                            {/* Rotation handle */}
                            <div
                                className="absolute -top-8 left-1/2 -translate-x-1/2 w-4 h-4 bg-amber-400 rounded-full border-2 border-white cursor-grab pointer-events-auto z-50"
                                onMouseDown={(e) => handleRotateStart(e, obj)}
                            />
                            <div className="absolute -top-5 left-1/2 w-px h-4 bg-sky-400/50" />
                            {/* Corner resize handles */}
                            {[
                                ['-top-1.5 -left-1.5', 'nw-resize', 'nw'],
                                ['-top-1.5 -right-1.5', 'ne-resize', 'ne'],
                                ['-bottom-1.5 -left-1.5', 'sw-resize', 'sw'],
                                ['-bottom-1.5 -right-1.5', 'se-resize', 'se'],
                            ].map(([pos, cursor, corner]) => (
                                <div key={corner}
                                    className={`absolute ${pos} w-3 h-3 bg-sky-400 border border-white rounded-sm pointer-events-auto z-50`}
                                    style={{ cursor }}
                                    onMouseDown={(e) => handleResizeStart(e, obj, corner)}
                                />
                            ))}
                        </div>
                    )}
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
                    {/* Szymon speech bubble (priority over mood emoji) */}
                    <AnimatePresence mode="wait">
                        {szymonDialog && !isMoving ? (
                            <motion.div
                                key={`speech-${szymonDialog.id}`}
                                initial={{ scale: 0, y: 10, opacity: 0 }}
                                animate={{ scale: 1, y: 0, opacity: 1 }}
                                exit={{ scale: 0, opacity: 0 }}
                                transition={{ type: 'spring', damping: 18, stiffness: 300 }}
                                className="absolute -top-20 left-1/2 -translate-x-1/2 z-50 pointer-events-none"
                            >
                                <div className="relative bg-white/95 text-slate-900 rounded-xl px-3 py-2 max-w-[180px] text-xs leading-snug text-center shadow-lg border border-slate-200">
                                    {szymonDialog.text || szymonDialog.message}
                                    {/* Down-pointing tail */}
                                    <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[6px] border-l-transparent border-t-[8px] border-t-white/95 border-r-[6px] border-r-transparent" />
                                </div>
                            </motion.div>
                        ) : moodEmoji ? (
                            <motion.div
                                key={`mood-${moodEmoji}`}
                                initial={{ scale: 0, y: 5 }}
                                animate={{ scale: 1, y: [0, -3, 0] }}
                                exit={{ scale: 0 }}
                                transition={{ y: { duration: 2, repeat: Infinity } }}
                                className="absolute -top-16 text-2xl drop-shadow-md pointer-events-none z-50"
                            >
                                {moodEmoji}
                            </motion.div>
                        ) : null}
                    </AnimatePresence>

                    <AnimatePresence>
                        {(isMoving || isCleaning) && (
                            <motion.div
                                initial={{ opacity: 0, y: 10, scale: 0.5 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="absolute -top-12 bg-white text-slate-900 text-caption font-medium px-4 py-1.5 rounded-lg whitespace-nowrap shadow-lg border border-slate-200 z-50"
                            >
                                {isCleaning ? getActionText() : "W drodze... 🏃"}
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Pixel Art Szymon */}
                    <div style={{ transform: facingLeft ? 'scaleX(-1)' : 'none' }} className="transition-transform duration-200">
                        <motion.img
                            src={getSzymonSprite()}
                            alt="Szymon"
                            animate={isCleaning ? { rotate: [-2, 2, -2] } : isMoving ? { y: [0, -3, 0] } : { y: [0, -2, 0] }}
                            transition={{ duration: isCleaning ? 0.4 : 2, repeat: Infinity }}
                            className="w-28 h-auto drop-shadow-[0_8px_16px_rgba(0,0,0,0.5)] image-rendering-pixelated"
                        />
                    </div>

                    {/* Natural Shadow */}
                    <div className="w-20 h-4 bg-black/30 rounded-full blur-lg mt-1" />

                    {/* Floating Name Tag */}
                    <div className="mt-4 bg-surface/95 border border-[var(--border-subtle)] px-4 py-1.5 rounded-lg shadow-lg">
                        <span className="text-caption text-white font-medium">{username}</span>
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
            {/* Bartek Attack Overlay */}
            <AnimatePresence>
                {bartekAttack && (
                    <motion.div
                        key="bartek-attack"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] flex items-center justify-center bg-red-950/80 backdrop-blur-sm"
                    >
                        <motion.img
                            key={bartekAttack}
                            src={`/assets/easter/bartek_attack_${bartekAttack}.png`}
                            alt="Bartek atakuje!"
                            className="max-w-md w-full h-auto image-rendering-pixelated drop-shadow-[0_0_40px_rgba(239,68,68,0.6)]"
                            initial={{ scale: 0.5, rotate: -10 }}
                            animate={{ scale: 1, rotate: 0 }}
                            transition={{ type: 'spring', damping: 12, stiffness: 200 }}
                        />
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}

// Tailwind size class → pixel value
const TW_PX = { 10:40, 12:48, 14:56, 16:64, 20:80, 24:96, 28:112, 32:128, 36:144, 40:160, 44:176, 48:192, 56:224 }

function parseTwSize(sizeClass) {
    if (!sizeClass) return { w: 96, h: 96 }
    const parseDim = (cls, prefix) => {
        const arbMatch = cls.match(new RegExp(`${prefix}-\\[(\\d+)px\\]`))
        if (arbMatch) return parseInt(arbMatch[1])
        const stdMatch = cls.match(new RegExp(`${prefix}-(\\d+)`))
        if (stdMatch) return TW_PX[parseInt(stdMatch[1])] || parseInt(stdMatch[1]) * 4
        return 96
    }
    return { w: parseDim(sizeClass, 'w'), h: parseDim(sizeClass, 'h') }
}

export default RoomLayout
