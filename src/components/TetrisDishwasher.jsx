import { useState, useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { RotateCw, Check, Clock } from 'lucide-react'

const GRID_COLS = 6
const GRID_ROWS = 6
const CELL_SIZE = 44
const TIMER_SECONDS = 60

// Each dish piece: shape is array of [row, col] offsets from top-left
const DISHES = [
    { id: 'plate1', label: 'Talerz', emoji: '🍽️', color: 'bg-slate-200', shape: [[0,0],[0,1],[1,0],[1,1]] },      // 2x2
    { id: 'pot1', label: 'Garnek', emoji: '🍲', color: 'bg-amber-200', shape: [[0,0],[0,1],[0,2],[1,0],[1,1],[1,2]] }, // 2x3
    { id: 'glass1', label: 'Szklanka', emoji: '🥛', color: 'bg-blue-200/70', shape: [[0,0],[1,0],[2,0]] },          // 1x3
    { id: 'glass2', label: 'Szklanka', emoji: '🥛', color: 'bg-blue-200/70', shape: [[0,0],[1,0],[2,0]] },          // 1x3
    { id: 'bowl1', label: 'Miska', emoji: '🥣', color: 'bg-orange-200', shape: [[0,0],[0,1]] },                     // 1x2
    { id: 'fork1', label: 'Sztućce', emoji: '🍴', color: 'bg-gray-300', shape: [[0,0],[1,0]] },                     // 2x1
    { id: 'pan1', label: 'Patelnia', emoji: '🍳', color: 'bg-red-200', shape: [[0,0],[1,0],[1,1],[1,2]] },          // L-shape
    { id: 'cup1', label: 'Kubek', emoji: '☕', color: 'bg-emerald-200', shape: [[0,0],[0,1],[1,0]] },               // corner
]

function rotateShape(shape) {
    // Rotate 90 degrees clockwise: (r, c) -> (c, maxR - r)
    const maxR = Math.max(...shape.map(([r]) => r))
    return shape.map(([r, c]) => [c, maxR - r])
}

function normalizeShape(shape) {
    const minR = Math.min(...shape.map(([r]) => r))
    const minC = Math.min(...shape.map(([, c]) => c))
    return shape.map(([r, c]) => [r - minR, c - minC]).sort((a, b) => a[0] - b[0] || a[1] - b[1])
}

function canPlace(grid, shape, startRow, startCol) {
    for (const [dr, dc] of shape) {
        const r = startRow + dr
        const c = startCol + dc
        if (r < 0 || r >= GRID_ROWS || c < 0 || c >= GRID_COLS) return false
        if (grid[r][c]) return false
    }
    return true
}

function placeOnGrid(grid, shape, startRow, startCol, dishId) {
    const newGrid = grid.map(row => [...row])
    for (const [dr, dc] of shape) {
        newGrid[startRow + dr][startCol + dc] = dishId
    }
    return newGrid
}

const TetrisDishwasher = ({ onComplete }) => {
    const emptyGrid = () => Array.from({ length: GRID_ROWS }, () => Array(GRID_COLS).fill(null))
    const [grid, setGrid] = useState(emptyGrid)
    const [placedIds, setPlacedIds] = useState([])
    const [selectedDish, setSelectedDish] = useState(null)
    const [dishShapes, setDishShapes] = useState(() =>
        Object.fromEntries(DISHES.map(d => [d.id, normalizeShape(d.shape)]))
    )
    const [hoverCell, setHoverCell] = useState(null)
    const [message, setMessage] = useState(null)
    const [isDone, setIsDone] = useState(false)
    const [timer, setTimer] = useState(TIMER_SECONDS)
    const [timedOut, setTimedOut] = useState(false)

    // Timer countdown
    useEffect(() => {
        if (isDone || timedOut) return
        if (timer <= 0) {
            setTimedOut(true)
            setMessage('Michał patrzy na zegarek... Za wolno!')
            setTimeout(() => {
                setGrid(emptyGrid())
                setPlacedIds([])
                setSelectedDish(null)
                setDishShapes(Object.fromEntries(DISHES.map(d => [d.id, normalizeShape(d.shape)])))
                setHoverCell(null)
                setMessage(null)
                setTimer(TIMER_SECONDS)
                setTimedOut(false)
            }, 2000)
            return
        }
        const interval = setInterval(() => {
            setTimer(prev => prev - 1)
        }, 1000)
        return () => clearInterval(interval)
    }, [timer, isDone, timedOut])

    const handleRotate = useCallback(() => {
        if (!selectedDish) return
        setDishShapes(prev => ({
            ...prev,
            [selectedDish]: normalizeShape(rotateShape(prev[selectedDish]))
        }))
    }, [selectedDish])

    // Keyboard handler for rotation — only active while component is mounted
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'r' || e.key === 'R') {
                handleRotate()
            }
        }
        document.addEventListener('keydown', handleKeyDown)
        return () => {
            document.removeEventListener('keydown', handleKeyDown)
        }
    }, [handleRotate])

    const handleCellClick = useCallback((row, col) => {
        if (!selectedDish || isDone || timedOut) return
        const shape = dishShapes[selectedDish]
        if (canPlace(grid, shape, row, col)) {
            const newGrid = placeOnGrid(grid, shape, row, col, selectedDish)
            setGrid(newGrid)
            const newPlaced = [...placedIds, selectedDish]
            setPlacedIds(newPlaced)
            setSelectedDish(null)
            setHoverCell(null)

            if (newPlaced.length === DISHES.length) {
                setIsDone(true)
                setTimeout(onComplete, 1200)
            }
        } else {
            setMessage('Nie mieści się! Spróbuj obrócić lub inne miejsce.')
            setTimeout(() => setMessage(null), 1500)
        }
    }, [selectedDish, dishShapes, grid, placedIds, isDone, timedOut, onComplete])

    // Preview cells when hovering grid
    const getPreviewCells = () => {
        if (!selectedDish || !hoverCell) return []
        const shape = dishShapes[selectedDish]
        return shape.map(([dr, dc]) => [hoverCell[0] + dr, hoverCell[1] + dc])
    }
    const previewCells = getPreviewCells()
    const previewValid = selectedDish && hoverCell
        ? canPlace(grid, dishShapes[selectedDish], hoverCell[0], hoverCell[1])
        : false

    return (
        <div className="flex flex-col items-center gap-4 p-6 bg-surface rounded-2xl border border-[var(--border-subtle)] shadow-xl grain max-w-lg w-full select-none">
            <div className="text-center">
                <h2 className="text-xl font-black text-white uppercase tracking-tighter mb-1">
                    🍽️ Zmywarkowy Tetris
                </h2>
                <p className="text-slate-400 text-xs">
                    Wybierz naczynie → kliknij siatkę aby umieścić. [R] = obrót.
                </p>
            </div>

            {/* Timer */}
            <div className={`flex items-center gap-2 px-4 py-1.5 rounded-xl border ${
                timer <= 15 ? 'bg-red-900/30 border-red-500/50' : timer <= 30 ? 'bg-amber-900/30 border-amber-500/50' : 'bg-slate-800/50 border-slate-600/50'
            }`}>
                <Clock size={14} className={timer <= 15 ? 'text-red-400' : timer <= 30 ? 'text-amber-400' : 'text-slate-400'} />
                <span className={`text-sm font-black tabular-nums ${timer <= 15 ? 'text-red-400 animate-pulse' : timer <= 30 ? 'text-amber-400' : 'text-slate-300'}`}>
                    {timer}s
                </span>
            </div>

            {/* Dish selection */}
            <div className="flex gap-2 flex-wrap justify-center">
                {DISHES.map(dish => {
                    const placed = placedIds.includes(dish.id)
                    const selected = selectedDish === dish.id
                    return (
                        <motion.button
                            key={dish.id}
                            whileHover={!placed ? { scale: 1.05 } : {}}
                            whileTap={!placed ? { scale: 0.95 } : {}}
                            disabled={placed}
                            onClick={() => !placed && setSelectedDish(selected ? null : dish.id)}
                            className={`relative px-3 py-2 rounded-xl border-2 text-sm font-bold transition-all ${
                                placed ? 'opacity-20 border-slate-700 bg-slate-800' :
                                selected ? 'border-amber-400 bg-amber-900/40 text-amber-300 scale-105 shadow-lg shadow-amber-500/20' :
                                'border-slate-600 bg-slate-800 text-slate-300 hover:border-slate-400'
                            }`}
                        >
                            <span className="mr-1">{dish.emoji}</span>
                            {dish.label}
                            {placed && <Check size={12} className="absolute -top-1 -right-1 text-emerald-400" />}
                        </motion.button>
                    )
                })}
            </div>

            {/* Rotate button */}
            {selectedDish && (
                <motion.button
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    onClick={handleRotate}
                    className="flex items-center gap-1 px-3 py-1.5 bg-slate-700 hover:bg-slate-600 rounded-lg text-xs font-bold text-slate-300 border border-slate-500"
                >
                    <RotateCw size={14} /> Obróć (R)
                </motion.button>
            )}

            {/* Grid */}
            <div
                className="relative bg-slate-800 rounded-2xl border-4 border-slate-600 p-1 shadow-inner"
                style={{ width: GRID_COLS * CELL_SIZE + 12, height: GRID_ROWS * CELL_SIZE + 12 }}
            >
                <div className="grid" style={{ gridTemplateColumns: `repeat(${GRID_COLS}, ${CELL_SIZE}px)` }}>
                    {grid.map((row, r) =>
                        row.map((cell, c) => {
                            const isPreview = previewCells.some(([pr, pc]) => pr === r && pc === c)
                            const dish = cell ? DISHES.find(d => d.id === cell) : null
                            return (
                                <div
                                    key={`${r}-${c}`}
                                    onClick={() => handleCellClick(r, c)}
                                    onMouseEnter={() => selectedDish && setHoverCell([r, c])}
                                    onMouseLeave={() => setHoverCell(null)}
                                    className={`border border-slate-700/50 flex items-center justify-center transition-colors cursor-pointer ${
                                        cell ? `${dish?.color || 'bg-slate-500'} border-black/20` :
                                        isPreview ? (previewValid ? 'bg-emerald-800/40 border-emerald-500/50' : 'bg-red-800/40 border-red-500/50') :
                                        'bg-slate-800/50 hover:bg-slate-700/50'
                                    }`}
                                    style={{ width: CELL_SIZE, height: CELL_SIZE }}
                                >
                                    {cell && <span className="text-xs opacity-60">{dish?.emoji}</span>}
                                    {isPreview && !cell && (
                                        <span className={`text-lg ${previewValid ? 'opacity-40' : 'opacity-20'}`}>
                                            {DISHES.find(d => d.id === selectedDish)?.emoji}
                                        </span>
                                    )}
                                </div>
                            )
                        })
                    )}
                </div>
            </div>

            {/* Message */}
            <AnimatePresence>
                {message && (
                    <motion.div
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className={`text-xs font-bold ${timedOut ? 'text-amber-400' : 'text-red-400'}`}
                    >
                        {message}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Progress */}
            <div className="flex items-center gap-2 text-slate-500 text-[10px] font-bold uppercase tracking-widest">
                <span>Ułożone: {placedIds.length}/{DISHES.length}</span>
                {isDone && <span className="text-emerald-400 animate-pulse">IDEALNIE!</span>}
            </div>
        </div>
    )
}

export default TetrisDishwasher
