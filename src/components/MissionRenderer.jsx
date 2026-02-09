import React, { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useGameStore } from '../store/useGameStore'
import { MISSIONS, ACHIEVEMENTS } from '../data/missions'
import {
    Search, PlusCircle, Trash2, Eraser, LayoutGrid, Play, Sun,
    Zap, Droplets, Shield, Wind, Archive, Check, Target, Coffee,
    Refrigerator, AlertCircle, FileText
} from 'lucide-react'

import RoomLayout from './RoomLayout'
import TetrisDishwasher from './TetrisDishwasher'
import MirrorPolish from './MirrorPolish'
import SweepMiniGame from './SweepMiniGame'
import SwipeMiniGame from './SwipeMiniGame'
import SortingMiniGame from './SortingMiniGame'
import QTEMiniGame from './QTEMiniGame'
import ScrubMiniGame from './ScrubMiniGame'
import BalanceMiniGame from './BalanceMiniGame'
import FridgeInspectMiniGame from './FridgeInspectMiniGame'
import ShoePuzzleMiniGame from './ShoePuzzleMiniGame'
import SnakeMiniGame from './SnakeMiniGame'
import SurvivalMiniGame from './SurvivalMiniGame'
import SmokingMiniGame from './SmokingMiniGame'
import WeedMeter from './WeedMeter'
import PlagaCutscene from './PlagaCutscene'
import FlyCombat from './FlyCombat'
import TribunalDialogue from './TribunalDialogue'

// Icon mapping
const iconMap = {
    Search, PlusCircle, Trash2, Eraser, LayoutGrid, Play, Sun,
    Zap, Droplets, Shield, Wind, Archive, Check, Target, Coffee,
    Refrigerator, AlertCircle, FileText
}

// Room-contextual Michał quotes
const MICHAL_QUOTES_BY_ROOM = {
    kitchen: [
        "Błysk tego zlewu oślepia moją duszę.",
        "Czy Ty szorujesz ten blat, czy głaszczesz go z czułością?",
        "W tej lodówce narodziła się nowa cywilizacja. Gratuluję, tato.",
        "Twoja precyzja w zmywaniu jest niemal... niepokojąca.",
        "Kwiaty na Twoim grobie będą mniej wonne niż ten worek na śmieci.",
        "Czy Ty wiesz, że gąbka ma dwie strony? Obie do szorowania.",
        "Mama Szymona dzwoniła. Pytała czy jemy z czystych talerzy. Skłamałem.",
    ],
    bathroom: [
        "Ta łazienka widziała lepsze dni. Lata 90. może.",
        "Michał notuje: 'Dzień 47. Szymon odkrył istnienie mopa.'",
        "Szoruj jakbyś szorował swoje sumienie.",
        "Lustro pamięta każdą Twoją wymówkę, Szymon.",
        "Twoje rękawiczki płaczą. Dosłownie.",
    ],
    hallway: [
        "Przedpokój to pierwsza linia obrony. Przegrywamy.",
        "Gdyby buty mogły mówić, błagałyby o półkę.",
        "Te kartony tu mieszkają dłużej niż Ty.",
    ],
    all: [
        "Nawet odkurzacz płacze kiedy Ty sprzątasz.",
        "Szymon sprzątający to jak panda próbująca latać. Piękne, ale niemożliwe.",
        "Gdyby sprzątanie było sportem olimpijskim, dostałbyś dyskwalifikację.",
    ],
    szymonRoom: [
        "Cisza. Spokój. Kurz. Dużo kurzu.",
        "Ten pokój jest jak kapsuła czasu bałaganu.",
    ],
    _generic: [
        "Szymon, ta czystość jest... akceptowalna, ale nie wybitna.",
        "Podłoga tak czysta, że Michał by z niej jadł. Ale Michał nie je z podłogi.",
        "Bartek proponuje, żebyś po prostu podpalił mieszkanie i zaczął od nowa.",
        "Szymon, to nie jest 'trochę brudne'. To jest ekosystem.",
        "Ten poziom brudu jest jak abstrakcyjny obraz. Piękny, ale nie do życia.",
    ]
}

const getContextualQuote = (room) => {
    const roomQuotes = MICHAL_QUOTES_BY_ROOM[room] || MICHAL_QUOTES_BY_ROOM._generic
    const pool = [...roomQuotes, ...MICHAL_QUOTES_BY_ROOM._generic]
    return pool[Math.floor(Math.random() * pool.length)]
}

// Varieties for Wrong Tool Feedback
const WRONG_TOOL_QUOTES = [
    "Naprawdę? Tym chcesz to zrobić? Michał patrzy i nie wierzy.",
    "Twoja intuicja w doborze sprzętu jest... unikalna. Weź %TOOL%.",
    "To nie jest narzędzie godne tego wyzwania. Potrzebujesz: %TOOL%.",
    "Czy Ty w ogóle wiesz, jak działa %TOOL%? Bo to jest to, czego potrzebujesz.",
    "Błąd w matriksie. Michał sugeruje użycie %TOOL%."
]

const TOOL_NAMES = {
    bag: 'Worek 🗑️',
    sponge: 'Gąbka 🧽',
    broom: 'Miotła 🧹',
    mop: 'Mop 🪣',
    wc_brush: 'Szczotka WC 🪥',
    detergent: 'Płyn 🧴'
}

// Szymon's random muttering — appears periodically during gameplay
const SZYMON_MUTTERINGS = [
    "Czemu ja to robię...",
    "Michał mógłby sam posprzątać...",
    "To i tak się znowu ubrudzi...",
    "Moje plecy...",
    "Jeszcze ile tego...",
    "Wolałbym grać w Fifę...",
    "Ale śmierdzi...",
    "Kto to tak naśmiecił? ...a, ja.",
    "Mama by mnie nie poznała...",
    "Za mało mi płacą. W ogóle mi nie płacą.",
    "Bartek nigdy nie sprząta a nikt mu nie mówi...",
    "Odkurzacz jest cięższy niż myślałem...",
    "Następnym razem wynajmę kogoś...",
    "Czy gąbki mają datę ważności...?",
    "Może jak zamknę oczy to zniknie...",
    "O, pajączek. Cześć, pajączku.",
    "Ciekawe co jest na Netflixie...",
    "Jak długo można żyć bez sprzątania... pytam dla kolegi.",
    "*ziewa głośno*",
    "*wzdycha dramatycznie*",
]

const MissionRenderer = () => {
    const store = useGameStore()
    const {
        currentMissionId,
        completedMissions,
        addXp,
        addDialog,
        completeMission,
        startMission,
        updateProgress,
        addAchievement,
        incrementStat,
        incrementCombo,
        setGameState
    } = store

    const [currentTaskIndex, setCurrentTaskIndex] = useState(0)
    const [showCutscene, setShowCutscene] = useState(false)
    const [showCombat, setShowCombat] = useState(false)
    const [showTribunal, setShowTribunal] = useState(false)
    const [missionComplete, setMissionComplete] = useState(false)
    const [taskCompletions, setTaskCompletions] = useState({})
    const [activeMiniGame, setActiveMiniGame] = useState(null)
    const [szymonMutter, setSzymonMutter] = useState(null)
    const [smokingGame, setSmokingGame] = useState(false)
    const activeTimeouts = useRef({})
    const currentTaskIndexRef = useRef(currentTaskIndex)
    currentTaskIndexRef.current = currentTaskIndex

    const mission = MISSIONS.find(m => m.id === currentMissionId)
    const tasks = mission?.tasks || []
    const currentTask = tasks[currentTaskIndex]

    // Auto-start first mission if none selected
    useEffect(() => {
        if (!currentMissionId && completedMissions.length === 0) {
            startMission(1.1)
        }
    }, [currentMissionId])

    // Show cutscene for Plaga P.1
    useEffect(() => {
        if (mission?.id === 101 && mission.cutsceneIntro && !showCutscene) {
            setShowCutscene(true)
        }
    }, [mission])

    // Show combat for Plaga P.3
    useEffect(() => {
        if (mission?.id === 103 && mission.combatMode && !showCombat) {
            setShowCombat(true)
        }
    }, [mission])

    // Show tribunal for Plaga P.5
    useEffect(() => {
        if (mission?.id === 105 && mission.dialogueBoss && !showTribunal) {
            setShowTribunal(true)
        }
    }, [mission])

    // Szymon mutters under his breath periodically
    const WEED_MUTTERINGS = [
        "Muszę wyjść na chwilę...",
        "Gdzie jest to okno...",
        "Nie mogę się skupić...",
        "Ręce mi się trzęsą...",
        "Jeszcze chwila i eksploduję...",
        "Przerwa. Przerwa. PRZERWA.",
    ]

    useEffect(() => {
        if (!mission || missionComplete || activeMiniGame) return
        const interval = setInterval(() => {
            if (Math.random() < 0.6) {
                const pool = store.weedMeter < 30 ? WEED_MUTTERINGS : SZYMON_MUTTERINGS
                const mutter = pool[Math.floor(Math.random() * pool.length)]
                setSzymonMutter(mutter)
                setTimeout(() => setSzymonMutter(null), 3000)
            }
        }, store.weedMeter < 30 ? 4000 : 7000)
        return () => clearInterval(interval)
    }, [mission, missionComplete, activeMiniGame, store.weedMeter < 30])

    const handleTaskComplete = (task) => {
        if (taskCompletions[task.id]) return

        // If activeMiniGame is set in closure, we're returning from a completed mini-game
        // Skip weed/tool checks — they were already validated before the mini-game triggered
        const fromMiniGame = !!activeMiniGame

        // 🌿 Weed meter check — Szymon refuses to work at 0 (skip after mini-game)
        if (!fromMiniGame && useGameStore.getState().weedMeter === 0) {
            const cries = [
                "Szymon nie ruszy się dopóki nie zapali. Idź do okna.",
                "Szymon rzuca gąbkę na ziemię. 'Nie da się tak pracować.'",
                "Bez przerwy ani kroku. Szymon ma zasady.",
                "Szymon patrzy w sufit. Nie reaguje na polecenia.",
            ]
            addDialog(cries[Math.floor(Math.random() * cries.length)], "System")
            return
        }

        // Tool Requirement Logic (skip after mini-game — user may have changed tool during QTE)
        if (!fromMiniGame) {
            const selectedTool = store.inventory[store.selectedToolSlot]
            if (task.requiredTool && (!selectedTool || selectedTool.type !== task.requiredTool)) {
                const toolNames = {
                    bag: 'worek',
                    sponge: 'gąbkę',
                    broom: 'miotłę',
                    mop: 'mop',
                    wc_brush: 'szczotkę WC',
                    detergent: 'płyn'
                }
                const toolName = toolNames[task.requiredTool] || task.requiredTool
                const randomQuote = WRONG_TOOL_QUOTES[Math.floor(Math.random() * WRONG_TOOL_QUOTES.length)]
                addDialog(randomQuote.replace('%TOOL%', toolName), "Michał")
                return
            }
        }

        // If task has a miniGame, trigger it
        if (task.miniGame && !activeMiniGame) {
            setActiveMiniGame(task.miniGame)
            return
        }

        // Special Logic: Tool Finding
        if (task.id === 'find_brush') {
            store.addTool({ id: 5, name: 'szczotka WC', level: 1, type: 'wc_brush' })
            addDialog("Zdobyłeś legendarny Artefakt Czystości! Używaj go mądrze.", "Michał")
        }

        const delay = task.miniGame ? 500 : 0

        // Mark task as done IMMEDIATELY to prevent re-triggering during mini-game close delay
        setTaskCompletions(prev => ({ ...prev, [task.id]: true }))

        setTimeout(() => {

            // Add XP
            addXp(task.xp || 10)
            incrementCombo()

            // Flash effect for "juice"
            incrementStat('itemsCleaned')

            // Show task-specific dialog
            if (task.dialog) {
                addDialog(task.dialog, "Szymon")
            }

            // Check for red herring
            if (task.isRedHerring) {
                addDialog(task.dialog || "To nie źródło...", "System")
            }

            // Progress to next task or complete mission
            const nextIndex = currentTaskIndex + 1

            // Clear any pending timeouts for the task we just finished
            if (activeTimeouts.current[task.id]) {
                clearTimeout(activeTimeouts.current[task.id])
                delete activeTimeouts.current[task.id]
            }

            if (nextIndex >= tasks.length) {
                handleMissionComplete()
            } else {
                setCurrentTaskIndex(nextIndex)
                updateProgress(Math.round((nextIndex / tasks.length) * 100))

                // Check for dialog triggers FIRST (priority over random quotes)
                const nextTask = tasks[nextIndex]
                const dialog = mission?.dialogs?.find(d => d.trigger === nextTask.id)
                const hasTriggeredDialog = !!dialog

                // Random Flavor Comment (15% chance, skip after mini-games and if triggered dialog exists)
                if (!task.miniGame && !hasTriggeredDialog && Math.random() < 0.15) {
                    const randomQuote = getContextualQuote(mission?.room)
                    addDialog(randomQuote, "Michał")
                }

                if (dialog) {
                    if (dialog.delay) {
                        const timeout = setTimeout(() => {
                            addDialog(dialog.text, dialog.sender)
                            delete activeTimeouts.current[nextTask.id]
                        }, dialog.delay)
                        activeTimeouts.current[nextTask.id] = timeout
                    } else {
                        addDialog(dialog.text, dialog.sender)
                    }
                }
            }
        }, delay)
    }

    const handleMissionComplete = () => {
        console.log('[MISSION] handleMissionComplete! Setting missionComplete=true, missionId:', currentMissionId)
        setMissionComplete(true)
        completeMission(currentMissionId)

        // Final dialog
        const finalDialog = mission?.dialogs?.find(d => d.trigger === 'final')
        if (finalDialog) {
            addDialog(finalDialog.text, finalDialog.sender)
        }

        // Add achievement if exists
        if (mission?.achievement) {
            const achievement = ACHIEVEMENTS.find(a => a.id === mission.achievement)
            if (achievement) {
                addAchievement(achievement)
            }
        }

        // Player clicks "Dalej" to continue — no auto-advance
    }

    // Dedicated mini-game completion handler — uses refs to avoid stale closures
    const handleMiniGameComplete = () => {
        console.log('[MINIGAME] handleMiniGameComplete CALLED')

        // ALWAYS close mini-game overlay first, no matter what
        setActiveMiniGame(null)

        // Read fresh task index from ref (immune to stale closures)
        const idx = currentTaskIndexRef.current
        // Read fresh mission/tasks from store to avoid stale closure
        const freshMissionId = useGameStore.getState().currentMissionId
        const freshMission = MISSIONS.find(m => m.id === freshMissionId)
        const freshTasks = freshMission?.tasks || []
        const task = freshTasks[idx]

        console.log('[MINIGAME] idx:', idx, 'missionId:', freshMissionId, 'task:', task?.id, 'tasksLen:', freshTasks.length)

        if (!task) {
            console.error('[MINIGAME] NO TASK FOUND! idx:', idx, 'freshTasks:', freshTasks.map(t => t.id))
            return
        }

        // Mark done immediately
        setTaskCompletions(prev => {
            if (prev[task.id]) return prev
            return { ...prev, [task.id]: true }
        })

        // Special Logic: Tool Finding
        if (task.id === 'find_brush') {
            useGameStore.getState().addTool({ id: 5, name: 'szczotka WC', level: 1, type: 'wc_brush' })
            addDialog("Zdobyłeś legendarny Artefakt Czystości! Używaj go mądrze.", "Michał")
        }

        // XP & stats — synchronous, no delay
        addXp(task.xp || 10)
        incrementCombo()
        incrementStat('itemsCleaned')

        if (task.dialog) {
            addDialog(task.dialog, "Szymon")
        }
        if (task.isRedHerring) {
            addDialog(task.dialog || "To nie źródło...", "System")
        }

        // Clear pending timeouts
        if (activeTimeouts.current[task.id]) {
            clearTimeout(activeTimeouts.current[task.id])
            delete activeTimeouts.current[task.id]
        }

        // Advance
        const nextIndex = idx + 1
        console.log('[MINIGAME] nextIndex:', nextIndex, 'total:', freshTasks.length, 'willComplete:', nextIndex >= freshTasks.length)
        if (nextIndex >= freshTasks.length) {
            console.log('[MINIGAME] -> calling handleMissionComplete')
            handleMissionComplete()
        } else {
            setCurrentTaskIndex(nextIndex)
            updateProgress(Math.round((nextIndex / freshTasks.length) * 100))

            const nextTask = freshTasks[nextIndex]
            const dialog = freshMission?.dialogs?.find(d => d.trigger === nextTask.id)
            if (dialog) {
                if (dialog.delay) {
                    const timeout = setTimeout(() => {
                        addDialog(dialog.text, dialog.sender)
                        delete activeTimeouts.current[nextTask.id]
                    }, dialog.delay)
                    activeTimeouts.current[nextTask.id] = timeout
                } else {
                    addDialog(dialog.text, dialog.sender)
                }
            }
        }
    }
    const handleMiniGameCompleteRef = useRef(handleMiniGameComplete)
    handleMiniGameCompleteRef.current = handleMiniGameComplete

    const moveToNextMission = () => {
        setMissionComplete(false)
        setCurrentTaskIndex(0)
        setTaskCompletions({})
        setShowCutscene(false)
        setShowCombat(false)
        setShowTribunal(false)

        // Find next mission
        const currentIndex = MISSIONS.findIndex(m => m.id === currentMissionId)
        const nextMission = MISSIONS[currentIndex + 1]

        if (nextMission) {
            startMission(nextMission.id)
            updateProgress(0)

            // Start dialog
            const startDialog = nextMission.dialogs?.find(d => d.trigger === 'start')
            if (startDialog) {
                addDialog(startDialog.text, startDialog.sender)
            }
        } else {
            // All missions complete!
            setGameState('WIN')
        }
    }

    // ========== SMOKE BREAK ==========

    const handleSmoke = () => {
        // Always read fresh weedMeter to avoid stale closure issues
        const currentWeed = useGameStore.getState().weedMeter
        if (currentWeed >= 80) {
            addDialog("Nie teraz. Szymon jest jeszcze spokojny.", "System")
            return
        }
        setSmokingGame(true)
    }

    const handleSmokeComplete = () => {
        setSmokingGame(false)
        store.smoke()
        addDialog("*Szymon wychyla się przez okno* Aaaa, lepiej.", "Szymon")
        const comments = [
            "Znowu przerwa? Szybko Ci się akumulator rozładowuje.",
            "Szymon na balkonie. Jak zwykle.",
            "Gdybyś tyle energii wkładał w sprzątanie co w przerwy...",
            "Papieros numer 47 dzisiaj. Nowy rekord?",
            "Michał udaje że nie widzi. Ale widzi.",
            "Bartek też by zapalił, ale on jest zajęty nie sprzątaniem.",
        ]
        setTimeout(() => {
            addDialog(comments[Math.floor(Math.random() * comments.length)], "Michał")
        }, 1200)
    }

    // ========== SPECIAL MODES ==========

    if (showCutscene && mission?.id === 101) {
        return <PlagaCutscene onComplete={() => setShowCutscene(false)} />
    }

    if (showCombat && mission?.id === 103) {
        return <FlyCombat mission={mission} onComplete={() => {
            setShowCombat(false)
            handleMissionComplete()
        }} />
    }

    if (showTribunal && mission?.id === 105) {
        return <TribunalDialogue mission={mission} onComplete={() => {
            setShowTribunal(false)
            handleMissionComplete()
        }} />
    }

    // ========== MAIN MISSION UI ==========

    if (!mission) {
        return (
            <div className="fixed inset-0 z-40 bg-slate-900 flex items-center justify-center">
                <div className="text-center">
                    <div className="text-6xl mb-4">🎮</div>
                    <p className="text-slate-400">Ładowanie misji...</p>
                </div>
            </div>
        )
    }

    // Removed getIcon function

    const isPlaga = mission.act === "PLAGA"

    return (
        <div className={`fixed inset-0 z-40 flex flex-col ${isPlaga ? 'bg-slate-950' : 'bg-gradient-to-b from-slate-900 to-slate-800'}`}>

            {/* PLAGA fly overlay */}
            {isPlaga && mission.flyOverlay && (
                <div className="absolute inset-0 pointer-events-none overflow-hidden z-50">
                    {[...Array(20)].map((_, i) => (
                        <motion.div
                            key={i}
                            className="absolute text-xl opacity-30"
                            animate={{
                                x: ['0%', '100%', '50%', '0%'],
                                y: ['0%', '50%', '100%', '0%']
                            }}
                            transition={{
                                duration: 10 + Math.random() * 10,
                                repeat: Infinity,
                                delay: Math.random() * 5
                            }}
                            style={{
                                left: `${Math.random() * 100}%`,
                                top: `${Math.random() * 100}%`
                            }}
                        >
                            🪰
                        </motion.div>
                    ))}
                </div>
            )}

            {/* Mission Header — compact */}
            <div className={`px-6 py-3 ${isPlaga ? 'bg-red-950/50 border-b border-red-500/30' : 'bg-slate-800/50'}`}>
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <div className="flex justify-between items-center">
                        <div>
                            <span className={`text-[10px] uppercase tracking-widest ${isPlaga ? 'text-red-400' : 'text-amber-400'}`}>
                                {isPlaga ? `PLAGA • ${mission.title}` : `Akt ${mission.act}`}
                            </span>
                            <h1 className="text-xl font-black text-white leading-tight">
                                {mission.title}
                            </h1>
                        </div>
                        <div className="text-right">
                            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Zadanie</span>
                            <div className="text-lg font-black text-white">
                                {Math.min(currentTaskIndex + 1, tasks.length)}<span className="text-slate-500 text-sm">/{tasks.length}</span>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Segmented Progress */}
                <div className="mt-2 flex gap-1">
                    {tasks.map((task, idx) => (
                        <motion.div
                            key={task.id}
                            animate={{
                                backgroundColor: idx < currentTaskIndex ? (isPlaga ? '#ef4444' : '#10b981')
                                    : idx === currentTaskIndex ? (isPlaga ? '#f87171' : '#f59e0b')
                                    : '#334155'
                            }}
                            className={`h-1.5 rounded-full flex-1 transition-all duration-300 ${
                                idx === currentTaskIndex ? 'animate-pulse' : ''
                            }`}
                        />
                    ))}
                </div>
            </div>

            {/* Room Layout - THE GAME WORLD */}
            <div className="flex-1 p-6 flex flex-col items-center justify-center">
                <AnimatePresence mode="wait">
                    {missionComplete ? (() => {
                        const totalXp = tasks.reduce((sum, t) => sum + (t.xp || 10), 0)
                        const stars = store.maxCombo >= tasks.length ? 3 : store.maxCombo >= 3 ? 2 : 1
                        const COMPLETE_COMMENTS = [
                            "Szymon, to było... nieźle. Nie uwierzę, że to mówię.",
                            "Michał daje 7/10. Jak na Ciebie to rekord.",
                            "Bartek nic nie powiedział, co jest najlepszym komplementem.",
                            "Podłoga się uśmiechnęła. Pierwszy raz od lat.",
                            "Mamy postęp. Małe kroczki, ale do przodu.",
                            "Jeśli tak dalej pójdzie, za tydzień możesz iść na piwo.",
                            "Następna misja czeka. Niech żyje higiena.",
                        ]
                        const comment = COMPLETE_COMMENTS[Math.floor(Math.random() * COMPLETE_COMMENTS.length)]

                        return (
                        <motion.div
                            key="complete"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0 }}
                            className="text-center max-w-sm mx-auto"
                        >
                            <motion.div
                                animate={{ rotate: 360, scale: [1, 1.2, 1] }}
                                transition={{ duration: 0.5 }}
                                className="text-6xl mb-3"
                            >
                                ✅
                            </motion.div>
                            <h2 className="text-3xl font-black text-emerald-400 uppercase tracking-tighter">
                                MISJA UKOŃCZONA!
                            </h2>

                            {/* Stars */}
                            <div className="flex justify-center gap-1 mt-3">
                                {[1, 2, 3].map(s => (
                                    <motion.span
                                        key={s}
                                        initial={{ scale: 0, rotate: -30 }}
                                        animate={{ scale: 1, rotate: 0 }}
                                        transition={{ delay: 0.3 + s * 0.15 }}
                                        className={`text-3xl ${s <= stars ? '' : 'opacity-20 grayscale'}`}
                                    >
                                        ⭐
                                    </motion.span>
                                ))}
                            </div>

                            {/* XP earned */}
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.8 }}
                                className="mt-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl px-4 py-2 inline-block"
                            >
                                <span className="text-emerald-400 font-black text-lg">+{totalXp} XP</span>
                            </motion.div>

                            {/* Michał comment */}
                            <motion.p
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 1.2 }}
                                className="text-slate-400 mt-3 text-sm font-medium italic"
                            >
                                "{comment}" — Michał
                            </motion.p>

                            {/* Dalej button */}
                            <motion.button
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 1.5 }}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={moveToNextMission}
                                className="mt-6 px-10 py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-lg rounded-2xl shadow-lg shadow-amber-500/20 transition-colors"
                            >
                                Dalej →
                            </motion.button>
                        </motion.div>
                        )
                    })() : (
                        <motion.div
                            key="room"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="w-full max-w-4xl relative"
                        >
                            <RoomLayout
                                mission={mission}
                                currentTask={currentTask}
                                onTaskInteract={handleTaskComplete}
                                onSmoke={handleSmoke}
                            />

                            {/* Wybawiciel Szymona — helper NPC (DUŻY I WIDOCZNY) */}
                            {!missionComplete && currentTask && (() => {
                                const selectedTool = store.inventory[store.selectedToolSlot]
                                const hasRightTool = !currentTask.requiredTool || selectedTool?.type === currentTask.requiredTool
                                const toolSlotIndex = currentTask.requiredTool
                                    ? store.inventory.findIndex(t => t.type === currentTask.requiredTool)
                                    : -1
                                const toolKeyHint = toolSlotIndex >= 0 ? `Klawisz ${toolSlotIndex + 1}` : null

                                return (
                                    <motion.div
                                        key={currentTask.id}
                                        initial={{ opacity: 0, x: 30, scale: 0.8 }}
                                        animate={{ opacity: 1, x: 0, scale: 1 }}
                                        transition={{ type: "spring", stiffness: 200, damping: 20 }}
                                        className="absolute left-full ml-4 top-[10%] z-40 pointer-events-none flex flex-col items-center gap-2"
                                    >
                                        {/* Glow halo behind fairy */}
                                        <motion.div
                                            animate={{ opacity: [0.3, 0.7, 0.3], scale: [1, 1.15, 1] }}
                                            transition={{ duration: 2, repeat: Infinity }}
                                            className="absolute -inset-6 bg-amber-400/20 rounded-full blur-2xl pointer-events-none"
                                        />
                                        {/* Postać — BIG */}
                                        <motion.div
                                            animate={{ y: [0, -10, 0] }}
                                            transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                                            className="flex flex-col items-center relative"
                                        >
                                            <div className="text-7xl drop-shadow-[0_0_25px_rgba(250,204,21,0.6)] filter">🧚</div>
                                            <motion.span
                                                animate={{ opacity: [0.7, 1, 0.7] }}
                                                transition={{ duration: 2, repeat: Infinity }}
                                                className="text-xs text-amber-400 font-black uppercase tracking-[0.2em] mt-1 drop-shadow-[0_0_8px_rgba(250,204,21,0.5)]"
                                            >
                                                Wybawiciel
                                            </motion.span>
                                        </motion.div>
                                        {/* Dymek z celem — BIGGER */}
                                        <motion.div
                                            initial={{ scale: 0.8 }}
                                            animate={{ scale: [1, 1.02, 1] }}
                                            transition={{ duration: 3, repeat: Infinity }}
                                            className="bg-slate-900/95 border-2 border-amber-500/50 px-5 py-3 rounded-2xl max-w-[280px] shadow-[0_0_30px_rgba(245,158,11,0.2)] backdrop-blur-md"
                                        >
                                            <p className="text-sm text-amber-100 font-black leading-snug text-center">{currentTask.label}</p>
                                            {currentTask.requiredTool && (
                                                <div className="mt-2 text-center">
                                                    {hasRightTool ? (
                                                        <motion.p
                                                            animate={{ scale: [1, 1.05, 1] }}
                                                            transition={{ duration: 1.5, repeat: Infinity }}
                                                            className="text-xs text-emerald-400 font-black bg-emerald-500/10 px-3 py-1 rounded-lg border border-emerald-500/30"
                                                        >
                                                            ✓ Kliknij podświetlony obiekt!
                                                        </motion.p>
                                                    ) : (
                                                        <div className="flex flex-col items-center gap-1">
                                                            <motion.p
                                                                animate={{ scale: [1, 1.08, 1] }}
                                                                transition={{ duration: 1, repeat: Infinity }}
                                                                className="text-xs text-amber-300 font-black"
                                                            >
                                                                ⚠ Weź: {TOOL_NAMES[currentTask.requiredTool] || currentTask.requiredTool}
                                                            </motion.p>
                                                            {toolKeyHint && (
                                                                <p className="text-[11px] text-amber-400 font-bold bg-amber-500/15 px-3 py-1 rounded-lg border border-amber-500/30">
                                                                    ⌨ {toolKeyHint}
                                                                </p>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                            {!currentTask.requiredTool && (
                                                <motion.p
                                                    animate={{ scale: [1, 1.05, 1] }}
                                                    transition={{ duration: 1.5, repeat: Infinity }}
                                                    className="mt-2 text-xs text-emerald-400 font-black text-center bg-emerald-500/10 px-3 py-1 rounded-lg border border-emerald-500/30"
                                                >
                                                    ✓ Kliknij podświetlony obiekt!
                                                </motion.p>
                                            )}
                                        </motion.div>
                                    </motion.div>
                                )
                            })()}

                            {/* 🌿 Niedobór — positioned below Wybawiciel */}
                            <WeedMeter className="absolute left-full ml-4 top-[55%] z-40 pointer-events-none" />

                            {/* Szymon narzeka pod nosem */}
                            <AnimatePresence>
                                {szymonMutter && !activeMiniGame && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -5 }}
                                        className="absolute left-1/2 -translate-x-1/2 bottom-8 z-20 pointer-events-none"
                                    >
                                        <div className="bg-slate-800/80 border border-slate-600/40 px-4 py-1.5 rounded-full backdrop-blur-sm">
                                            <p className="text-[11px] text-slate-400 italic font-medium whitespace-nowrap">
                                                {szymonMutter}
                                            </p>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* Mini-game Overlay — no AnimatePresence exit to avoid blocking clicks */}
                            {activeMiniGame && (
                                <motion.div
                                    key={activeMiniGame}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="fixed inset-0 z-[60] flex items-center justify-center p-8 bg-slate-950/80 backdrop-blur-xl"
                                >
                                    <motion.div
                                        initial={{ scale: 0.9, y: 20 }}
                                        animate={{ scale: 1, y: 0 }}
                                    >
                                            {activeMiniGame === 'tetris' && (
                                                <TetrisDishwasher onComplete={() => handleMiniGameCompleteRef.current()} />
                                            )}
                                            {activeMiniGame === 'scratch_off' && (
                                                <MirrorPolish onComplete={() => handleMiniGameCompleteRef.current()} />
                                            )}
                                            {activeMiniGame === 'sweep' && (
                                                <SweepMiniGame onComplete={() => handleMiniGameCompleteRef.current()} />
                                            )}
                                            {activeMiniGame === 'swipe' && (
                                                <SwipeMiniGame onComplete={() => handleMiniGameCompleteRef.current()} />
                                            )}
                                            {activeMiniGame === 'sorting' && (
                                                <SortingMiniGame onComplete={() => handleMiniGameCompleteRef.current()} />
                                            )}
                                            {activeMiniGame === 'qte' && (
                                                <QTEMiniGame onComplete={() => { console.log('[QTE] onComplete fired!'); handleMiniGameCompleteRef.current(); }} />
                                            )}
                                            {activeMiniGame === 'scrub' && (
                                                <ScrubMiniGame onComplete={() => handleMiniGameCompleteRef.current()} />
                                            )}
                                            {activeMiniGame === 'balance' && (
                                                <BalanceMiniGame onComplete={() => handleMiniGameCompleteRef.current()} />
                                            )}
                                            {activeMiniGame === 'fridge_inspect' && (
                                                <FridgeInspectMiniGame onComplete={() => handleMiniGameCompleteRef.current()} />
                                            )}
                                            {activeMiniGame === 'shoe_puzzle' && (
                                                <ShoePuzzleMiniGame onComplete={() => handleMiniGameCompleteRef.current()} />
                                            )}
                                            {activeMiniGame === 'snake' && (
                                                <SnakeMiniGame onComplete={() => handleMiniGameCompleteRef.current()} />
                                            )}
                                            {activeMiniGame === 'survival' && (
                                                <SurvivalMiniGame onComplete={() => handleMiniGameCompleteRef.current()} />
                                            )}
                                        </motion.div>
                                    </motion.div>
                                )}

                            {/* 🌿 Smoking Mini-Game Overlay */}
                            {smokingGame && (
                                <motion.div
                                    key="smoke-game"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="fixed inset-0 z-[60] flex items-center justify-center p-8 bg-emerald-950/70 backdrop-blur-xl"
                                >
                                    <motion.div
                                        initial={{ scale: 0.9, y: 20 }}
                                        animate={{ scale: 1, y: 0 }}
                                    >
                                        <SmokingMiniGame onComplete={handleSmokeComplete} />
                                    </motion.div>
                                </motion.div>
                            )}

                            {/* Mission Status Bar - MOVED TO TOP RIGHT IN HEADER */}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Hazmat warning for P.2 */}
            {mission.hazmatMode && (
                <div className="fixed bottom-24 left-1/2 -translate-x-1/2 bg-amber-500 p-1 px-4 rounded-full flex items-center gap-2 z-50 shadow-lg border-2 border-amber-300">
                    <AlertCircle size={16} className="text-slate-900" />
                    <span className="text-slate-900 text-[10px] font-black uppercase tracking-widest">HAZMAT LEVEL 1: REKLAMÓWKI NA RĘCE!</span>
                </div>
            )}
        </div>
    )
}

export default MissionRenderer
