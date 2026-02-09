import { useState, useEffect } from 'react'
import { AnimatePresence } from 'framer-motion'
import { useGameStore } from './store/useGameStore'

import StartScreen from './components/StartScreen'
import GameHUD from './components/GameHUD'
import MissionRenderer from './components/MissionRenderer'
import DialogBox from './components/DialogBox'
import EndScreen from './components/EndScreen'
import GameOver from './components/GameOver'
import AchievementToast from './components/AchievementToast'
import ComboCounter from './components/ComboCounter'
import ToolBar from './components/ToolBar'
import Map from './components/Map'
import DevMenu from './components/DevMenu'

function App() {
    const { gameState, latestAchievement, clearLatestAchievement, dialogs } = useGameStore()
    const [gameOverMessage, setGameOverMessage] = useState(null)
    const [isMapOpen, setIsMapOpen] = useState(false)

    // Function to trigger game over (can be called from anywhere)
    const triggerGameOver = (message) => {
        console.log('[App] Game over triggered:', message)
        setGameOverMessage(message)
        useGameStore.getState().setGameState('GAMEOVER')
        useGameStore.getState().incrementStat('gameOvers')
        useGameStore.getState().updateTrust('michal', -5)
        useGameStore.getState().updateTrust('bartek', -3)
    }

    // Reset game and global keyboard listeners
    useEffect(() => {
        const handleKeyDown = (e) => {
            // Hotkey 'R' to reset game
            if (e.key.toLowerCase() === 'r' && !e.ctrlKey && !e.metaKey) {
                if (window.confirm("Czy na pewno chcesz zresetować grę? Stracisz cały postęp.")) {
                    useGameStore.getState().resetGame()
                    window.location.reload()
                }
            }
        }

        window.addEventListener('keydown', handleKeyDown)
        window.triggerGameOver = triggerGameOver
        console.log('[App] Global keyboard listeners and triggerGameOver registered')

        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [])

    return (
        <div className="min-h-screen bg-slate-950 text-white relative overflow-x-hidden">
            <AnimatePresence mode="wait">
                {/* Start Screen */}
                {gameState === 'START' && (
                    <StartScreen key="start" />
                )}

                {/* Main Game */}
                {gameState === 'PLAYING' && (
                    <div key="playing" className="relative min-h-screen">
                        <GameHUD onOpenMap={() => setIsMapOpen(true)} />
                        <ComboCounter />
                        <MissionRenderer />
                        <ToolBar />

                        {/* Map Overlay */}
                        <Map isOpen={isMapOpen} onClose={() => setIsMapOpen(false)} />

                        {/* Dialog Box */}
                        {dialogs.length > 0 && (
                            <DialogBox />
                        )}
                    </div>
                )}

                {/* Game Over */}
                {gameState === 'GAMEOVER' && (
                    <GameOver key="gameover" message={gameOverMessage} />
                )}

                {/* Win / End Screen */}
                {gameState === 'WIN' && (
                    <EndScreen key="win" />
                )}
            </AnimatePresence>

            {/* Achievement Toast (always visible layer) */}
            <AnimatePresence>
                {latestAchievement && (
                    <AchievementToast
                        achievement={latestAchievement}
                        onClose={clearLatestAchievement}
                    />
                )}
            </AnimatePresence>

            {/* Dev Menu (always available, toggled by ';') */}
            <DevMenu />
        </div>
    )
}

export default App
