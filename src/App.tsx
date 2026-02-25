/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, Timer, RotateCcw, Play, Info, ChevronRight } from 'lucide-react';

// --- Types ---
type GameState = 'IDLE' | 'PLAYING' | 'FINISHED';

interface Color {
  h: number;
  s: number;
  l: number;
}

interface LevelData {
  baseColor: Color;
  targetColor: Color;
  targetIndex: number;
  diff: number;
}

// --- Constants ---
const GRID_SIZE = 5;
const INITIAL_TIME = 30;
const TIME_BONUS = 2;

// --- Utils ---
const getRandomInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

const generateLevel = (score: number): LevelData => {
  const h = getRandomInt(0, 360);
  const s = getRandomInt(40, 80);
  const l = getRandomInt(40, 70);
  
  // Difficulty curve: difference decreases as score increases
  // Starts at 20% difference, minimum 1%
  const diff = Math.max(1, 20 - Math.floor(score / 2));
  
  const isLighter = Math.random() > 0.5;
  const targetL = isLighter ? Math.min(95, l + diff) : Math.max(5, l - diff);
  
  return {
    baseColor: { h, s, l },
    targetColor: { h, s, l: targetL },
    targetIndex: getRandomInt(0, GRID_SIZE * GRID_SIZE - 1),
    diff
  };
};

const colorToCss = (c: Color) => `hsl(${c.h}, ${c.s}%, ${c.l}%)`;

export default function App() {
  const [gameState, setGameState] = useState<GameState>('IDLE');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(INITIAL_TIME);
  const [level, setLevel] = useState<LevelData | null>(null);
  const [highScore, setHighScore] = useState(0);
  const [showInfo, setShowInfo] = useState(false);
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const startNewGame = useCallback(() => {
    setScore(0);
    setTimeLeft(INITIAL_TIME);
    setGameState('PLAYING');
    setLevel(generateLevel(0));
  }, []);

  const handleCorrect = useCallback(() => {
    const newScore = score + 1;
    setScore(newScore);
    setTimeLeft(prev => Math.min(INITIAL_TIME, prev + TIME_BONUS));
    setLevel(generateLevel(newScore));
  }, [score]);

  const handleWrong = useCallback(() => {
    setTimeLeft(prev => Math.max(0, prev - 3)); // Penalty
  }, []);

  const endGame = useCallback(() => {
    setGameState('FINISHED');
    if (timerRef.current) clearInterval(timerRef.current);
  }, []);

  // Timer logic
  useEffect(() => {
    if (gameState === 'PLAYING') {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            endGame();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [gameState, endGame]);

  // Update high score
  useEffect(() => {
    if (score > highScore) {
      setHighScore(score);
    }
  }, [score, highScore]);

  return (
    <div className="min-h-screen bg-[#F5F5F5] text-[#1A1A1A] font-sans selection:bg-emerald-100 p-4 md:p-8 flex flex-col items-center justify-center">
      {/* Header */}
      <header className="w-full max-w-xl mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-emerald-600">ChromaVision</h1>
          <p className="text-sm text-stone-500 font-medium uppercase tracking-widest">Art Student Edition</p>
        </div>
        <button 
          onClick={() => setShowInfo(!showInfo)}
          className="p-2 rounded-full hover:bg-white transition-colors border border-transparent hover:border-stone-200"
        >
          <Info size={20} className="text-stone-400" />
        </button>
      </header>

      <main className="w-full max-w-xl flex flex-col gap-6">
        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-stone-100 flex flex-col items-center">
            <span className="text-[10px] uppercase tracking-wider text-stone-400 font-bold mb-1">Score</span>
            <span className="text-2xl font-mono font-bold text-emerald-600">{score}</span>
          </div>
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-stone-100 flex flex-col items-center relative overflow-hidden">
            <span className="text-[10px] uppercase tracking-wider text-stone-400 font-bold mb-1">Time</span>
            <span className={`text-2xl font-mono font-bold transition-colors ${timeLeft < 10 ? 'text-red-500' : 'text-stone-700'}`}>
              {timeLeft}s
            </span>
            {gameState === 'PLAYING' && (
              <motion.div 
                className="absolute bottom-0 left-0 h-1 bg-emerald-500"
                initial={{ width: '100%' }}
                animate={{ width: `${(timeLeft / INITIAL_TIME) * 100}%` }}
                transition={{ duration: 1, ease: "linear" }}
              />
            )}
          </div>
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-stone-100 flex flex-col items-center">
            <span className="text-[10px] uppercase tracking-wider text-stone-400 font-bold mb-1">Best</span>
            <span className="text-2xl font-mono font-bold text-stone-700">{highScore}</span>
          </div>
        </div>

        {/* Game Grid / States */}
        <div className="aspect-square w-full bg-white rounded-3xl shadow-xl border border-stone-100 p-4 md:p-6 flex items-center justify-center overflow-hidden relative">
          <AnimatePresence mode="wait">
            {gameState === 'IDLE' && (
              <motion.div 
                key="idle"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.1 }}
                className="flex flex-col items-center text-center gap-6"
              >
                <div className="w-24 h-24 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-500">
                  <Play size={48} fill="currentColor" />
                </div>
                <div>
                  <h2 className="text-xl font-bold mb-2">Ready for the challenge?</h2>
                  <p className="text-stone-500 text-sm max-w-xs">
                    Find the block with the slightly different color. The difference gets smaller as you progress.
                  </p>
                </div>
                <button 
                  onClick={startNewGame}
                  className="px-8 py-3 bg-[#1A1A1A] text-white rounded-full font-bold hover:scale-105 transition-transform active:scale-95 shadow-lg"
                >
                  Start Challenge
                </button>
              </motion.div>
            )}

            {gameState === 'PLAYING' && level && (
              <motion.div 
                key="playing"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="grid gap-2 w-full h-full"
                style={{ 
                  gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
                  gridTemplateRows: `repeat(${GRID_SIZE}, 1fr)`
                }}
              >
                {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => (
                  <motion.button
                    key={`${score}-${i}`}
                    whileHover={{ scale: 0.98 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => i === level.targetIndex ? handleCorrect() : handleWrong()}
                    className="w-full h-full rounded-lg md:rounded-xl shadow-sm transition-shadow hover:shadow-md"
                    style={{ 
                      backgroundColor: colorToCss(i === level.targetIndex ? level.targetColor : level.baseColor)
                    }}
                  />
                ))}
              </motion.div>
            )}

            {gameState === 'FINISHED' && (
              <motion.div 
                key="finished"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center text-center gap-6"
              >
                <div className="w-24 h-24 bg-amber-50 rounded-full flex items-center justify-center text-amber-500">
                  <Trophy size={48} />
                </div>
                <div>
                  <h2 className="text-2xl font-bold mb-1">Session Complete</h2>
                  <p className="text-stone-500 text-sm">Your visual sensitivity score is</p>
                  <div className="text-6xl font-black text-emerald-600 my-2">{score}</div>
                  <p className="text-xs font-bold text-stone-400 uppercase tracking-widest">
                    {score > 30 ? 'Eagle Eye' : score > 15 ? 'Art Professional' : 'Student Level'}
                  </p>
                </div>
                <button 
                  onClick={startNewGame}
                  className="flex items-center gap-2 px-8 py-3 bg-[#1A1A1A] text-white rounded-full font-bold hover:scale-105 transition-transform active:scale-95 shadow-lg"
                >
                  <RotateCcw size={18} />
                  Try Again
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Info Panel */}
        <AnimatePresence>
          {showInfo && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="bg-emerald-50 border border-emerald-100 p-6 rounded-3xl text-emerald-900">
                <h3 className="font-bold mb-3 flex items-center gap-2">
                  <Info size={18} />
                  How it works
                </h3>
                <ul className="text-sm space-y-3 opacity-80">
                  <li className="flex gap-2">
                    <ChevronRight size={16} className="shrink-0 mt-0.5" />
                    <span>We use the <strong>HSL (Hue, Saturation, Lightness)</strong> color model to generate challenges.</span>
                  </li>
                  <li className="flex gap-2">
                    <ChevronRight size={16} className="shrink-0 mt-0.5" />
                    <span>The target block has a slight variation in <strong>Lightness</strong>.</span>
                  </li>
                  <li className="flex gap-2">
                    <ChevronRight size={16} className="shrink-0 mt-0.5" />
                    <span>Initial difference is 20%. As you score, it drops to as low as 1%, testing the limits of human perception.</span>
                  </li>
                </ul>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer */}
        <footer className="mt-4 text-center">
          <p className="text-[10px] text-stone-400 uppercase tracking-[0.2em] font-bold">
            Designed for Precision & Focus
          </p>
        </footer>
      </main>
    </div>
  );
}
