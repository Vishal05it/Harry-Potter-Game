'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { CharacterType } from '@/types/game';
import CharacterSelect from '@/components/CharacterSelect';
import GameCanvas from '@/components/GameCanvas';
import WinScreen from '@/components/WinScreen';

type GamePhase = 'loading' | 'character-select' | 'playing' | 'level-win' | 'final-win';

interface UserData {
  _id: string;
  email: string;
  name: string;
}

interface ProgressData {
  currentLevel: number;
  highScore: number;
  completedLevels: { level: number; completed: boolean; score: number }[];
}

export default function GamePage() {
  const router = useRouter();
  const [user, setUser] = useState<UserData | null>(null);
  const [progress, setProgress] = useState<ProgressData | null>(null);
  const [phase, setPhase] = useState<GamePhase>('loading');
  const [currentLevel, setCurrentLevel] = useState(1);
  const [character, setCharacter] = useState<CharacterType>('harry');
  const [levelScore, setLevelScore] = useState(0);
  const [levelEnemies, setLevelEnemies] = useState(0);
  const [totalScore, setTotalScore] = useState(0);
  const [totalEnemies, setTotalEnemies] = useState(0);
  const [gameKey, setGameKey] = useState(0);
  // Pre-computed next level locked in at the moment the current level ends.
  // handleNextLevel reads this — so repeated button clicks are idempotent.
  const nextLevelRef = useRef(1);

  useEffect(() => {
    const stored = sessionStorage.getItem('hp_user');
    const storedProgress = sessionStorage.getItem('hp_progress');
    if (!stored) {
      router.push('/');
      return;
    }
    try {
      const u: UserData = JSON.parse(stored);
      setUser(u);
      let resumeLevel = 1;
      if (storedProgress) {
        const p: ProgressData = JSON.parse(storedProgress);
        setProgress(p);
        // Resume from the highest level the player has reached
        if (p.currentLevel && p.currentLevel >= 1 && p.currentLevel <= 4) {
          resumeLevel = p.currentLevel;
        }
      }
      nextLevelRef.current = resumeLevel;
      setCurrentLevel(resumeLevel);
      setPhase('character-select');
    } catch {
      sessionStorage.removeItem('hp_user');
      router.push('/');
    }
  }, [router]);

  const handleCharacterSelect = (char: CharacterType) => {
    setCharacter(char);
    setPhase('playing');
    setGameKey(k => k + 1);
  };

  const handleLevelComplete = useCallback((score: number, enemies: number) => {
    setLevelScore(score);
    setLevelEnemies(enemies);
    setTotalScore(prev => prev + score);
    setTotalEnemies(prev => prev + enemies);

    if (currentLevel < 4) {
      const nextLevel = currentLevel + 1;
      // Lock in the next level once — repeated calls (stale-closure duplicate fire)
      // always write the same value, so handleNextLevel stays idempotent.
      nextLevelRef.current = nextLevel;
      // Persist immediately so a future game-over at this level resumes correctly.
      try {
        const raw = sessionStorage.getItem('hp_progress');
        const p = raw ? JSON.parse(raw) : {};
        p.currentLevel = nextLevel;
        sessionStorage.setItem('hp_progress', JSON.stringify(p));
      } catch {}
      // Functional updater: silently ignores the duplicate call fired ~3s later
      // by the game engine emitting both 'level-complete' and 'win' states.
      setPhase(prev => (prev === 'playing' ? 'level-win' : prev));
    }
  }, [currentLevel]);

  // Game over → restart from the SAME level the player was on, not from level 1
  const handleGameOver = useCallback(() => {
    setLevelScore(0);
    setLevelEnemies(0);
    setPhase('character-select');
    setGameKey(k => k + 1);
  }, []);

  const handleFinalWin = useCallback((score: number, enemies: number) => {
    setLevelScore(score);
    setLevelEnemies(enemies);
    setTotalScore(prev => prev + score);
    setTotalEnemies(prev => prev + enemies);
    // After beating the game, reset stored level to 1 so next play-through starts fresh.
    nextLevelRef.current = 1;
    try {
      const raw = sessionStorage.getItem('hp_progress');
      const p = raw ? JSON.parse(raw) : {};
      p.currentLevel = 1;
      sessionStorage.setItem('hp_progress', JSON.stringify(p));
    } catch {}
    setPhase('final-win');
  }, []);

  const handleNextLevel = () => {
    // nextLevelRef was locked in by handleLevelComplete — idempotent on repeat clicks.
    setCurrentLevel(nextLevelRef.current);
    setPhase('character-select');
    setGameKey(k => k + 1);
  };

  const handleMainMenu = () => {
    // Use the level already persisted by handleLevelComplete / handleFinalWin
    // so "Main Menu" from the win screen lands on the correct next level.
    setCurrentLevel(nextLevelRef.current);
    setLevelScore(0);
    setLevelEnemies(0);
    setTotalScore(0);
    setTotalEnemies(0);
    setPhase('character-select');
    setGameKey(k => k + 1);
  };

  const handleLogout = () => {
    sessionStorage.removeItem('hp_user');
    sessionStorage.removeItem('hp_progress');
    router.push('/');
  };

  if (phase === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#03000f' }}>
        <div className="text-center">
          <div className="text-5xl mb-4" style={{ animation: 'pulse 1s infinite alternate' }}>
            ⚡
          </div>
          <p style={{ color: '#c9a227', fontFamily: '"Cinzel", serif', letterSpacing: '0.2em' }}>
            Loading...
          </p>
        </div>
      </div>
    );
  }

  if (phase === 'character-select') {
    return (
      <div className="relative">
        <CharacterSelect
          level={currentLevel}
          onSelect={handleCharacterSelect}
          userName={user?.name || 'Wizard'}
        />

        <div className="fixed top-4 right-4 z-50 flex gap-2 items-center">
          {progress && (
            <div
              className="px-3 py-1 rounded-full text-xs"
              style={{
                background: 'rgba(20,10,40,0.9)',
                border: '1px solid rgba(201,162,39,0.3)',
                color: '#c9a227',
                fontFamily: '"Cinzel", serif',
              }}
            >
              Best: {(progress.highScore || 0).toLocaleString()}
            </div>
          )}
          <button
            onClick={handleLogout}
            className="px-3 py-1 rounded-full text-xs transition-all"
            style={{
              background: 'rgba(20,10,40,0.9)',
              border: '1px solid rgba(100,60,150,0.4)',
              color: '#9090c0',
              fontFamily: '"Cinzel", serif',
            }}
          >
            Logout
          </button>
        </div>

        {totalScore > 0 && (
          <div
            className="fixed bottom-4 left-4 z-50 px-4 py-2 rounded-xl text-sm"
            style={{
              background: 'rgba(20,10,40,0.9)',
              border: '1px solid rgba(201,162,39,0.3)',
              color: '#c9a227',
              fontFamily: '"Cinzel", serif',
            }}
          >
            Session Score: {totalScore.toLocaleString()}
          </div>
        )}
      </div>
    );
  }

  if (phase === 'playing') {
    return (
      <GameCanvas
        key={gameKey}
        level={currentLevel}
        character={character}
        email={user?.email || ''}
        onLevelComplete={handleLevelComplete}
        onGameOver={handleGameOver}
        onFinalWin={handleFinalWin}
      />
    );
  }

  if (phase === 'level-win') {
    return (
      <div className="min-h-screen relative" style={{ background: '#03000f' }}>
        <div className="absolute inset-0 overflow-hidden">
          {[...Array(60)].map((_, i) => (
            <div
              key={i}
              className="absolute rounded-full"
              style={{
                width: '4px',
                height: '4px',
                background: ['#c9a227', '#aa66ff', '#44ffaa', '#ff6688'][i % 4],
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animation: `twinkle ${2 + Math.random() * 3}s infinite ${Math.random() * 3}s`,
              }}
            />
          ))}
        </div>
        <WinScreen
          score={levelScore}
          enemiesKilled={levelEnemies}
          isFinalWin={false}
          level={currentLevel}
          onNext={handleNextLevel}
          onMainMenu={handleMainMenu}
        />
      </div>
    );
  }

  if (phase === 'final-win') {
    return (
      <div className="min-h-screen relative" style={{ background: '#03000f' }}>
        <WinScreen
          score={totalScore}
          enemiesKilled={totalEnemies}
          isFinalWin={true}
          level={4}
          onMainMenu={handleMainMenu}
        />
      </div>
    );
  }

  return null;
}
