import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useGameStore } from '../store/useGameStore'
import { Wind } from 'lucide-react'

// Jump scares — random scary moments during combat
const JUMP_SCARES = [
    { emoji: '🪳', text: 'KARALUCH?!', bg: 'bg-amber-950/60' },
    { emoji: '🕷️', text: 'CO TO JEST?!', bg: 'bg-purple-950/60' },
    { emoji: '👁️', text: 'COŚ PATRZY...', bg: 'bg-red-950/50' },
    { emoji: '🐀', text: 'SZCZUR W KUCHNI!', bg: 'bg-orange-950/60' },
    { emoji: '💀', text: 'MEMENTO MORI', bg: 'bg-slate-950/70' },
    { emoji: '🫥', text: '...kto tu jest?', bg: 'bg-indigo-950/50' },
    { emoji: '🤡', text: 'MICHAŁ?!', bg: 'bg-red-950/40' },
    { emoji: '👻', text: 'DUCH POPRZEDNIEGO LOKATORA', bg: 'bg-blue-950/50' },
]

const FlyCombat = ({ mission, onComplete }) => {
    const { addXp, addDialog, killFlies, addTrap } = useGameStore()

    const [wave, setWave] = useState(1)
    const [killed, setKilled] = useState(0)
    const [traps, setTraps] = useState([])
    const [vacuumActive, setVacuumActive] = useState(false)
    const [vacuumCooldown, setVacuumCooldown] = useState(0)
    const [gamePhase, setGamePhase] = useState('intro') // intro, combat, victory
    const [jumpScare, setJumpScare] = useState(null)
    const [aliveCount, setAliveCount] = useState(0)
    const [flyRenderKey, setFlyRenderKey] = useState(0)

    // Refs for performance-critical data (no re-renders on movement)
    const flyDataRef = useRef([])
    const trapsRef = useRef([])
    const animRef = useRef(null)
    const waveRef = useRef(wave)
    waveRef.current = wave
    trapsRef.current = traps

    const waves = mission?.waves || [
        { wave: 1, flies: 15, description: "Łatwe cele" },
        { wave: 2, flies: 25, description: "Szybsze i cwańsze" },
        { wave: 3, flies: 40, description: "BOSS WAVE" }
    ]

    const currentWave = waves[wave - 1]

    // ========== SPAWN FLIES ==========
    useEffect(() => {
        if (gamePhase !== 'combat' || !currentWave) return

        const count = currentWave.flies
        const newFlies = Array.from({ length: count }, (_, i) => {
            const angle = Math.random() * Math.PI * 2
            const speed = 0.4 + Math.random() * (0.6 + wave * 0.3)
            return {
                id: `f${wave}-${i}`,
                x: Math.random() * 80 + 10,
                y: Math.random() * 60 + 15,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                alive: true,
                el: null,
                timer: Math.random() * 80,
                wobble: Math.random() * Math.PI * 2, // for organic movement
            }
        })
        flyDataRef.current = newFlies
        setAliveCount(count)
        setFlyRenderKey(k => k + 1)
    }, [wave, gamePhase])

    // ========== ANIMATION LOOP (rAF — 60fps, no React re-renders) ==========
    useEffect(() => {
        if (gamePhase !== 'combat') return

        let last = performance.now()
        let scareAccum = 0
        let scareNext = 6000 + Math.random() * 10000

        const tick = (now) => {
            const rawDt = now - last
            last = now
            const dt = Math.min(rawDt, 50) / 16.67 // normalize to ~60fps frames

            scareAccum += rawDt

            const flies = flyDataRef.current
            const tp = trapsRef.current
            let frameKills = 0

            for (let i = 0; i < flies.length; i++) {
                const fly = flies[i]
                if (!fly.alive || !fly.el) continue

                // Direction change timer
                fly.timer -= dt
                if (fly.timer <= 0) {
                    const a = Math.random() * Math.PI * 2
                    const s = 0.4 + Math.random() * (0.6 + waveRef.current * 0.3)
                    fly.vx = Math.cos(a) * s
                    fly.vy = Math.sin(a) * s
                    fly.timer = 20 + Math.random() * 60
                }

                // Organic wobble
                fly.wobble += dt * 0.15
                const wx = Math.sin(fly.wobble) * 0.3
                const wy = Math.cos(fly.wobble * 1.3) * 0.2

                // Move
                fly.x += (fly.vx + wx) * dt
                fly.y += (fly.vy + wy) * dt

                // Bounce off walls
                if (fly.x < 2) { fly.vx = Math.abs(fly.vx); fly.x = 2 }
                if (fly.x > 98) { fly.vx = -Math.abs(fly.vx); fly.x = 98 }
                if (fly.y < 4) { fly.vy = Math.abs(fly.vy); fly.y = 4 }
                if (fly.y > 92) { fly.vy = -Math.abs(fly.vy); fly.y = 92 }

                // Trap collision
                for (let j = 0; j < tp.length; j++) {
                    const t = tp[j]
                    const dx = fly.x - t.x
                    const dy = fly.y - t.y
                    if (dx * dx + dy * dy < 200 && Math.random() < t.effectiveness * 0.015 * dt) {
                        fly.alive = false
                        frameKills++
                        fly.el.style.opacity = '0'
                        fly.el.style.transform = 'translate(-50%,-50%) scale(0) rotate(180deg)'
                        break
                    }
                }

                // Update DOM directly (no React!)
                if (fly.alive) {
                    fly.el.style.left = fly.x + '%'
                    fly.el.style.top = fly.y + '%'
                }
            }

            // Batch state update only when kills happen
            if (frameKills > 0) {
                setKilled(k => k + frameKills)
                killFlies(frameKills)
                addXp(frameKills * 2)
                setAliveCount(flies.filter(f => f.alive).length)
            }

            // Jump scare trigger
            if (scareAccum > scareNext) {
                scareAccum = 0
                scareNext = 8000 + Math.random() * 12000
                const s = JUMP_SCARES[Math.floor(Math.random() * JUMP_SCARES.length)]
                setJumpScare(s)
                setTimeout(() => setJumpScare(null), 800)
            }

            animRef.current = requestAnimationFrame(tick)
        }

        animRef.current = requestAnimationFrame(tick)
        return () => {
            if (animRef.current) cancelAnimationFrame(animRef.current)
        }
    }, [gamePhase, killFlies, addXp])

    // ========== WAVE COMPLETION ==========
    useEffect(() => {
        if (gamePhase !== 'combat' || aliveCount > 0 || flyDataRef.current.length === 0) return

        if (wave >= waves.length) {
            setGamePhase('victory')
            addDialog("EKSTERMINACJA ZAKOŃCZONA. Muszki pokonane.", "System")
            setTimeout(onComplete, 2000)
        } else {
            addDialog(`Fala ${wave} ukończona! Przygotuj się na następną...`, "System")
            setTimeout(() => setWave(w => w + 1), 1500)
        }
    }, [aliveCount, gamePhase])

    // ========== VACUUM COOLDOWN ==========
    useEffect(() => {
        if (vacuumCooldown <= 0) return
        const t = setTimeout(() => setVacuumCooldown(c => c - 1), 1000)
        return () => clearTimeout(t)
    }, [vacuumCooldown])

    // ========== HANDLERS ==========
    const handleFlyClick = useCallback((id) => {
        const fly = flyDataRef.current.find(f => f.id === id)
        if (!fly?.alive) return
        fly.alive = false
        if (fly.el) {
            fly.el.style.opacity = '0'
            fly.el.style.transform = 'translate(-50%,-50%) scale(0) rotate(180deg)'
        }
        setKilled(k => k + 1)
        killFlies(1)
        addXp(2)
        setAliveCount(flyDataRef.current.filter(f => f.alive).length)
    }, [addXp, killFlies])

    const placeTrap = useCallback((type) => {
        const trap = {
            id: `t-${Date.now()}`,
            type,
            x: 15 + Math.random() * 70,
            y: 15 + Math.random() * 55,
            effectiveness: type === 'vinegar' ? 0.3 : 0.5
        }
        setTraps(p => [...p, trap])
        addTrap(trap)
        addXp(10)
        addDialog(`Pułapka ${type === 'vinegar' ? 'ocet' : 'banan'} postawiona!`, "Szymon")
    }, [addTrap, addXp, addDialog])

    const activateVacuum = useCallback(() => {
        if (vacuumCooldown > 0) return
        setVacuumActive(true)
        addDialog("ODKURZACZ AKTYWOWANY!", "System")

        let cnt = 0
        for (const fly of flyDataRef.current) {
            if (fly.alive && Math.random() < 0.4 && cnt < 12) {
                fly.alive = false
                cnt++
                if (fly.el) {
                    fly.el.style.opacity = '0'
                    fly.el.style.transform = 'translate(-50%,-50%) scale(0) rotate(180deg)'
                }
            }
        }
        setKilled(k => k + cnt)
        killFlies(cnt)
        addXp(cnt * 2)
        setAliveCount(flyDataRef.current.filter(f => f.alive).length)
        setTimeout(() => setVacuumActive(false), 2000)
        setVacuumCooldown(10)
    }, [vacuumCooldown, addDialog, addXp, killFlies])

    // ========== INTRO ==========
    if (gamePhase === 'intro') {
        return (
            <div className="fixed inset-0 z-50 bg-slate-950 flex items-center justify-center">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center max-w-md px-4"
                >
                    <motion.div
                        animate={{ rotate: [0, 5, -5, 0], scale: [1, 1.1, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="text-7xl mb-6"
                    >
                        🪰
                    </motion.div>
                    <h1 className="text-4xl font-pixel text-red-500 mb-3">POLOWANIE</h1>
                    <p className="text-slate-400 mb-2">Kliknij muszki aby je zabić.</p>
                    <p className="text-slate-500 mb-8 text-sm">Stawiaj pułapki. Użyj odkurzacza. Uważaj na niespodzianki.</p>
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setGamePhase('combat')}
                        className="px-8 py-4 bg-red-500 hover:bg-red-400 text-white font-pixel text-lg rounded-xl shadow-lg shadow-red-500/30"
                    >
                        ROZPOCZNIJ POLOWANIE
                    </motion.button>
                </motion.div>
            </div>
        )
    }

    // ========== VICTORY ==========
    if (gamePhase === 'victory') {
        return (
            <div className="fixed inset-0 z-50 bg-slate-950 flex items-center justify-center">
                <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center"
                >
                    <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                        className="text-7xl mb-4"
                    >
                        💀
                    </motion.div>
                    <h1 className="text-4xl font-pixel text-emerald-500 mb-4">ZWYCIĘSTWO!</h1>
                    <p className="text-slate-400 mb-2">Muszki zabite: <span className="text-white font-bold">{killed}</span></p>
                    <p className="text-slate-500">Pułapki użyte: <span className="text-white font-bold">{traps.length}</span></p>
                </motion.div>
            </div>
        )
    }

    // ========== COMBAT ==========
    return (
        <div className="fixed inset-0 z-50 bg-slate-950 overflow-hidden select-none">
            {/* Background — dark kitchen vibe */}
            <div className="absolute inset-0 bg-gradient-to-b from-slate-900 via-slate-950 to-black" />
            <div
                className="absolute inset-0 opacity-[0.03]"
                style={{
                    backgroundImage: `url('/assets/room/floor_wood.png')`,
                    backgroundSize: '200px',
                    backgroundRepeat: 'repeat',
                }}
            />

            {/* HUD */}
            <div className="absolute top-4 left-4 right-4 flex justify-between items-center z-30">
                <div className="bg-surface/90 px-4 py-2.5 rounded-xl border border-[var(--border-subtle)] backdrop-blur-sm">
                    <span className="text-red-400 font-bold text-sm">FALA {wave}/{waves.length}</span>
                    <span className="text-slate-500 ml-3 text-sm">{currentWave?.description}</span>
                </div>
                <div className="bg-surface/90 px-4 py-2.5 rounded-xl border border-red-500/30 backdrop-blur-sm flex items-center gap-3">
                    <span className="text-white font-bold">🪰 <span className="tabular-nums">{aliveCount}</span></span>
                    <span className="text-slate-600">|</span>
                    <span className="text-emerald-400 font-bold">💀 <span className="tabular-nums">{killed}</span></span>
                </div>
            </div>

            {/* Traps */}
            {traps.map(trap => (
                <motion.div
                    key={trap.id}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="absolute z-10 pointer-events-none"
                    style={{ left: `${trap.x}%`, top: `${trap.y}%`, transform: 'translate(-50%, -50%)' }}
                >
                    <div className="w-14 h-14 rounded-full flex items-center justify-center border-2 border-dashed border-amber-500/50 bg-amber-500/10">
                        <span className="text-xl">{trap.type === 'vinegar' ? '🫗' : '🍌'}</span>
                    </div>
                    <motion.div
                        animate={{ scale: [1, 1.5, 1], opacity: [0.3, 0.1, 0.3] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="absolute inset-[-8px] rounded-full border border-amber-400/20"
                    />
                </motion.div>
            ))}

            {/* Flies — plain divs, animated via rAF + direct DOM */}
            <div key={flyRenderKey} className="absolute inset-0 z-20">
                {flyDataRef.current.map((fly) => (
                    <div
                        key={fly.id}
                        ref={el => { fly.el = el }}
                        onClick={() => handleFlyClick(fly.id)}
                        className="absolute cursor-pointer hover:drop-shadow-[0_0_8px_rgba(255,100,100,0.6)]"
                        style={{
                            left: `${fly.x}%`,
                            top: `${fly.y}%`,
                            transform: 'translate(-50%, -50%)',
                            fontSize: '26px',
                            transition: 'opacity 0.3s ease-out, transform 0.3s ease-out',
                            willChange: 'left, top',
                            userSelect: 'none',
                            lineHeight: 1,
                        }}
                    >
                        🪰
                    </div>
                ))}
            </div>

            {/* Vacuum Effect */}
            <AnimatePresence>
                {vacuumActive && (
                    <motion.div
                        key="vacuum"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 z-25 pointer-events-none flex items-center justify-center"
                    >
                        <div className="absolute inset-0 bg-blue-500/10 backdrop-blur-[1px]" />
                        <motion.div
                            animate={{ rotate: 360, scale: [1, 1.3, 1] }}
                            transition={{ rotate: { duration: 0.6, repeat: Infinity, ease: 'linear' }, scale: { duration: 1, repeat: Infinity } }}
                            className="text-8xl drop-shadow-[0_0_30px_rgba(59,130,246,0.5)]"
                        >
                            🌀
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Jump Scare Overlay */}
            <AnimatePresence>
                {jumpScare && (
                    <motion.div
                        key="scare"
                        initial={{ opacity: 0, scale: 3 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.5 }}
                        transition={{ duration: 0.15 }}
                        className={`fixed inset-0 z-[60] flex flex-col items-center justify-center pointer-events-none ${jumpScare.bg}`}
                    >
                        <motion.span
                            animate={{ scale: [1, 1.2, 1], rotate: [0, -10, 10, 0] }}
                            transition={{ duration: 0.4, repeat: 1 }}
                            className="text-[120px] drop-shadow-[0_0_60px_rgba(255,0,0,0.4)]"
                        >
                            {jumpScare.emoji}
                        </motion.span>
                        {jumpScare.text && (
                            <motion.p
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.1 }}
                                className="font-pixel text-2xl text-red-400 mt-4 drop-shadow-[0_0_20px_rgba(239,68,68,0.5)]"
                            >
                                {jumpScare.text}
                            </motion.p>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Controls */}
            <div className="absolute bottom-24 left-0 right-0 flex justify-center gap-3 z-30 px-4">
                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.92 }}
                    onClick={() => placeTrap('vinegar')}
                    className="px-5 py-3 bg-amber-500/15 border border-amber-500/50 rounded-xl flex items-center gap-2 hover:bg-amber-500/25 transition-colors backdrop-blur-sm"
                >
                    <span className="text-lg">🫗</span>
                    <span className="text-amber-300 font-bold text-sm">Pułapka Ocet</span>
                </motion.button>
                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.92 }}
                    onClick={() => placeTrap('banana')}
                    className="px-5 py-3 bg-yellow-500/15 border border-yellow-500/50 rounded-xl flex items-center gap-2 hover:bg-yellow-500/25 transition-colors backdrop-blur-sm"
                >
                    <span className="text-lg">🍌</span>
                    <span className="text-yellow-300 font-bold text-sm">Pułapka Banan</span>
                </motion.button>
                <motion.button
                    whileHover={vacuumCooldown > 0 ? {} : { scale: 1.05 }}
                    whileTap={vacuumCooldown > 0 ? {} : { scale: 0.92 }}
                    onClick={activateVacuum}
                    disabled={vacuumCooldown > 0}
                    className={`px-6 py-3 rounded-xl flex items-center gap-2 font-bold text-sm transition-colors backdrop-blur-sm ${
                        vacuumCooldown > 0
                            ? 'bg-slate-800/50 border border-slate-700/50 text-slate-600 cursor-not-allowed'
                            : 'bg-blue-500/15 border border-blue-500/50 text-blue-300 hover:bg-blue-500/25'
                    }`}
                >
                    <Wind size={18} />
                    {vacuumCooldown > 0 ? (
                        <span className="tabular-nums">Cooldown ({vacuumCooldown}s)</span>
                    ) : (
                        <span>ODKURZACZ</span>
                    )}
                </motion.button>
            </div>
        </div>
    )
}

export default FlyCombat
