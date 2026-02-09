import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useGameStore } from '../store/useGameStore'
import { MessageSquare, ThumbsUp, ThumbsDown, Meh } from 'lucide-react'

const TribunalDialogue = ({ mission, onComplete }) => {
    const { updateTrialTrust, addDialog, addXp, addAchievement } = useGameStore()

    const [round, setRound] = useState(0)
    const [trust, setTrust] = useState(mission?.initialTrust || 50)
    const [response, setResponse] = useState(null)
    const [showResponse, setShowResponse] = useState(false)
    const [ended, setEnded] = useState(false)

    const rounds = mission?.dialogueRounds || [
        {
            question: "Szymon. Ile tych owoców leżało w lodówce?",
            speaker: "Michał",
            options: [
                { id: 'lie', text: "Z tydzień...", trust: -15, response: "Szymon. Obaj wiemy że to nieprawda." },
                { id: 'truth', text: "Trzy tygodnie.", trust: 10, response: "Przynajmniej jesteś szczery." },
                { id: 'xddd', text: "XDDD", trust: -30, response: "Michał wstaje od stołu i wychodzi." }
            ]
        },
        {
            question: "I nikomu nie przyszło do głowy sprawdzić?",
            speaker: "Bartek",
            options: [
                { id: 'blame_self', text: "To była moja wina.", trust: 20, response: "Bartek kiwa głową z aprobatą." },
                { id: 'blame_others', text: "Wy też mogliście sprawdzić...", trust: -20, response: "CO?! Serio teraz?" },
                { id: 'naive', text: "Nie wiedziałem że owoce się psują...", trust: -5, response: "...serio?" }
            ]
        },
        {
            question: "Wiesz ile kosztowało nas pozbycie się tych muszek? 47,50 zł.",
            speaker: "Michał",
            options: [
                { id: 'pay', text: "Oddam wam.", trust: 15, response: "Ok. Przelej na konto." },
                { id: 'minimize', text: "Przesadzacie, to były tylko muszki.", trust: -25, response: "Ekran trzęsie się od wściekłości Michała." },
                { id: 'apologize', text: "Przepraszam. Więcej się nie powtórzy.", trust: 25, response: "Akceptacja." }
            ]
        }
    ]

    const currentRound = rounds[round]

    const handleChoice = (option) => {
        const newTrust = trust + option.trust
        setTrust(newTrust)
        setResponse(option.response)
        setShowResponse(true)
        updateTrialTrust(option.trust)
        addXp(10)

        setTimeout(() => {
            setShowResponse(false)

            if (round + 1 >= rounds.length) {
                // End of trial
                setEnded(true)
                determineEnding(newTrust)
            } else {
                setRound(round + 1)
            }
        }, 2500)
    }

    const determineEnding = (finalTrust) => {
        const endings = mission?.endings || {
            good: { minTrust: 70, text: "Pokój został przywrócony. Muszki nigdy nie wróciły.", achievement: 'penance' },
            neutral: { minTrust: 40, text: "Napięcie osłabło. Michał jeszcze przez tydzień patrzył krzywo." },
            bad: { minTrust: 0, text: "Szymon zapłacił 350 zł za profesjonalną dezynsekcję.", achievement: 'kosztowna_lekcja' }
        }

        let ending
        if (finalTrust >= endings.good.minTrust) {
            ending = endings.good
            addDialog("GOOD ENDING: " + ending.text, "System")
        } else if (finalTrust >= endings.neutral.minTrust) {
            ending = endings.neutral
            addDialog("NEUTRAL ENDING: " + ending.text, "System")
        } else {
            ending = endings.bad
            addDialog("BAD ENDING: " + ending.text, "System")
        }

        if (ending.achievement) {
            const achData = {
                id: ending.achievement,
                title: ending.achievement === 'penance' ? 'Pokuta' : 'Kosztowna Lekcja',
                description: ending.text
            }
            addAchievement(achData)
        }

        setTimeout(onComplete, 3000)
    }

    const getTrustColor = () => {
        if (trust >= 70) return 'text-emerald-400'
        if (trust >= 40) return 'text-amber-400'
        return 'text-red-400'
    }

    const getTrustEmoji = () => {
        if (trust >= 70) return '😊'
        if (trust >= 40) return '😐'
        return '😤'
    }

    if (ended) {
        return (
            <div className="fixed inset-0 z-50 bg-slate-950 flex items-center justify-center">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center max-w-md"
                >
                    <div className="text-6xl mb-4">{getTrustEmoji()}</div>
                    <h2 className={`text-3xl font-pixel mb-4 ${getTrustColor()}`}>
                        {trust >= 70 ? 'POKÓJ PRZYWRÓCONY' : trust >= 40 ? 'NAPIĘCIE OSŁABŁO' : 'KOSZTOWNA LEKCJA'}
                    </h2>
                    <p className="text-slate-400">Final Trust: {trust}%</p>
                </motion.div>
            </div>
        )
    }

    return (
        <div className="fixed inset-0 z-50 bg-slate-950 flex flex-col">
            {/* Trust Meter */}
            <div className="absolute top-4 left-4 right-4 flex items-center gap-4">
                <div className="text-2xl">{getTrustEmoji()}</div>
                <div className="flex-1 h-3 bg-slate-800 rounded-full overflow-hidden">
                    <motion.div
                        className={`h-full ${trust >= 70 ? 'bg-emerald-500' : trust >= 40 ? 'bg-amber-500' : 'bg-red-500'}`}
                        animate={{ width: `${trust}%` }}
                        transition={{ duration: 0.5 }}
                    />
                </div>
                <span className={`font-bold ${getTrustColor()}`}>{trust}%</span>
            </div>

            {/* Main Dialogue Area */}
            <div className="flex-1 flex items-center justify-center p-8">
                <AnimatePresence mode="wait">
                    {showResponse ? (
                        <motion.div
                            key="response"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="text-center max-w-lg"
                        >
                            <p className="text-2xl text-slate-300 italic">"{response}"</p>
                        </motion.div>
                    ) : (
                        <motion.div
                            key={`round-${round}`}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="text-center max-w-lg"
                        >
                            {/* Speaker */}
                            <div className="flex items-center justify-center gap-2 mb-4">
                                <MessageSquare size={20} className="text-slate-500" />
                                <span className="text-label">
                                    {currentRound?.speaker}
                                </span>
                            </div>

                            {/* Question */}
                            <h2 className="text-2xl font-bold text-white mb-8">
                                "{currentRound?.question}"
                            </h2>

                            {/* Options */}
                            <div className="space-y-3">
                                {currentRound?.options.map((option, idx) => (
                                    <motion.button
                                        key={option.id}
                                        whileHover={{ scale: 1.02, x: 10 }}
                                        whileTap={{ scale: 0.98 }}
                                        onClick={() => handleChoice(option)}
                                        className={`w-full px-6 py-4 rounded-xl text-left transition-all
                                            ${option.trust > 0
                                                ? 'bg-emerald-500/10 border border-emerald-500/50 hover:bg-emerald-500/20'
                                                : option.trust < -10
                                                    ? 'bg-red-500/10 border border-red-500/50 hover:bg-red-500/20'
                                                    : 'bg-slate-800 border border-slate-700 hover:bg-slate-700'
                                            }`}
                                    >
                                        <span className="text-white font-medium">{option.text}</span>
                                    </motion.button>
                                ))}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Progress */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2">
                {rounds.map((_, i) => (
                    <div
                        key={i}
                        className={`w-3 h-3 rounded-full ${i === round ? 'bg-white scale-125' :
                                i < round ? 'bg-emerald-500' : 'bg-slate-700'
                            }`}
                    />
                ))}
            </div>
        </div>
    )
}

export default TribunalDialogue
