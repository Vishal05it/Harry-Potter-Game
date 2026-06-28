'use client';

import { useEffect, useState } from 'react';

interface WinScreenProps {
  score: number;
  enemiesKilled: number;
  isFinalWin: boolean;
  level: number;
  onNext?: () => void;
  onMainMenu: () => void;
}

export default function WinScreen({ score, enemiesKilled, isFinalWin, level, onNext, onMainMenu }: WinScreenProps) {
  const [particles, setParticles] = useState<{ x: number; y: number; color: string; delay: number }[]>([]);

  useEffect(() => {
    const pts = Array.from({ length: 30 }, () => ({
      x: Math.random() * 100,
      y: Math.random() * 100,
      color: ['#c9a227', '#aa66ff', '#ff6688', '#44ffaa'][Math.floor(Math.random() * 4)],
      delay: Math.random() * 3,
    }));
    setParticles(pts);
  }, []);

  return (
    <div
      className="absolute inset-0 flex items-center justify-center z-50 overflow-hidden"
      style={{ background: 'rgba(0,0,0,0.9)', backdropFilter: 'blur(6px)' }}
    >
      {particles.map((p, i) => (
        <div
          key={i}
          className="absolute rounded-full"
          style={{
            width: '6px',
            height: '6px',
            background: p.color,
            left: `${p.x}%`,
            top: `${p.y}%`,
            animation: `floatUp 3s infinite ${p.delay}s`,
            boxShadow: `0 0 8px ${p.color}`,
          }}
        />
      ))}

      <div
        className="relative z-10 text-center rounded-2xl p-10 max-w-md w-full mx-4"
        style={{
          background: 'rgba(5,0,25,0.97)',
          border: '2px solid rgba(201,162,39,0.6)',
          boxShadow: isFinalWin
            ? '0 0 60px rgba(201,162,39,0.4), 0 0 120px rgba(100,50,200,0.3)'
            : '0 0 40px rgba(201,162,39,0.3)',
        }}
      >
        <div className="text-6xl mb-4">
          {isFinalWin ? '🏆' : '⭐'}
        </div>

        <h1
          className="text-4xl font-bold mb-2 tracking-widest"
          style={{
            fontFamily: '"Cinzel", serif',
            color: '#c9a227',
            textShadow: '0 0 20px rgba(201,162,39,0.8)',
          }}
        >
          {isFinalWin ? 'VICTORY!' : 'LEVEL CLEAR!'}
        </h1>

        <p
          className="text-sm mb-2 tracking-wide"
          style={{ color: '#9090c0', fontFamily: '"Cinzel", serif' }}
        >
          {isFinalWin
            ? 'You have defeated Lord Voldemort! The Wizarding World is safe!'
            : `Level ${level} conquered! Onward, brave wizard!`}
        </p>

        {isFinalWin && (
          <div
            className="my-4 px-4 py-2 rounded-xl"
            style={{ background: 'rgba(201,162,39,0.1)', border: '1px solid rgba(201,162,39,0.3)' }}
          >
            <p style={{ color: '#c9a227', fontFamily: '"Cinzel", serif', fontSize: '12px' }} className="tracking-widest">
              ✦ THE DARK LORD HAS FALLEN ✦
            </p>
          </div>
        )}

        <div
          className="rounded-xl p-4 mb-6 space-y-3"
          style={{ background: 'rgba(20,10,40,0.8)', border: '1px solid rgba(201,162,39,0.2)' }}
        >
          <div className="flex justify-between items-center">
            <span style={{ color: '#7070a0', fontFamily: '"Cinzel", serif' }} className="text-sm">
              Level Score
            </span>
            <span
              style={{ color: '#c9a227', fontFamily: '"Cinzel", serif' }}
              className="font-bold text-xl"
            >
              {score.toLocaleString()}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span style={{ color: '#7070a0', fontFamily: '"Cinzel", serif' }} className="text-sm">
              Enemies Defeated
            </span>
            <span style={{ color: '#aa66ff', fontFamily: '"Cinzel", serif' }} className="font-bold">
              {enemiesKilled}
            </span>
          </div>
        </div>

        <div className="flex gap-3">
          {!isFinalWin && onNext && (
            <button
              onClick={onNext}
              className="flex-1 py-3 rounded-xl font-semibold tracking-wider transition-all duration-300"
              style={{
                background: 'linear-gradient(135deg, rgba(201,162,39,0.9), rgba(150,100,20,0.9))',
                color: '#0a0800',
                fontFamily: '"Cinzel", serif',
                border: '1px solid rgba(201,162,39,0.5)',
              }}
              onMouseOver={e => {
                e.currentTarget.style.boxShadow = '0 0 25px rgba(201,162,39,0.5)';
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseOut={e => {
                e.currentTarget.style.boxShadow = 'none';
                e.currentTarget.style.transform = 'none';
              }}
            >
              Next Level →
            </button>
          )}
          <button
            onClick={onMainMenu}
            className="flex-1 py-3 rounded-xl font-semibold tracking-wider transition-all duration-300"
            style={{
              background: 'rgba(20,10,40,0.8)',
              color: '#9090c0',
              fontFamily: '"Cinzel", serif',
              border: '1px solid rgba(80,60,120,0.4)',
            }}
            onMouseOver={e => {
              e.currentTarget.style.boxShadow = '0 0 15px rgba(100,60,200,0.3)';
              e.currentTarget.style.borderColor = 'rgba(150,100,255,0.6)';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseOut={e => {
              e.currentTarget.style.boxShadow = 'none';
              e.currentTarget.style.borderColor = 'rgba(80,60,120,0.4)';
              e.currentTarget.style.transform = 'none';
            }}
          >
            ⌂ Main Menu
          </button>
        </div>
      </div>

      <style jsx>{`
        @keyframes floatUp {
          0% { transform: translateY(0) scale(1); opacity: 1; }
          100% { transform: translateY(-120px) scale(0.3); opacity: 0; }
        }
      `}</style>
    </div>
  );
}
