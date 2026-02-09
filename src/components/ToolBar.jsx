import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useGameStore } from '../store/useGameStore'
import { Brush, MapPin, Trash2, Droplets, Wind, Shield, Smartphone } from 'lucide-react'

const toolDefinitions = {
    sponge: { icon: Brush, label: 'Gąbka', emoji: '🧽', sprite: '/assets/tools/tool_sponge.png', color: 'text-yellow-400 bg-yellow-500/20 border-yellow-500' },
    mop: { icon: Droplets, label: 'Mop', emoji: '🪣', sprite: '/assets/tools/tool_mop.png', color: 'text-blue-400 bg-blue-500/20 border-blue-500' },
    broom: { icon: Wind, label: 'Miotła', emoji: '🧹', sprite: '/assets/tools/tool_broom.png', color: 'text-amber-400 bg-amber-500/20 border-amber-500' },
    bag: { icon: Trash2, label: 'Worek', emoji: '🗑️', sprite: '/assets/tools/tool_bag.png', color: 'text-slate-400 bg-slate-500/20 border-slate-500' },
    wc_brush: { icon: MapPin, label: 'Szczotka WC', emoji: '🪥', sprite: '/assets/tools/tool_wc_brush.png', color: 'text-sky-400 bg-sky-500/20 border-sky-500' },
    detergent: { icon: Shield, label: 'Płyn', emoji: '🧴', sprite: '/assets/tools/tool_detergent.png', color: 'text-emerald-400 bg-emerald-500/20 border-emerald-500' },
    phone: { icon: Smartphone, label: 'Telefon', emoji: '📱', color: 'text-purple-400 bg-purple-500/20 border-purple-500' },
    vinegar: { icon: Droplets, label: 'Ocet', emoji: '🫗', color: 'text-white bg-white/20 border-white' }
}

const ToolBar = () => {
    const { inventory, selectedToolSlot, selectToolSlot, addDialog, incrementStat, stats } = useGameStore()
    const [flashIdx, setFlashIdx] = useState(null)

    const handleToolClick = (tool, index) => {
        if (tool.type === 'phone') {
            incrementStat('xdddCount')
            const count = (stats?.xdddCount || 0) + 1
            if (count >= 5) {
                addDialog("Szymon scrolluje TikToka. Michał fotografuje jako dowód.", "System")
            } else if (count >= 3) {
                addDialog("Trzeci raz? Szymon, telefon nie wysprząta za Ciebie.", "Michał")
            } else {
                const phoneQuotes = [
                    "Szymon patrzy w telefon zamiast sprzątać...",
                    "XDDD nie jest odpowiedzią na brudne naczynia.",
                    "Instagram może poczekać. Zlew nie.",
                ]
                addDialog(phoneQuotes[Math.floor(Math.random() * phoneQuotes.length)], "System")
            }
            return
        }

        selectToolSlot(index)
        // Flash feedback instead of dialog spam
        setFlashIdx(index)
        setTimeout(() => setFlashIdx(null), 300)
    }

    // Hotkey support — don't capture when typing in inputs
    React.useEffect(() => {
        const handleKeyDown = (e) => {
            const tag = e.target.tagName
            if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
            const num = parseInt(e.key)
            if (num >= 1 && num <= inventory.length) {
                handleToolClick(inventory[num - 1], num - 1)
            }
        }
        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [inventory, selectedToolSlot])

    return (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 max-w-[calc(100vw-2rem)]">
            <div className="flex gap-1.5 p-2.5 bg-surface/95 rounded-xl border border-[var(--border-subtle)] shadow-lg grain">
                {inventory.map((tool, idx) => {
                    const def = toolDefinitions[tool.type] || toolDefinitions.sponge
                    const Icon = def.icon
                    const isSelected = selectedToolSlot === idx
                    const isFlashing = flashIdx === idx

                    return (
                        <div key={tool.id} className="relative group">
                            <motion.button
                                whileHover={{ scale: 1.08, y: -6 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={() => handleToolClick(tool, idx)}
                                className={`relative w-14 h-14 rounded-xl flex flex-col items-center justify-center transition-all border-2 gap-0
                                    ${isSelected
                                        ? `${def.color} shadow-[0_0_15px_rgba(255,255,255,0.15)]`
                                        : 'text-slate-500 bg-slate-800 border-slate-700 hover:text-slate-300 hover:border-slate-600'
                                    }
                                    ${isFlashing ? 'ring-2 ring-white ring-opacity-80' : ''}
                                `}
                            >
                                {def.sprite ? (
                                    <img src={def.sprite} alt={def.label} className="w-8 h-8 object-contain image-rendering-pixelated" />
                                ) : (
                                    <>
                                        <Icon size={20} />
                                        <span className="text-[10px] leading-none mt-0.5">{def.emoji}</span>
                                    </>
                                )}

                                {/* Hotkey number */}
                                <span className={`absolute -top-1.5 -left-1.5 w-4 h-4 rounded-full text-[10px] font-semibold flex items-center justify-center border
                                    ${isSelected
                                        ? 'bg-white text-slate-900 border-white'
                                        : 'bg-slate-700 text-slate-400 border-slate-600'
                                    }
                                `}>
                                    {idx + 1}
                                </span>

                                {/* Tool Level Badge */}
                                {tool.level > 1 && (
                                    <span className="absolute -top-1 -right-1 bg-amber-400 text-slate-950 text-[8px] font-black px-1 rounded-full">
                                        +{tool.level - 1}
                                    </span>
                                )}

                                {/* Selected indicator */}
                                {isSelected && (
                                    <motion.div
                                        layoutId="selectedToolIndicator"
                                        className="absolute -bottom-1.5 inset-x-2 h-0.5 rounded-full bg-white shadow-[0_0_6px_white]"
                                    />
                                )}
                            </motion.button>

                            {/* Tooltip */}
                            <div className="absolute -top-10 left-1/2 -translate-x-1/2 px-2.5 py-1 bg-elevated rounded-lg text-caption text-white opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap shadow-lg border border-[var(--border-subtle)] transition-all group-hover:-top-12">
                                {def.label}
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}

export default ToolBar
