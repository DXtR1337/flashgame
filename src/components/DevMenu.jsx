import { useState, useEffect } from 'react'
import { useGameStore } from '../store/useGameStore'
import { MISSIONS } from '../data/missions'

const DevMenu = () => {
    const [open, setOpen] = useState(false)
    const [tab, setTab] = useState('state')

    const store = useGameStore()
    const {
        gameState, setGameState, xp, addXp, level,
        currentMissionId, completedMissions, missionProgress,
        startMission, completeMission, updateProgress,
        trust, updateTrust,
        weedMeter, smoke, decreaseWeed,
        inventory, upgradeTool, addTool,
        roomStates,
        combo, maxCombo,
        plagaActive, activatePlaga, fliesRemaining, setFlies,
        stats, dialogs, addDialog, clearDialogs,
        achievements,
        resetGame,
        layoutEditMode, setLayoutEditMode,
        layoutOverrides, setLayoutOverride, clearLayoutOverrides, clearLayoutOverride,
        layoutSelectedId, setLayoutSelectedId
    } = store

    useEffect(() => {
        const handler = (e) => {
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return
            if (e.key === ';') setOpen(o => !o)
        }
        window.addEventListener('keydown', handler)
        return () => window.removeEventListener('keydown', handler)
    }, [])

    if (!open) return null

    // Current room from mission
    const currentMission = MISSIONS.find(m => m.id === currentMissionId)
    const currentRoom = currentMission?.room || 'kitchen'

    const tabs = [
        { id: 'state', label: 'State' },
        { id: 'missions', label: 'Missions' },
        { id: 'trust', label: 'Trust' },
        { id: 'rooms', label: 'Rooms' },
        { id: 'tools', label: 'Tools' },
        { id: 'layout', label: 'Layout' },
    ]

    return (
        <div className="fixed inset-y-0 right-0 w-80 z-[200] bg-slate-950/95 backdrop-blur-md border-l border-amber-500/30 shadow-2xl flex flex-col overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 bg-amber-500/10 border-b border-amber-500/20">
                <span className="text-amber-400 font-black text-sm tracking-wider">DEV MENU</span>
                <button onClick={() => setOpen(false)} className="text-slate-500 hover:text-white text-lg">&times;</button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-slate-800">
                {tabs.map(t => (
                    <button
                        key={t.id}
                        onClick={() => setTab(t.id)}
                        className={`flex-1 py-2 text-[10px] font-bold uppercase tracking-wider transition-colors
                            ${tab === t.id ? 'text-amber-400 border-b-2 border-amber-400 bg-amber-500/5' : 'text-slate-600 hover:text-slate-400'}`}
                    >
                        {t.label}
                    </button>
                ))}
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
                {tab === 'state' && (
                    <>
                        <Section title="Game State">
                            <Row label="State" value={gameState} />
                            <Row label="XP" value={xp} />
                            <Row label="Level" value={level} />
                            <Row label="Mission" value={currentMissionId || 'none'} />
                            <Row label="Progress" value={`${missionProgress}%`} />
                            <Row label="Weed" value={`${weedMeter}/100`} />
                            <Row label="Combo" value={`${combo} (max: ${maxCombo})`} />
                            <Row label="Completed" value={completedMissions.length} />
                            <Row label="Achievements" value={achievements.length} />
                            <Row label="PLAGA" value={plagaActive ? `ON (${fliesRemaining} flies)` : 'OFF'} />
                        </Section>

                        <Section title="Quick Actions">
                            <div className="grid grid-cols-2 gap-1.5">
                                <Btn onClick={() => smoke()} color="emerald">Refill Weed</Btn>
                                <Btn onClick={() => addXp(100)} color="sky">+100 XP</Btn>
                                <Btn onClick={() => addXp(500)} color="sky">+500 XP</Btn>
                                <Btn onClick={() => { decreaseWeed(100) }} color="red">Drain Weed</Btn>
                                <Btn onClick={() => clearDialogs()} color="slate">Clear Dialogs</Btn>
                                <Btn onClick={() => addDialog('Test dialog!', 'System')} color="amber">Test Dialog</Btn>
                                <Btn onClick={() => addDialog('Szymon mruczy...', 'Szymon')} color="slate">Test Szymon</Btn>
                                <Btn onClick={() => { activatePlaga(); setFlies(20) }} color="red">PLAGA!</Btn>
                                <Btn onClick={() => setGameState('WIN')} color="emerald">Win Game</Btn>
                                <Btn onClick={() => {
                                    if (confirm('Reset?')) { resetGame(); window.location.reload() }
                                }} color="red">Reset All</Btn>
                            </div>
                        </Section>

                        <Section title="Stats">
                            {Object.entries(stats).map(([k, v]) => (
                                <Row key={k} label={k} value={String(v)} />
                            ))}
                        </Section>
                    </>
                )}

                {tab === 'missions' && (
                    <Section title="All Missions">
                        <div className="space-y-1">
                            {MISSIONS.map(m => {
                                const done = completedMissions.includes(m.id)
                                const active = currentMissionId === m.id
                                return (
                                    <button
                                        key={m.id}
                                        onClick={() => startMission(m.id)}
                                        className={`w-full text-left px-2 py-1.5 rounded text-[11px] transition-colors
                                            ${active ? 'bg-amber-500/20 text-amber-300 ring-1 ring-amber-500/40' :
                                              done ? 'bg-emerald-500/10 text-emerald-400/70' :
                                              'bg-slate-800/50 text-slate-400 hover:bg-slate-700/50 hover:text-white'}`}
                                    >
                                        <span className="font-mono font-bold mr-2">
                                            {done ? '✓' : active ? '▶' : '○'} {m.id}
                                        </span>
                                        <span className="text-[10px]">{m.title}</span>
                                        {m.act === 'PLAGA' && <span className="ml-1 text-red-400">🪰</span>}
                                    </button>
                                )
                            })}
                        </div>
                        <div className="mt-3 grid grid-cols-2 gap-1.5">
                            <Btn onClick={() => {
                                if (currentMissionId) {
                                    completeMission(currentMissionId)
                                    updateProgress(100)
                                }
                            }} color="emerald">Complete Current</Btn>
                            <Btn onClick={() => {
                                MISSIONS.forEach(m => completeMission(m.id))
                            }} color="amber">Complete All</Btn>
                        </div>
                    </Section>
                )}

                {tab === 'trust' && (
                    <>
                        <Section title="Trust Levels">
                            <Slider label="Michał" value={trust.michal} onChange={(v) => updateTrust('michal', v - trust.michal)} />
                            <Slider label="Bartek" value={trust.bartek} onChange={(v) => updateTrust('bartek', v - trust.bartek)} />
                        </Section>
                        <Section title="Weed Meter">
                            <Slider label="Weed" value={weedMeter} onChange={(v) => {
                                const diff = v - weedMeter
                                if (diff > 0) smoke()
                                else decreaseWeed(-diff)
                            }} />
                        </Section>
                        <Section title="Quick Trust">
                            <div className="grid grid-cols-2 gap-1.5">
                                <Btn onClick={() => updateTrust('michal', 20)} color="emerald">Michał +20</Btn>
                                <Btn onClick={() => updateTrust('michal', -20)} color="red">Michał -20</Btn>
                                <Btn onClick={() => updateTrust('bartek', 20)} color="emerald">Bartek +20</Btn>
                                <Btn onClick={() => updateTrust('bartek', -20)} color="red">Bartek -20</Btn>
                            </div>
                        </Section>
                    </>
                )}

                {tab === 'rooms' && (
                    <>
                        {Object.entries(roomStates).map(([room, state]) => (
                            <Section key={room} title={room}>
                                {Object.entries(state).map(([k, v]) => (
                                    <Row key={k} label={k} value={String(v)} />
                                ))}
                            </Section>
                        ))}
                    </>
                )}

                {tab === 'tools' && (
                    <Section title="Inventory">
                        {inventory.map(t => (
                            <div key={t.id} className="flex items-center justify-between py-1 border-b border-slate-800/50">
                                <span className="text-slate-300">{t.name} <span className="text-slate-600">({t.type})</span></span>
                                <div className="flex items-center gap-2">
                                    <span className="text-amber-400 font-mono">Lv.{t.level}</span>
                                    <button
                                        onClick={() => upgradeTool(t.type)}
                                        className="px-1.5 py-0.5 bg-amber-500/20 text-amber-400 rounded text-[10px] hover:bg-amber-500/30"
                                    >+</button>
                                </div>
                            </div>
                        ))}
                        <div className="mt-3">
                            <Btn onClick={() => addTool({ id: 9, name: 'ocet', level: 1, type: 'vinegar' })} color="sky">
                                Add Vinegar
                            </Btn>
                            <Btn onClick={() => addTool({ id: 10, name: 'szczotka WC', level: 1, type: 'wc_brush' })} color="sky">
                                Add WC Brush
                            </Btn>
                            <Btn onClick={() => inventory.forEach(t => upgradeTool(t.type))} color="amber">
                                Upgrade All
                            </Btn>
                        </div>
                    </Section>
                )}

                {tab === 'layout' && (() => {
                    const roomOvs = layoutOverrides[currentRoom] || {}
                    const selOv = layoutSelectedId ? (roomOvs[layoutSelectedId] || {}) : {}
                    const defaultObj = ROOM_DEFAULTS[currentRoom]?.[layoutSelectedId]

                    const exportCode = () => {
                        const defaults = ROOM_DEFAULTS[currentRoom] || {}
                        const lines = Object.entries(defaults).map(([id, def]) => {
                            const ov = roomOvs[id]
                            const x = ov?.x ?? def.x
                            const y = ov?.y ?? def.y
                            const w = ov?.w
                            const h = ov?.h
                            const rot = ov?.rot ?? 0
                            const sizeStr = (w && h) ? `'w-[${w}px] h-[${h}px]'` : `'${def.size}'`
                            const rotStr = rot ? `, rot: ${rot}` : ''
                            return `  { id: '${id}', x: ${x}, y: ${y}, size: ${sizeStr}${rotStr} }`
                        }).join(',\n')
                        navigator.clipboard.writeText(`// ${currentRoom}\n${lines}`)
                    }

                    return (
                        <>
                            <Section title="Edit Mode">
                                <Btn onClick={() => setLayoutEditMode(!layoutEditMode)}
                                    color={layoutEditMode ? 'red' : 'emerald'}>
                                    {layoutEditMode ? 'EDITING — Stop' : 'Start Editing'}
                                </Btn>
                                <p className="text-[10px] text-slate-500 mt-1">
                                    Drag to move. Corners to resize. Top handle to rotate.
                                </p>
                                <Row label="Room" value={currentRoom} />
                                <Row label="Viewport" value={`${window.innerWidth}x${window.innerHeight}`} />
                            </Section>

                            {layoutSelectedId && defaultObj && (
                                <Section title={`Selected: ${layoutSelectedId}`}>
                                    <div className="space-y-1.5">
                                        <NumInput label="X %" value={selOv.x ?? defaultObj.x}
                                            onChange={v => setLayoutOverride(currentRoom, layoutSelectedId, { x: v })} step={0.5} />
                                        <NumInput label="Y %" value={selOv.y ?? defaultObj.y}
                                            onChange={v => setLayoutOverride(currentRoom, layoutSelectedId, { y: v })} step={0.5} />
                                        <NumInput label="W px" value={selOv.w ?? parseTwSize(defaultObj.size).w}
                                            onChange={v => setLayoutOverride(currentRoom, layoutSelectedId, { w: v })} step={4} />
                                        <NumInput label="H px" value={selOv.h ?? parseTwSize(defaultObj.size).h}
                                            onChange={v => setLayoutOverride(currentRoom, layoutSelectedId, { h: v })} step={4} />
                                        <NumInput label="Rot" value={selOv.rot ?? 0}
                                            onChange={v => setLayoutOverride(currentRoom, layoutSelectedId, { rot: v })} step={1} />
                                    </div>
                                    <div className="mt-2">
                                        <Btn onClick={() => { clearLayoutOverride(currentRoom, layoutSelectedId); setLayoutSelectedId(null) }} color="slate">
                                            Reset Object
                                        </Btn>
                                    </div>
                                </Section>
                            )}

                            <Section title={`Objects: ${currentRoom}`}>
                                <div className="space-y-0.5">
                                    {Object.entries(ROOM_DEFAULTS[currentRoom] || {}).map(([id, def]) => {
                                        const ov = roomOvs[id]
                                        const modified = !!ov
                                        const selected = layoutSelectedId === id
                                        return (
                                            <button key={id}
                                                onClick={() => setLayoutSelectedId(selected ? null : id)}
                                                className={`w-full text-left px-2 py-1 rounded text-[10px] transition-colors
                                                    ${selected ? 'bg-sky-500/20 text-sky-300 ring-1 ring-sky-500/40' :
                                                      modified ? 'bg-amber-500/10 text-amber-300' :
                                                      'bg-slate-800/50 text-slate-400 hover:bg-slate-700/50'}`}
                                            >
                                                {modified ? '*' : ' '} {id}
                                                <span className="float-right font-mono text-[9px]">
                                                    ({(ov?.x ?? def.x)}, {(ov?.y ?? def.y)})
                                                </span>
                                            </button>
                                        )
                                    })}
                                </div>
                            </Section>

                            <Section title="Export">
                                <div className="grid grid-cols-2 gap-1.5">
                                    <Btn onClick={exportCode} color="emerald">Copy Code</Btn>
                                    <Btn onClick={clearLayoutOverrides} color="red">Reset All</Btn>
                                </div>
                            </Section>
                        </>
                    )
                })()}

                {/* Active dialogs preview */}
                {dialogs.length > 0 && (
                    <Section title={`Dialogs (${dialogs.length})`}>
                        {dialogs.slice(-3).map(d => (
                            <div key={d.id} className="text-[10px] text-slate-500 py-0.5 truncate">
                                <span className="text-slate-400 font-bold">{d.sender}:</span> {d.text}
                            </div>
                        ))}
                    </Section>
                )}
            </div>

            {/* Footer */}
            <div className="px-4 py-2 border-t border-slate-800 text-[10px] text-slate-600 text-center">
                Press <kbd className="px-1 py-0.5 bg-slate-800 rounded text-slate-400">;</kbd> to toggle
            </div>
        </div>
    )
}

// Helper components
const Section = ({ title, children }) => (
    <div>
        <h3 className="text-[10px] font-black uppercase tracking-wider text-slate-500 mb-2">{title}</h3>
        {children}
    </div>
)

const Row = ({ label, value }) => (
    <div className="flex justify-between py-0.5 border-b border-slate-800/30">
        <span className="text-slate-500">{label}</span>
        <span className="text-slate-300 font-mono">{value}</span>
    </div>
)

const Btn = ({ onClick, color, children }) => (
    <button
        onClick={onClick}
        className={`px-2 py-1.5 rounded text-[10px] font-bold transition-colors
            bg-${color}-500/15 text-${color}-400 hover:bg-${color}-500/25 border border-${color}-500/20`}
    >
        {children}
    </button>
)

const NumInput = ({ label, value, onChange, step = 1 }) => (
    <div className="flex items-center gap-1">
        <span className="text-[10px] text-slate-500 w-10 shrink-0">{label}</span>
        <button onClick={() => onChange(Math.round((value - step) * 10) / 10)}
            className="px-1.5 py-0.5 bg-slate-800 text-slate-400 rounded text-xs hover:bg-slate-700">-</button>
        <input type="number" value={value} step={step}
            onChange={e => onChange(parseFloat(e.target.value) || 0)}
            className="w-16 bg-slate-800 text-slate-300 text-[11px] px-1 py-0.5 rounded text-center font-mono border border-slate-700 focus:border-sky-500 outline-none" />
        <button onClick={() => onChange(Math.round((value + step) * 10) / 10)}
            className="px-1.5 py-0.5 bg-slate-800 text-slate-400 rounded text-xs hover:bg-slate-700">+</button>
    </div>
)

// Tailwind size class → pixel value mapping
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

// Default room object positions/sizes (mirrors getRoomObjects in RoomLayout)
const ROOM_DEFAULTS = {
    kitchen: {
        trash: { x: 21.8, y: 65.5, size: 'w-[64px] h-[92px]' },
        fridge: { x: 62.2, y: 23.5, size: 'w-28 h-40' },
        sink: { x: 91.2, y: 23.7, size: 'w-28 h-24' },
        stove: { x: 77.4, y: 25.1, size: 'w-24 h-28' },
        table: { x: 83.4, y: 75.1, size: 'w-[236px] h-[172px]' },
        cabinet: { x: 22.9, y: 27.4, size: 'w-[200px] h-[236px]' },
        window: { x: 43.3, y: 13.2, size: 'w-20 h-24' },
        peelings: { x: 63.1, y: 77.8, size: 'w-[64px] h-[44px]' },
    },
    bathroom: {
        shower: { x: 87.2, y: 42.9, size: 'w-[168px] h-[244px]' },
        toilet: { x: 86.4, y: 85.6, size: 'w-[300px] h-[432px]' },
        mirror: { x: 63, y: 21.4, size: 'w-24 h-32' },
    },
    hallway: {
        shoe_rack: { x: 70.8, y: 93.3, size: 'w-28 h-28' },
        boxes: { x: 93.8, y: 54.3, size: 'w-24 h-32' },
        hanger: { x: 71, y: 35.1, size: 'w-[128px] h-[184px]' },
        bartek_lying: { x: 13.5, y: 90.5, size: 'w-[284px] h-[204px]' },
    },
    szymonRoom: {
        desk: { x: 62.3, y: 32.8, size: 'w-[280px] h-[216px]' },
        bed: { x: 85, y: 65.5, size: 'w-[248px] h-[132px]' },
    },
    all: {
        vacuum_area: { x: 50, y: 50, size: 'w-24 h-24' },
        corridor_door: { x: 30, y: 40, size: 'w-24 h-24' },
    },
}

const Slider = ({ label, value, onChange }) => (
    <div className="mb-3">
        <div className="flex justify-between mb-1">
            <span className="text-slate-400">{label}</span>
            <span className="text-amber-400 font-mono font-bold">{value}</span>
        </div>
        <input
            type="range" min="0" max="100" value={value}
            onChange={(e) => onChange(parseInt(e.target.value))}
            className="w-full h-1.5 bg-slate-800 rounded-full appearance-none cursor-pointer accent-amber-500"
        />
    </div>
)

export default DevMenu
