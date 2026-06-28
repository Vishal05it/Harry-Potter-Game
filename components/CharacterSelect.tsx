'use client';

import { useState } from 'react';
import { CharacterType } from '@/types/game';

interface CharacterSelectProps {
  level: number;
  onSelect: (character: CharacterType) => void;
  userName: string;
}

const characters = [
  {
    id: 'harry' as CharacterType,
    name: 'Harry Potter',
    title: 'The Chosen One',
    description: 'Armed with his faithful wand and lightning-fast reflexes, Harry brings courage and quick golden laser magic to each fight.',
    stats: { speed: 85, power: 70, agility: 90 },
    color: '#c9a227',
    glowColor: 'rgba(201,162,39,0.4)',
    emoji: '⚡',
    traits: ['Swift Movement', 'Golden Spells', 'Unbreakable Will'],
  },
  {
    id: 'dumbledore' as CharacterType,
    name: 'Albus Dumbledore',
    title: 'The Greatest Wizard',
    description: 'The most powerful wizard of his age, Dumbledore channels ancient purple magic with unmatched wisdom and devastating precision.',
    stats: { speed: 70, power: 95, agility: 75 },
    color: '#aa66ff',
    glowColor: 'rgba(170,102,255,0.4)',
    emoji: '🔮',
    traits: ['Devastating Power', 'Purple Arcane Magic', 'Legendary Wisdom'],
  },
];

const levelNames = ['The Flying Death Eaters', 'The Giant Horde', 'Bellatrix Lestrange', 'Lord Voldemort'];

export default function CharacterSelect({ level, onSelect, userName }: CharacterSelectProps) {
  const [hovered, setHovered] = useState<CharacterType | null>(null);
  const [selected, setSelected] = useState<CharacterType | null>(null);

  const handleSelect = (char: CharacterType) => {
    setSelected(char);
    setTimeout(() => onSelect(char), 400);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden" style={{ background: '#03000f' }}>
      <div className="absolute inset-0">
        {[...Array(80)].map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full"
            style={{
              width: `${Math.random() * 2 + 1}px`,
              height: `${Math.random() * 2 + 1}px`,
              background: i % 5 === 0 ? '#c9a22744' : '#ffffff44',
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              animation: `pulse ${2 + Math.random() * 4}s infinite ${Math.random() * 4}s alternate`,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 w-full max-w-4xl px-4 py-8">
        <div className="text-center mb-6">
          <p style={{ color: '#9090c0', fontFamily: '"Cinzel", serif' }} className="text-sm tracking-widest mb-2">
            Welcome, {userName}
          </p>
          <h1
            style={{
              fontFamily: '"Cinzel", serif',
              color: '#c9a227',
              textShadow: '0 0 30px rgba(201,162,39,0.5)',
            }}
            className="text-3xl md:text-4xl font-bold tracking-wider mb-2"
          >
            ✦ Choose Your Champion ✦
          </h1>
          <div
            className="inline-block px-4 py-1 rounded-full text-sm tracking-wider mt-1"
            style={{
              background: 'rgba(201,162,39,0.1)',
              border: '1px solid rgba(201,162,39,0.3)',
              color: '#c9a227',
              fontFamily: '"Cinzel", serif',
            }}
          >
            Level {level}: {levelNames[level - 1]}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
          {characters.map(char => {
            const isHovered = hovered === char.id;
            const isSelected = selected === char.id;
            return (
              <button
                key={char.id}
                onClick={() => handleSelect(char.id)}
                onMouseEnter={() => setHovered(char.id)}
                onMouseLeave={() => setHovered(null)}
                className="rounded-2xl p-6 text-left transition-all duration-300 relative overflow-hidden"
                style={{
                  background: isSelected
                    ? `linear-gradient(135deg, rgba(5,0,25,0.95), rgba(20,10,40,0.95))`
                    : 'rgba(5,0,20,0.85)',
                  border: `2px solid ${isHovered || isSelected ? char.color : 'rgba(80,60,120,0.4)'}`,
                  boxShadow: isHovered || isSelected ? `0 0 40px ${char.glowColor}, 0 0 80px ${char.glowColor}` : 'none',
                  transform: isHovered ? 'translateY(-4px) scale(1.01)' : 'scale(1)',
                  cursor: 'pointer',
                }}
              >
                {isSelected && (
                  <div
                    className="absolute inset-0 opacity-20"
                    style={{ background: `radial-gradient(circle at center, ${char.color}, transparent 70%)` }}
                  />
                )}

                <div className="relative z-10">
                  <div className="flex items-start gap-4 mb-4">
                    <div
                      className="text-4xl w-16 h-16 flex items-center justify-center rounded-xl flex-shrink-0"
                      style={{
                        background: `rgba(${char.id === 'harry' ? '201,162,39' : '170,102,255'},0.1)`,
                        border: `1px solid ${char.color}44`,
                      }}
                    >
                      {char.emoji}
                    </div>
                    <div>
                      <h2
                        className="text-xl font-bold"
                        style={{ color: char.color, fontFamily: '"Cinzel", serif' }}
                      >
                        {char.name}
                      </h2>
                      <p className="text-xs tracking-widest" style={{ color: '#7070a0' }}>
                        {char.title}
                      </p>
                    </div>
                  </div>

                  <p className="text-sm mb-4 leading-relaxed" style={{ color: '#b0b0d0' }}>
                    {char.description}
                  </p>

                  <div className="mb-4 space-y-2">
                    {Object.entries(char.stats).map(([stat, value]) => (
                      <div key={stat} className="flex items-center gap-2">
                        <span className="text-xs w-16 capitalize" style={{ color: '#7070a0' }}>
                          {stat}
                        </span>
                        <div className="flex-1 h-1.5 rounded-full" style={{ background: 'rgba(80,60,120,0.4)' }}>
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                              width: isHovered ? `${value}%` : '0%',
                              background: char.color,
                              boxShadow: `0 0 8px ${char.glowColor}`,
                            }}
                          />
                        </div>
                        <span className="text-xs w-8 text-right" style={{ color: char.color }}>
                          {value}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {char.traits.map(trait => (
                      <span
                        key={trait}
                        className="text-xs px-2 py-1 rounded-full"
                        style={{
                          background: `${char.color}15`,
                          border: `1px solid ${char.color}40`,
                          color: char.color,
                        }}
                      >
                        {trait}
                      </span>
                    ))}
                  </div>

                  <div
                    className="mt-4 py-2 rounded-xl text-center text-sm font-semibold tracking-wider transition-all duration-300"
                    style={{
                      background: isHovered || isSelected
                        ? `linear-gradient(135deg, ${char.color}cc, ${char.color}88)`
                        : 'rgba(80,60,120,0.2)',
                      color: isHovered || isSelected ? '#0a0a0a' : char.color,
                      fontFamily: '"Cinzel", serif',
                      border: `1px solid ${char.color}50`,
                    }}
                  >
                    {isSelected ? '✦ Chosen! ✦' : `Choose ${char.name.split(' ')[0]}`}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <p
          className="text-center mt-8 text-xs tracking-widest"
          style={{ color: '#5a5a8a', fontFamily: '"Cinzel", serif' }}
        >
          Your choice can be changed at each level
        </p>
      </div>

      <style jsx>{`
        @keyframes pulse { from { opacity: 0.2; } to { opacity: 0.8; } }
      `}</style>
    </div>
  );
}
