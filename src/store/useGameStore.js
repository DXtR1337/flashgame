import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useGameStore = create(
    persist(
        (set, get) => ({
            // Core State
            username: 'Szymon',
            avatar: null,
            gameState: 'START', // START, PLAYING, GAMEOVER, WIN
            xp: 0,
            level: 1,
            achievements: [],
            currentMissionId: null,
            completedMissions: [],
            missionProgress: 0,
            dialogs: [],

            // Trust System (Michał i Bartek)
            trust: { michal: 20, bartek: 20 },

            // Time System
            time: '08:00',
            timeOfDay: 'morning', // morning, afternoon, evening, night

            // Inventory / Tools (Slot based)
            inventory: [
                { id: 1, name: 'gąbka', level: 1, type: 'sponge' },
                { id: 2, name: 'mop', level: 1, type: 'mop' },
                { id: 3, name: 'miotła', level: 1, type: 'broom' },
                { id: 4, name: 'worek', level: 1, type: 'bag' },
                { id: 8, name: 'telefon', level: 1, type: 'phone' },
                { id: 6, name: 'płyn', level: 1, type: 'detergent' }
            ],
            selectedToolSlot: 0,

            // Room States (0-100% cleanliness each, with sub-categories)
            roomStates: {
                kitchen: {
                    total: 0,
                    counters: 0,
                    floor: 0,
                    dishwasher: 'dirty', // dirty, clean, empty
                    trash: 'full', // full, empty_no_bag, empty_with_bag
                    sink: 10, // number of dishes
                    stove: 0,
                    table: 5 // number of items
                },
                bathroom: {
                    total: 0,
                    toilet: 0,
                    shower: 0,
                    mirror: 0,
                    floor: 0,
                    trash: 'full',
                    drain: 'clogged' // clogged, clear
                },
                hallway: {
                    total: 0,
                    floor: 0,
                    shoes: 'scattered', // scattered, organized
                    hanger: 'messy', // messy, neat
                    boxes: 5 // number of boxes
                },
                szymonRoom: {
                    total: 0,
                    manual_clean: true // absolutny chaos
                }
            },

            // 🌿 Weed Meter (survival mechanic)
            weedMeter: 100,

            // Combo System
            combo: 0,
            maxCombo: 0,
            lastActionTime: null,
            comboMultiplier: 1,

            // PLAGA State
            plagaActive: false,
            plagaIntensity: 0,
            fliesRemaining: 0,
            activeTraps: [],
            fridgeState: 'contaminated',

            // Trial State (P.5)
            trialTrust: 50,
            trialRound: 0,

            // Statistics
            stats: {
                bagsPlaced: 0,
                dishesWashed: 0,
                escapeAttempts: 0,
                xdddCount: 0,
                gameOvers: 0,
                perfectMissions: 0,
                moneySpent: 0,
                vinegarFound: false
            },

            // Latest Achievement (for toast)
            latestAchievement: null,

            // Layout Editor (dev tool, NOT persisted)
            layoutEditMode: false,
            layoutOverrides: {},   // { kitchen: { trash: { x, y, w, h, rot } }, ... }
            layoutSelectedId: null,

            // ============== CORE ACTIONS ==============

            setUsername: (name) => set({ username: name }),
            setAvatar: (avatar) => set({ avatar }),
            setGameState: (state) => set({ gameState: state }),

            addXp: (amount) => {
                const { xp, level, trust } = get()
                const bonus = trust.michal >= 80 ? 1.2 : trust.michal >= 50 ? 1.1 : 1
                const newXp = xp + Math.round(amount * bonus)
                const newLevel = Math.floor(newXp / 100) + 1
                set({ xp: newXp, level: newLevel })
            },

            // ============== MISSION ACTIONS ==============

            startMission: (missionId) => set({
                currentMissionId: missionId,
                missionProgress: 0
            }),

            updateProgress: (progress) => set({ missionProgress: progress }),

            completeMission: (missionId) => {
                const current = get().completedMissions
                if (!current.includes(missionId)) {
                    set({ completedMissions: [...current, missionId] })
                }
            },

            // ============== DIALOG ACTIONS ==============

            addDialog: (text, sender = 'System') => {
                const currentDialogs = get().dialogs
                const newDialog = {
                    id: Date.now(),
                    text,
                    sender,
                    timestamp: new Date().toISOString()
                }
                set({ dialogs: [...currentDialogs.slice(-4), newDialog] })
            },

            clearDialogs: () => set({ dialogs: [] }),

            // ============== TRUST ACTIONS ==============

            updateTrust: (person, amount) => set((state) => ({
                trust: {
                    ...state.trust,
                    [person]: Math.min(100, Math.max(0, state.trust[person] + amount))
                }
            })),

            // ============== ROOM ACTIONS ==============

            updateRoomCategory: (room, category, value) => set((state) => {
                const newRoomState = { ...state.roomStates[room] }
                newRoomState[category] = value

                // Recalculate total if its a numeric category
                // This is a simplified total calculation
                const categories = Object.keys(newRoomState).filter(k => typeof newRoomState[k] === 'number' && k !== 'total')
                const total = categories.reduce((acc, cat) => acc + newRoomState[cat], 0) / categories.length
                newRoomState.total = Math.round(total)

                return {
                    roomStates: {
                        ...state.roomStates,
                        [room]: newRoomState
                    }
                }
            }),

            // ============== COMBO ACTIONS ==============

            incrementCombo: () => {
                const now = Date.now()
                const last = get().lastActionTime
                const currentCombo = get().combo

                // Combo breaks if more than 5 seconds since last action
                if (last && (now - last) > 5000) {
                    set({ combo: 1, lastActionTime: now })
                } else {
                    const newCombo = currentCombo + 1
                    set({
                        combo: newCombo,
                        maxCombo: Math.max(get().maxCombo, newCombo),
                        lastActionTime: now
                    })
                }
            },

            resetCombo: () => set({ combo: 0 }),

            // ============== TIME ACTIONS ==============

            setTime: (time) => {
                let timeOfDay = 'morning'
                const hour = parseInt(time.split(':')[0])
                if (hour >= 13 && hour < 18) timeOfDay = 'afternoon'
                else if (hour >= 18 && hour < 22) timeOfDay = 'evening'
                else if (hour >= 22 || hour < 6) timeOfDay = 'night'
                set({ time, timeOfDay })
            },

            // ============== INVENTORY ACTIONS ==============

            addTool: (tool) => {
                const current = get().inventory
                if (!current.find(t => t.type === tool.type)) {
                    set({ inventory: [...current, tool] })
                }
            },

            upgradeTool: (toolType) => set((state) => ({
                inventory: state.inventory.map(t =>
                    t.type === toolType ? { ...t, level: t.level + 1, name: `${t.name}+` } : t
                )
            })),

            selectToolSlot: (slotIndex) => set({ selectedToolSlot: slotIndex }),

            // ============== ACHIEVEMENT ACTIONS ==============

            addAchievement: (achievement) => {
                if (!achievement) return null
                const currentAchievements = get().achievements
                if (!currentAchievements.find(a => a.id === achievement.id)) {
                    set({
                        achievements: [...currentAchievements, achievement],
                        latestAchievement: achievement
                    })
                    return achievement
                }
                return null
            },

            clearLatestAchievement: () => set({ latestAchievement: null }),

            // ============== PLAGA ACTIONS ==============

            activatePlaga: () => set({ plagaActive: true, plagaIntensity: 100 }),

            setFlies: (count) => set({ fliesRemaining: count }),

            killFlies: (count) => set((state) => ({
                fliesRemaining: Math.max(0, state.fliesRemaining - count),
                plagaIntensity: Math.max(0, state.plagaIntensity - (count / 10))
            })),

            addTrap: (trap) => set((state) => ({
                activeTraps: [...state.activeTraps.slice(-5), trap]
            })),

            clearTraps: () => set({ activeTraps: [] }),

            setFridgeState: (state) => set({ fridgeState: state }),

            // ============== TRIAL ACTIONS (P.5) ==============

            updateTrialTrust: (amount) => set((state) => ({
                trialTrust: Math.min(100, Math.max(0, state.trialTrust + amount))
            })),

            advanceTrialRound: () => set((state) => ({
                trialRound: state.trialRound + 1
            })),

            // ============== WEED ACTIONS ==============

            decreaseWeed: (amount = 5) => set((state) => ({
                weedMeter: Math.max(0, state.weedMeter - amount)
            })),

            smoke: () => set({ weedMeter: 100 }),

            // ============== STATS ACTIONS ==============

            incrementStat: (stat) => set((state) => ({
                stats: { ...state.stats, [stat]: (state.stats[stat] || 0) + 1 }
            })),

            // ============== LAYOUT EDITOR ACTIONS ==============

            setLayoutEditMode: (v) => set({ layoutEditMode: v }),
            setLayoutSelectedId: (id) => set({ layoutSelectedId: id }),
            setLayoutOverride: (room, objId, props) => set(state => ({
                layoutOverrides: {
                    ...state.layoutOverrides,
                    [room]: {
                        ...(state.layoutOverrides[room] || {}),
                        [objId]: { ...(state.layoutOverrides[room]?.[objId] || {}), ...props }
                    }
                }
            })),
            clearLayoutOverrides: () => set({ layoutOverrides: {}, layoutSelectedId: null }),
            clearLayoutOverride: (room, objId) => set(state => {
                const roomOvs = { ...(state.layoutOverrides[room] || {}) }
                delete roomOvs[objId]
                return { layoutOverrides: { ...state.layoutOverrides, [room]: roomOvs } }
            }),

            // ============== RESET ==============

            resetGame: () => set({
                xp: 0,
                level: 1,
                achievements: [],
                completedMissions: [],
                currentMissionId: null,
                gameState: 'START',
                missionProgress: 0,
                dialogs: [],
                trust: { michal: 20, bartek: 20 },
                time: '08:00',
                inventory: [
                    { id: 1, name: 'gąbka', level: 1, type: 'sponge' },
                    { id: 2, name: 'mop', level: 1, type: 'mop' },
                    { id: 3, name: 'miotła', level: 1, type: 'broom' },
                    { id: 4, name: 'worek', level: 1, type: 'bag' },
                    { id: 8, name: 'telefon', level: 1, type: 'phone' },
                    { id: 6, name: 'płyn', level: 1, type: 'detergent' }
                ],
                roomStates: {
                    kitchen: { total: 0, counters: 0, floor: 0, dishwasher: 'dirty', trash: 'full', sink: 10, stove: 0, table: 5 },
                    bathroom: { total: 0, toilet: 0, shower: 0, mirror: 0, floor: 0, trash: 'full', drain: 'clogged' },
                    hallway: { total: 0, floor: 0, shoes: 'scattered', hanger: 'messy', boxes: 5 },
                    szymonRoom: { total: 0, manual_clean: true }
                },
                weedMeter: 100,
                combo: 0,
                maxCombo: 0,
                plagaActive: false,
                fliesRemaining: 0,
                activeTraps: [],
                trialTrust: 50,
                trialRound: 0,
                stats: {
                    bagsPlaced: 0,
                    dishesWashed: 0,
                    escapeAttempts: 0,
                    xdddCount: 0,
                    gameOvers: 0,
                    perfectMissions: 0,
                    moneySpent: 0,
                    vinegarFound: false
                }
            })
        }),
        {
            name: 'latarnik-simulator-storage',
            partialize: (state) => {
                const { layoutEditMode, layoutOverrides, layoutSelectedId, ...persisted } = state
                return persisted
            }
        }
    )
)
