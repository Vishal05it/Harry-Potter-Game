'use client';

interface GameOverProps {
  score: number;
  level: number;
  enemiesKilled: number;
  onRetry: () => void;
  onMainMenu: () => void;
}

export default function GameOver({ score, level, enemiesKilled, onRetry, onMainMenu }: GameOverProps) {
  return (
    <div
      className="absolute inset-0 flex items-center justify-center z-50"
      style={{ background: 'rgba(0,0,0,0.88)', backdropFilter: 'blur(4px)' }}
    >
      <div
        className="text-center rounded-2xl p-10 max-w-md w-full mx-4"
        style={{
          background: 'rgba(8,0,15,0.95)',
          border: '2px solid rgba(180,0,0,0.6)',
          boxShadow: '0 0 60px rgba(180,0,0,0.3), 0 0 120px rgba(100,0,0,0.2)',
        }}
      >
        <div
          className="text-6xl mb-4"
          style={{ filter: 'drop-shadow(0 0 20px rgba(200,0,0,0.8))' }}
        >
          💀
        </div>

        <h1
          className="text-4xl font-bold mb-2 tracking-widest"
          style={{
            fontFamily: '"Cinzel", serif',
            color: '#cc0000',
            textShadow: '0 0 20px rgba(200,0,0,0.8)',
          }}
        >
          GAME OVER
        </h1>

        <p
          className="text-sm mb-6 tracking-wide"
          style={{ color: '#7070a0', fontFamily: '"Cinzel", serif' }}
        >
          The darkness has prevailed...
        </p>

        <div
          className="rounded-xl p-4 mb-6 space-y-3"
          style={{ background: 'rgba(20,0,30,0.8)', border: '1px solid rgba(100,0,150,0.3)' }}
        >
          <div className="flex justify-between items-center">
            <span style={{ color: '#7070a0', fontFamily: '"Cinzel", serif' }} className="text-sm">
              Level Reached
            </span>
            <span
              style={{ color: '#c9a227', fontFamily: '"Cinzel", serif' }}
              className="font-bold"
            >
              {level} of 4
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span style={{ color: '#7070a0', fontFamily: '"Cinzel", serif' }} className="text-sm">
              Final Score
            </span>
            <span style={{ color: '#c9a227', fontFamily: '"Cinzel", serif' }} className="font-bold text-xl">
              {score.toLocaleString()}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span style={{ color: '#7070a0', fontFamily: '"Cinzel", serif' }} className="text-sm">
              Enemies Vanquished
            </span>
            <span style={{ color: '#aa66ff', fontFamily: '"Cinzel", serif' }} className="font-bold">
              {enemiesKilled}
            </span>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={onRetry}
            className="flex-1 py-3 rounded-xl font-semibold tracking-wider transition-all duration-300"
            style={{
              background: 'linear-gradient(135deg, rgba(180,20,20,0.9), rgba(100,0,0,0.9))',
              color: '#ffaaaa',
              fontFamily: '"Cinzel", serif',
              border: '1px solid rgba(200,50,50,0.5)',
            }}
            onMouseOver={e => {
              e.currentTarget.style.boxShadow = '0 0 20px rgba(200,0,0,0.5)';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseOut={e => {
              e.currentTarget.style.boxShadow = 'none';
              e.currentTarget.style.transform = 'none';
            }}
          >
            ↺ Try Again
          </button>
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
    </div>
  );
}
