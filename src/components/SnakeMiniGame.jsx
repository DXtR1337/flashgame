import React, { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const GRID_W = 16
const GRID_H = 12
const MOVE_INTERVAL = 200
const TIMER_TOTAL = 40
const STUN_DURATION = 2000
const TOTAL_DUST = 12

const CABLE_QUOTES = [
    "Odkurzacz zeżarł kabel. Znowu.",
    "To był kabel od ładowarki Bartka. Ups.",
    "PRZEWÓD! Kto tak kładzie kable?!"
]

const LEGO_QUOTE = "LEGO NA BOSAKA! Cierpienie level: 11/10"

// Tile types
const TILE_EMPTY = 0
const TILE_CABLE = 1
const TILE_LEGO = 2
const TILE_FURNITURE = 3
const TILE_DUST = 4
const TILE_SOCK = 5

function generateGrid() {
    const grid = Array.from({ length: GRID_H }, () => Array(GRID_W).fill(TILE_EMPTY))
    const occupied = new Set()

    const key = (x, y) => `${x},${y}`

    // Mark spawn area (3x3 around start pos {1,6}) as protected
    const spawnProtected = new Set()
    for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
            spawnProtected.add(key(1 + dx, 6 + dy))
        }
    }

    const isAvailable = (x, y) => {
        if (x < 0 || x >= GRID_W || y < 0 || y >= GRID_H) return false
        if (spawnProtected.has(key(x, y))) return false
        if (occupied.has(key(x, y))) return false
        return true
    }

    const markOccupied = (x, y) => {
        occupied.add(key(x, y))
        grid[y][x] = TILE_CABLE
    }

    // Generate 6 cables (horizontal or vertical lines of 3-4 tiles)
    let cablesPlaced = 0
    let attempts = 0
    while (cablesPlaced < 6 && attempts < 200) {
        attempts++
        const horizontal = Math.random() < 0.5
        const length = Math.random() < 0.5 ? 3 : 4
        const sx = Math.floor(Math.random() * GRID_W)
        const sy = Math.floor(Math.random() * GRID_H)

        const tiles = []
        let valid = true
        for (let i = 0; i < length; i++) {
            const nx = horizontal ? sx + i : sx
            const ny = horizontal ? sy : sy + i
            if (!isAvailable(nx, ny)) { valid = false; break }
            tiles.push({ x: nx, y: ny })
        }
        if (valid && tiles.length === length) {
            tiles.forEach(t => markOccupied(t.x, t.y))
            cablesPlaced++
        }
    }

    // Generate 4 LEGO bricks
    let legosPlaced = 0
    attempts = 0
    while (legosPlaced < 4 && attempts < 200) {
        attempts++
        const x = Math.floor(Math.random() * GRID_W)
        const y = Math.floor(Math.random() * GRID_H)
        if (isAvailable(x, y)) {
            occupied.add(key(x, y))
            grid[y][x] = TILE_LEGO
            legosPlaced++
        }
    }

    // Generate 4 furniture legs
    let furniturePlaced = 0
    attempts = 0
    while (furniturePlaced < 4 && attempts < 200) {
        attempts++
        const x = Math.floor(Math.random() * GRID_W)
        const y = Math.floor(Math.random() * GRID_H)
        if (isAvailable(x, y)) {
            occupied.add(key(x, y))
            grid[y][x] = TILE_FURNITURE
            furniturePlaced++
        }
    }

    // Generate 12 dust bunnies
    let dustPlaced = 0
    attempts = 0
    while (dustPlaced < TOTAL_DUST && attempts < 300) {
        attempts++
        const x = Math.floor(Math.random() * GRID_W)
        const y = Math.floor(Math.random() * GRID_H)
        if (isAvailable(x, y)) {
            occupied.add(key(x, y))
            grid[y][x] = TILE_DUST
            dustPlaced++
        }
    }

    // Generate 1 sock
    attempts = 0
    let sockPlaced = false
    while (!sockPlaced && attempts < 200) {
        attempts++
        const x = Math.floor(Math.random() * GRID_W)
        const y = Math.floor(Math.random() * GRID_H)
        if (isAvailable(x, y)) {
            occupied.add(key(x, y))
            grid[y][x] = TILE_SOCK
            sockPlaced = true
        }
    }

    return grid
}

const SnakeMiniGame = ({ onComplete }) => {
    const [gamePhase, setGamePhase] = useState('intro') // intro, playing, stunned, win, lose
    const [grid, setGrid] = useState(() => generateGrid())
    const [playerPos, setPlayerPos] = useState({ x: 1, y: 6 })
    const [cleanedTiles, setCleanedTiles] = useState(new Set(['1,6']))
    const [dustCollected, setDustCollected] = useState(0)
    const [timer, setTimer] = useState(TIMER_TOTAL)
    const [stunMessage, setStunMessage] = useState('')
    const [sockMessage, setSockMessage] = useState('')
    const directionRef = useRef(null)
    const moveIntervalRef = useRef(null)
    const stunTimeoutRef = useRef(null)
    const gamePhaseRef = useRef(gamePhase)

    // Keep ref in sync
    useEffect(() => {
        gamePhaseRef.current = gamePhase
    }, [gamePhase])

    // Reset game
    const resetGame = useCallback(() => {
        const newGrid = generateGrid()
        setGrid(newGrid)
        setPlayerPos({ x: 1, y: 6 })
        setCleanedTiles(new Set(['1,6']))
        setDustCollected(0)
        setTimer(TIMER_TOTAL)
        setStunMessage('')
        setSockMessage('')
        directionRef.current = null
        setGamePhase('playing')
    }, [])

    // Timer countdown
    useEffect(() => {
        if (gamePhase !== 'playing') return
        if (timer <= 0) return

        const interval = setInterval(() => {
            setTimer(prev => {
                if (prev <= 1) {
                    setGamePhase('lose')
                    return 0
                }
                return prev - 1
            })
        }, 1000)

        return () => clearInterval(interval)
    }, [gamePhase, timer])

    // Lose -> restart after 2s
    useEffect(() => {
        if (gamePhase === 'lose') {
            const timeout = setTimeout(() => {
                resetGame()
            }, 2000)
            return () => clearTimeout(timeout)
        }
    }, [gamePhase, resetGame])

    // Win -> call onComplete after 2s
    useEffect(() => {
        if (gamePhase === 'win') {
            const timeout = setTimeout(() => {
                onComplete()
            }, 2000)
            return () => clearTimeout(timeout)
        }
    }, [gamePhase, onComplete])

    // Process movement
    const tryMove = useCallback((dx, dy) => {
        if (gamePhaseRef.current !== 'playing') return

        setPlayerPos(prev => {
            const nx = prev.x + dx
            const ny = prev.y + dy

            // Bounds check
            if (nx < 0 || nx >= GRID_W || ny < 0 || ny >= GRID_H) return prev

            const tile = grid[ny][nx]

            // Furniture: blocked
            if (tile === TILE_FURNITURE) return prev

            // Cable: stun
            if (tile === TILE_CABLE) {
                const quote = CABLE_QUOTES[Math.floor(Math.random() * CABLE_QUOTES.length)]
                setStunMessage(quote)
                setGamePhase('stunned')
                if (stunTimeoutRef.current) clearTimeout(stunTimeoutRef.current)
                stunTimeoutRef.current = setTimeout(() => {
                    setStunMessage('')
                    setGamePhase('playing')
                }, STUN_DURATION)
                return prev
            }

            // LEGO: stun with special message
            if (tile === TILE_LEGO) {
                setStunMessage(LEGO_QUOTE)
                setGamePhase('stunned')
                if (stunTimeoutRef.current) clearTimeout(stunTimeoutRef.current)
                stunTimeoutRef.current = setTimeout(() => {
                    setStunMessage('')
                    setGamePhase('playing')
                }, STUN_DURATION)
                return prev
            }

            // Collect dust
            if (tile === TILE_DUST) {
                setGrid(prev => {
                    const newGrid = prev.map(row => [...row])
                    newGrid[ny][nx] = TILE_EMPTY
                    return newGrid
                })
                setDustCollected(prev => {
                    const newCount = prev + 1
                    if (newCount >= TOTAL_DUST) {
                        setGamePhase('win')
                    }
                    return newCount
                })
            }

            // Collect sock
            if (tile === TILE_SOCK) {
                setGrid(prev => {
                    const newGrid = prev.map(row => [...row])
                    newGrid[ny][nx] = TILE_EMPTY
                    return newGrid
                })
                setSockMessage("Tajemniczy skarpet! +20 XP")
                setTimeout(() => setSockMessage(''), 2000)
            }

            // Mark cleaned
            setCleanedTiles(prev => {
                const next = new Set(prev)
                next.add(`${nx},${ny}`)
                return next
            })

            return { x: nx, y: ny }
        })
    }, [grid])

    // Keyboard controls
    useEffect(() => {
        const dirMap = {
            ArrowUp: { dx: 0, dy: -1 },
            ArrowDown: { dx: 0, dy: 1 },
            ArrowLeft: { dx: -1, dy: 0 },
            ArrowRight: { dx: 1, dy: 0 },
            w: { dx: 0, dy: -1 },
            W: { dx: 0, dy: -1 },
            s: { dx: 0, dy: 1 },
            S: { dx: 0, dy: 1 },
            a: { dx: -1, dy: 0 },
            A: { dx: -1, dy: 0 },
            d: { dx: 1, dy: 0 },
            D: { dx: 1, dy: 0 },
        }

        const handleKeyDown = (e) => {
            const dir = dirMap[e.key]
            if (!dir) return
            e.preventDefault()

            // Immediate move on press
            if (directionRef.current === null) {
                tryMove(dir.dx, dir.dy)
            }
            directionRef.current = dir

            // Start repeat interval if not running
            if (!moveIntervalRef.current) {
                moveIntervalRef.current = setInterval(() => {
                    if (directionRef.current) {
                        tryMove(directionRef.current.dx, directionRef.current.dy)
                    }
                }, MOVE_INTERVAL)
            }
        }

        const handleKeyUp = (e) => {
            const dir = dirMap[e.key]
            if (!dir) return
            e.preventDefault()

            // Only stop if this key matches the current direction
            if (directionRef.current &&
                directionRef.current.dx === dir.dx &&
                directionRef.current.dy === dir.dy) {
                directionRef.current = null
                if (moveIntervalRef.current) {
                    clearInterval(moveIntervalRef.current)
                    moveIntervalRef.current = null
                }
            }
        }

        window.addEventListener('keydown', handleKeyDown)
        window.addEventListener('keyup', handleKeyUp)

        return () => {
            window.removeEventListener('keydown', handleKeyDown)
            window.removeEventListener('keyup', handleKeyUp)
            if (moveIntervalRef.current) {
                clearInterval(moveIntervalRef.current)
                moveIntervalRef.current = null
            }
            if (stunTimeoutRef.current) {
                clearTimeout(stunTimeoutRef.current)
            }
        }
    }, [tryMove])

    // Touch controls handler
    const handleTouch = useCallback((dx, dy) => {
        if (gamePhaseRef.current !== 'playing') return
        tryMove(dx, dy)
    }, [tryMove])

    // INTRO SCREEN
    if (gamePhase === 'intro') {
        return (
            <div className="fixed inset-0 z-50 bg-slate-950 flex items-center justify-center">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center max-w-md px-4"
                >
                    <h1 className="text-3xl font-black text-emerald-400 mb-4">
                        {'🧹'} Odkurzacz: Trasa Przeszkód
                    </h1>
                    <p className="text-slate-400 mb-2">Zbierz cały kurz zanim skończy się czas!</p>
                    <p className="text-slate-500 mb-1 text-sm">Unikaj kabli i klocków LEGO.</p>
                    <p className="text-slate-500 mb-6 text-sm">Strzałki/WASD — zbierz cały kurz!</p>
                    <button
                        onClick={() => setGamePhase('playing')}
                        className="px-8 py-4 bg-emerald-500 hover:bg-emerald-400 text-white font-black rounded-2xl uppercase tracking-widest transition-colors"
                    >
                        START
                    </button>
                </motion.div>
            </div>
        )
    }

    // WIN SCREEN
    if (gamePhase === 'win') {
        return (
            <div className="fixed inset-0 z-50 bg-slate-950 flex items-center justify-center">
                <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center"
                >
                    <motion.h1
                        className="text-4xl font-black text-emerald-400 mb-4"
                        animate={{ scale: [1, 1.1, 1] }}
                        transition={{ duration: 0.6, repeat: Infinity }}
                    >
                        {'🧹'} CZYSTO!
                    </motion.h1>
                    <p className="text-slate-400 mb-2">Cały kurz zebrany!</p>
                    <p className="text-slate-500">Czas: {TIMER_TOTAL - timer}s</p>
                </motion.div>
            </div>
        )
    }

    // LOSE SCREEN
    if (gamePhase === 'lose') {
        return (
            <div className="fixed inset-0 z-50 bg-slate-950 flex items-center justify-center">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center"
                >
                    <h1 className="text-3xl font-black text-red-500 mb-4">Za wolno! Kurz wrócił.</h1>
                    <p className="text-slate-500">Restartuję...</p>
                </motion.div>
            </div>
        )
    }

    // PLAYING / STUNNED
    const isStunned = gamePhase === 'stunned'

    return (
        <div className="fixed inset-0 z-50 bg-slate-950 flex flex-col items-center p-2 sm:p-4 overflow-hidden">
            {/* Title */}
            <div className="text-center mb-2">
                <h2 className="text-lg sm:text-xl font-black text-emerald-400">
                    {'🧹'} Odkurzacz: Trasa Przeszkód
                </h2>
            </div>

            {/* Grid */}
            <div className="flex-1 flex items-center justify-center w-full max-w-2xl">
                <div
                    className="w-full border-2 border-slate-700 rounded-lg overflow-hidden"
                    style={{
                        display: 'grid',
                        gridTemplateColumns: `repeat(${GRID_W}, 1fr)`,
                        gridTemplateRows: `repeat(${GRID_H}, 1fr)`,
                        aspectRatio: `${GRID_W} / ${GRID_H}`,
                        maxHeight: '60vh',
                    }}
                >
                    {Array.from({ length: GRID_H }).map((_, y) =>
                        Array.from({ length: GRID_W }).map((_, x) => {
                            const tile = grid[y][x]
                            const isPlayer = playerPos.x === x && playerPos.y === y
                            const isCleaned = cleanedTiles.has(`${x},${y}`)

                            let bgColor = 'bg-slate-800'
                            let content = null

                            if (isCleaned && tile === TILE_EMPTY) {
                                bgColor = 'bg-slate-700'
                            }

                            if (tile === TILE_CABLE) {
                                bgColor = 'bg-red-900/70'
                                content = <div className="w-full h-full bg-orange-600/60 rounded-sm" />
                            } else if (tile === TILE_LEGO) {
                                bgColor = 'bg-yellow-500/80'
                                content = (
                                    <div className="w-full h-full flex items-center justify-center">
                                        <div className="w-2/3 h-2/3 bg-yellow-400 rounded-sm relative flex items-center justify-center">
                                            <div className="w-1.5 h-1.5 bg-red-500 rounded-full absolute" />
                                        </div>
                                    </div>
                                )
                            } else if (tile === TILE_FURNITURE) {
                                bgColor = 'bg-amber-900/80'
                                content = <div className="w-3/4 h-3/4 bg-amber-800 rounded-sm m-auto" />
                            } else if (tile === TILE_DUST) {
                                content = (
                                    <div className="w-full h-full flex items-center justify-center">
                                        <div className="w-2/3 h-2/3 bg-gray-400/60 rounded-full" />
                                    </div>
                                )
                            } else if (tile === TILE_SOCK) {
                                content = (
                                    <div className="w-full h-full flex items-center justify-center text-xs sm:text-sm">
                                        {'🧦'}
                                    </div>
                                )
                            }

                            if (isPlayer) {
                                bgColor = isCleaned ? 'bg-slate-700' : 'bg-slate-800'
                                content = (
                                    <motion.div
                                        className="w-full h-full flex items-center justify-center text-xs sm:text-base"
                                        animate={isStunned ? { x: [0, -2, 2, -2, 2, 0], y: [0, 1, -1, 1, -1, 0] } : {}}
                                        transition={isStunned ? { duration: 0.3, repeat: Infinity } : {}}
                                    >
                                        <div className="w-3/4 h-3/4 bg-emerald-500 rounded-full flex items-center justify-center text-xs">
                                            {'🧹'}
                                        </div>
                                    </motion.div>
                                )
                            }

                            return (
                                <div
                                    key={`${x}-${y}`}
                                    className={`${bgColor} border border-slate-900/30 relative flex items-center justify-center`}
                                    style={{ aspectRatio: '1' }}
                                >
                                    {content}
                                </div>
                            )
                        })
                    )}
                </div>
            </div>

            {/* Stun message overlay */}
            <AnimatePresence>
                {stunMessage && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-red-900/90 border-2 border-red-500 rounded-xl px-6 py-4 z-50 max-w-xs text-center"
                    >
                        <p className="text-red-200 font-bold text-sm sm:text-base">{stunMessage}</p>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Sock bonus message */}
            <AnimatePresence>
                {sockMessage && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="absolute top-20 left-1/2 -translate-x-1/2 bg-blue-900/90 border-2 border-blue-400 rounded-xl px-6 py-3 z-50"
                    >
                        <p className="text-blue-200 font-bold text-sm">{'🧦'} {sockMessage}</p>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* HUD: dust counter + timer */}
            <div className="flex items-center justify-between w-full max-w-2xl mt-2 px-2">
                <div className="bg-slate-900/90 border border-slate-700 rounded-xl px-4 py-2">
                    <span className="text-slate-300 font-bold text-sm">
                        Kurz: <span className="text-emerald-400">{dustCollected}/{TOTAL_DUST}</span>
                    </span>
                </div>
                <div className={`bg-slate-900/90 border rounded-xl px-4 py-2 ${timer <= 10 ? 'border-red-500' : 'border-slate-700'}`}>
                    <span className={`font-bold text-sm ${timer <= 10 ? 'text-red-400' : 'text-slate-300'}`}>
                        Czas: {timer}s
                    </span>
                </div>
            </div>

            {/* Instruction */}
            <p className="text-slate-600 text-xs mt-1">Strzałki/WASD — zbierz cały kurz!</p>

            {/* Touch controls */}
            <div className="mt-2 flex flex-col items-center gap-1 sm:hidden">
                <button
                    onTouchStart={(e) => { e.preventDefault(); handleTouch(0, -1) }}
                    onClick={() => handleTouch(0, -1)}
                    className="w-12 h-12 bg-slate-800 border border-slate-600 rounded-lg flex items-center justify-center text-slate-300 text-xl font-bold active:bg-slate-700"
                >
                    {'↑'}
                </button>
                <div className="flex gap-1">
                    <button
                        onTouchStart={(e) => { e.preventDefault(); handleTouch(-1, 0) }}
                        onClick={() => handleTouch(-1, 0)}
                        className="w-12 h-12 bg-slate-800 border border-slate-600 rounded-lg flex items-center justify-center text-slate-300 text-xl font-bold active:bg-slate-700"
                    >
                        {'←'}
                    </button>
                    <button
                        onTouchStart={(e) => { e.preventDefault(); handleTouch(0, 1) }}
                        onClick={() => handleTouch(0, 1)}
                        className="w-12 h-12 bg-slate-800 border border-slate-600 rounded-lg flex items-center justify-center text-slate-300 text-xl font-bold active:bg-slate-700"
                    >
                        {'↓'}
                    </button>
                    <button
                        onTouchStart={(e) => { e.preventDefault(); handleTouch(1, 0) }}
                        onClick={() => handleTouch(1, 0)}
                        className="w-12 h-12 bg-slate-800 border border-slate-600 rounded-lg flex items-center justify-center text-slate-300 text-xl font-bold active:bg-slate-700"
                    >
                        {'→'}
                    </button>
                </div>
            </div>
        </div>
    )
}

export default SnakeMiniGame
