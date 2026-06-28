'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { CharacterType } from '@/types/game';
import { GameEngine, GameStats } from '@/lib/game/GameEngine';
import HUD from './HUD';
import GameOver from './GameOver';
import WinScreen from './WinScreen';

interface GameCanvasProps {
  level: number;
  character: CharacterType;
  email: string;
  onLevelComplete: (score: number, enemiesKilled: number) => void;
  onGameOver: (score: number, enemiesKilled: number) => void;
  onFinalWin: (score: number, enemiesKilled: number) => void;
}

export default function GameCanvas({
  level,
  character,
  email,
  onLevelComplete,
  onGameOver,
  onFinalWin,
}: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const [stats, setStats] = useState<GameStats>({
    health: 100,
    score: 0,
    level,
    state: 'playing',
    enemiesKilled: 0,
  });
  const [showGameOver, setShowGameOver] = useState(false);
  const [showWin, setShowWin] = useState(false);
  const reportedRef = useRef(false);
  const [isMuted, setIsMuted] = useState(false);

  const handleStatsUpdate = useCallback((newStats: GameStats) => {
    setStats(newStats);

    // Use a ref (not state) so ALL closures — including the one captured at engine-creation
    // time — always see the live value. State-based guards go stale in long-lived callbacks.
    if (reportedRef.current) return;

    if (newStats.state === 'game-over') {
      reportedRef.current = true;
      setShowGameOver(true);
      fetch('/api/progress', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, currentLevel: level, score: newStats.score, enemiesKilled: newStats.enemiesKilled, completed: false, won: false, levelData: { character } }) }).catch(console.error);
      onGameOver(newStats.score, newStats.enemiesKilled);
    } else if (newStats.state === 'level-complete') {
      reportedRef.current = true;
      fetch('/api/progress', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, currentLevel: level, score: newStats.score, enemiesKilled: newStats.enemiesKilled, completed: true, won: false, levelData: { character } }) }).catch(console.error);
      setTimeout(() => onLevelComplete(newStats.score, newStats.enemiesKilled), 3200);
    } else if (newStats.state === 'win' && level === 4) {
      reportedRef.current = true;
      setShowWin(true);
      fetch('/api/progress', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, currentLevel: level, score: newStats.score, enemiesKilled: newStats.enemiesKilled, completed: true, won: true, levelData: { character } }) }).catch(console.error);
      onFinalWin(newStats.score, newStats.enemiesKilled);
    } else if (newStats.state === 'win' && level < 4) {
      reportedRef.current = true;
      fetch('/api/progress', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, currentLevel: level, score: newStats.score, enemiesKilled: newStats.enemiesKilled, completed: true, won: false, levelData: { character } }) }).catch(console.error);
      setTimeout(() => onLevelComplete(newStats.score, newStats.enemiesKilled), 3200);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const engine = new GameEngine(canvas, level, character, handleStatsUpdate);
    engineRef.current = engine;
    engine.init();

    return () => {
      window.removeEventListener('resize', resize);
      engine.destroy();
      engineRef.current = null;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level, character]);

  const handleRetry = () => {
    setShowGameOver(false);
    setShowWin(false);
    reportedRef.current = false;
    onGameOver(stats.score, stats.enemiesKilled);
  };

  const handleMainMenu = () => {
    setShowGameOver(false);
    setShowWin(false);
    reportedRef.current = false;
    onGameOver(0, 0);
  };

  return (
    <div className="relative w-full h-screen overflow-hidden" style={{ background: '#000010' }}>
      <canvas
        ref={canvasRef}
        className="block w-full h-full"
        style={{ cursor: 'crosshair' }}
      />

      {/* HUD overlay */}
      <HUD
        health={stats.health}
        score={stats.score}
        level={stats.level}
        character={character}
        bossHp={stats.bossHp}
        bossMaxHp={stats.bossMaxHp}
        isSummonActive={stats.isSummonActive}
        isRageMode={stats.isRageMode}
        killsThisLevel={stats.killsThisLevel}
        killsRequired={stats.killsRequired}
      />

      {/* Mute button */}
      <button
        onClick={() => setIsMuted(!isMuted)}
        className="absolute top-14 right-4 w-8 h-8 rounded-full flex items-center justify-center text-xs transition-all pointer-events-auto"
        style={{
          background: 'rgba(20,10,40,0.8)',
          border: '1px solid rgba(100,60,150,0.4)',
          color: '#9090c0',
        }}
      >
        {isMuted ? '🔇' : '🔊'}
      </button>

      {/* Game Over overlay */}
      {showGameOver && (
        <GameOver
          score={stats.score}
          level={stats.level}
          enemiesKilled={stats.enemiesKilled}
          onRetry={handleRetry}
          onMainMenu={handleMainMenu}
        />
      )}

      {/* Win overlay */}
      {showWin && level === 4 && (
        <WinScreen
          score={stats.score}
          enemiesKilled={stats.enemiesKilled}
          isFinalWin={true}
          level={level}
          onMainMenu={handleMainMenu}
        />
      )}
    </div>
  );
}
