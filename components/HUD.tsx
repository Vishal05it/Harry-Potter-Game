'use client';

import { CharacterType } from '@/types/game';

interface HUDProps {
  health: number;
  score: number;
  level: number;
  character: CharacterType;
  bossHp?: number;
  bossMaxHp?: number;
  isSummonActive?: boolean;
  isRageMode?: boolean;
  killsThisLevel?: number;
  killsRequired?: number;
}

export default function HUD({
  health,
  score,
  level,
  character,
  bossHp,
  bossMaxHp,
  isSummonActive,
  isRageMode,
  killsThisLevel,
  killsRequired,
}: HUDProps) {
  const healthColor =
    health > 60 ? '#22c55e' : health > 30 ? '#f59e0b' : '#ef4444';
  const healthGlow =
    health > 60 ? 'rgba(34,197,94,0.4)' : health > 30 ? 'rgba(245,158,11,0.4)' : 'rgba(239,68,68,0.5)';
  const charColor = character === 'harry' ? '#c9a227' : '#aa66ff';
  const bossName = level === 3 ? 'Bellatrix Lestrange' : 'Lord Voldemort';
  const bossColor = level === 3 ? '#cc44ff' : (isRageMode ? '#ff4400' : '#00ff44');

  const showKillMeter = (level === 1 || level === 2) && killsThisLevel !== undefined && killsRequired !== undefined;
  const killPct = showKillMeter ? Math.min(1, killsThisLevel! / killsRequired!) : 0;
  const killLabel = level === 1 ? 'Death Eaters Slain' : 'Giant Eaters Slain';

  return (
    <div className="absolute inset-0 pointer-events-none select-none">
      {/* Top bar */}
      <div
        className="absolute top-0 left-0 right-0 flex items-center gap-4 px-4 py-2"
        style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.88), transparent)' }}
      >
        {/* Character name */}
        <div
          className="text-xs tracking-widest font-semibold px-3 py-1 rounded-full"
          style={{
            color: charColor,
            background: `${charColor}15`,
            border: `1px solid ${charColor}40`,
            fontFamily: '"Cinzel", serif',
          }}
        >
          {character === 'harry' ? '⚡ Harry Potter' : '🔮 Dumbledore'}
        </div>

        {/* Health bar */}
        <div className="flex-1 max-w-xs">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="text-xs" style={{ color: '#9090c0' }}>HP</span>
            <span className="text-xs font-bold" style={{ color: healthColor }}>
              {Math.round(health)}%
            </span>
          </div>
          <div
            className="h-3 rounded-full overflow-hidden"
            style={{ background: 'rgba(30,10,40,0.8)', border: '1px solid rgba(100,60,150,0.4)' }}
          >
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${Math.max(0, health)}%`,
                background: `linear-gradient(90deg, ${healthColor}aa, ${healthColor})`,
                boxShadow: `0 0 8px ${healthGlow}`,
              }}
            />
          </div>
        </div>

        {/* Score */}
        <div className="ml-auto text-right">
          <div className="text-xs" style={{ color: '#7070a0' }}>SCORE</div>
          <div
            className="text-lg font-bold tabular-nums"
            style={{ color: '#c9a227', fontFamily: '"Cinzel", serif', textShadow: '0 0 10px rgba(201,162,39,0.5)' }}
          >
            {score.toLocaleString()}
          </div>
        </div>

        {/* Level */}
        <div
          className="px-3 py-1 rounded-full text-xs font-bold tracking-wider"
          style={{
            background: 'rgba(201,162,39,0.1)',
            border: '1px solid rgba(201,162,39,0.3)',
            color: '#c9a227',
            fontFamily: '"Cinzel", serif',
          }}
        >
          LVL {level}
        </div>
      </div>

      {/* Kill progress meter — Levels 1 and 2 */}
      {showKillMeter && (
        <div
          className="absolute top-14 left-1/2 -translate-x-1/2 px-5 py-2 rounded-2xl"
          style={{
            background: 'rgba(0,0,0,0.75)',
            border: '1px solid rgba(120,80,180,0.4)',
            minWidth: 260,
          }}
        >
          <div className="flex justify-between items-center mb-1">
            <span
              className="text-xs tracking-wider"
              style={{ color: '#aa88dd', fontFamily: '"Cinzel", serif' }}
            >
              ☠ {killLabel}
            </span>
            <span className="text-xs font-bold" style={{ color: '#ffdd88' }}>
              {killsThisLevel} / {killsRequired}
            </span>
          </div>
          <div
            className="h-2 rounded-full overflow-hidden"
            style={{ background: 'rgba(40,20,60,0.9)', border: '1px solid rgba(100,60,160,0.3)' }}
          >
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${killPct * 100}%`,
                background: killPct >= 0.7
                  ? 'linear-gradient(90deg, #cc6600, #ffaa00)'
                  : 'linear-gradient(90deg, #6600cc, #aa44ff)',
                boxShadow: killPct >= 0.7
                  ? '0 0 8px rgba(255,160,0,0.6)'
                  : '0 0 8px rgba(150,60,255,0.5)',
              }}
            />
          </div>
        </div>
      )}

      {/* Boss HP bar */}
      {(level === 3 || level === 4) && bossHp !== undefined && bossMaxHp !== undefined && (
        <div
          className="absolute bottom-0 left-0 right-0 px-6 py-4"
          style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.9), transparent)' }}
        >
          <div className="max-w-lg mx-auto">
            <div className="flex justify-between items-center mb-1">
              <span
                className="text-sm font-bold tracking-wider"
                style={{
                  color: bossColor,
                  fontFamily: '"Cinzel", serif',
                  textShadow: `0 0 8px ${bossColor}88`,
                }}
              >
                ☠ {bossName}
              </span>
              <span className="text-sm" style={{ color: bossColor }}>
                {bossHp} / {bossMaxHp}
              </span>
            </div>
            <div
              className="h-4 rounded-full overflow-hidden"
              style={{ background: 'rgba(20,0,30,0.9)', border: `1px solid ${bossColor}40` }}
            >
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${(bossHp / bossMaxHp) * 100}%`,
                  background: `linear-gradient(90deg, ${bossColor}80, ${bossColor})`,
                  boxShadow: `0 0 12px ${bossColor}88`,
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Summon warning */}
      {isSummonActive && (
        <div
          className="absolute top-20 left-1/2 -translate-x-1/2 px-6 py-2 rounded-xl text-sm font-bold tracking-widest animate-pulse"
          style={{
            background: 'rgba(150,0,0,0.8)',
            border: '1px solid rgba(255,50,50,0.6)',
            color: '#ff8888',
            fontFamily: '"Cinzel", serif',
          }}
        >
          ⚠ Voldemort summons Death Eaters! ⚠
        </div>
      )}

      {/* Rage mode warning */}
      {isRageMode && (
        <div
          className="absolute top-32 left-1/2 -translate-x-1/2 px-4 py-1 rounded-xl text-xs font-bold tracking-widest"
          style={{
            background: 'rgba(200,50,0,0.7)',
            border: '1px solid rgba(255,100,0,0.5)',
            color: '#ffaa44',
            fontFamily: '"Cinzel", serif',
          }}
        >
          ⚡ ENRAGED MODE ⚡
        </div>
      )}

      {/* Controls hint */}
      <div
        className="absolute bottom-6 right-4 text-right text-xs"
        style={{ color: 'rgba(120,120,180,0.6)', fontFamily: '"Cinzel", serif' }}
      >
        <div>Arrow Keys / Mouse: Move</div>
        <div>Left Click / Space: Cast Spell</div>
      </div>
    </div>
  );
}
