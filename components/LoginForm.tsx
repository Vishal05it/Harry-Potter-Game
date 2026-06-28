'use client';

import { useState } from 'react';

interface LoginFormProps {
  onLogin: (user: { email: string; name: string; _id: string }, progress: unknown) => void;
}

export default function LoginForm({ onLogin }: LoginFormProps) {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, name }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Login failed');
      } else {
        onLogin(data.user, data.progress);
      }
    } catch {
      setError('Connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-[#03000f]">
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(60)].map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full bg-white"
            style={{
              width: `${Math.random() * 3 + 1}px`,
              height: `${Math.random() * 3 + 1}px`,
              top: `${Math.random() * 80}%`,
              left: `${Math.random() * 100}%`,
              opacity: Math.random() * 0.8 + 0.2,
              animation: `twinkle ${2 + Math.random() * 3}s infinite ${Math.random() * 3}s`,
            }}
          />
        ))}
      </div>

      <div
        className="absolute bottom-0 w-full h-40 opacity-50"
        style={{
          background: 'linear-gradient(to top, #080808, transparent)',
        }}
      />

      <div className="relative z-10 w-full max-w-md px-4">
        <div className="text-center mb-10">
          <h1
            className="text-5xl md:text-6xl font-bold mb-3 tracking-widest"
            style={{
              fontFamily: '"Cinzel", serif',
              color: '#c9a227',
              textShadow: '0 0 30px rgba(201,162,39,0.6), 0 0 60px rgba(201,162,39,0.3)',
            }}
          >
            ⚡ HOGWARTS ⚡
          </h1>
          <p
            className="text-lg tracking-wide"
            style={{
              fontFamily: '"Cinzel", serif',
              color: '#9090c0',
            }}
          >
            A Battle of Magic
          </p>
          <div className="flex justify-center mt-2 gap-2">
            {['✦', '✧', '✦'].map((s, i) => (
              <span key={i} className="text-yellow-600/60 text-sm">
                {s}
              </span>
            ))}
          </div>
        </div>

        <div
          className="rounded-2xl p-8 border"
          style={{
            background: 'rgba(5,0,20,0.85)',
            backdropFilter: 'blur(10px)',
            borderColor: 'rgba(201,162,39,0.3)',
            boxShadow: '0 0 40px rgba(100,0,200,0.2), inset 0 1px 0 rgba(201,162,39,0.1)',
          }}
        >
          <h2
            className="text-center text-xl mb-6"
            style={{
              fontFamily: '"Cinzel", serif',
              color: '#c9a227',
            }}
          >
            Enter the Wizarding World
          </h2>

          {error && (
            <div
              className="mb-4 p-3 rounded-lg text-sm text-center"
              style={{
                background: 'rgba(180,0,0,0.3)',
                border: '1px solid rgba(255,50,50,0.4)',
                color: '#ff8888',
              }}
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                className="block text-sm mb-2 tracking-wider"
                style={{ color: '#9090c0', fontFamily: '"Cinzel", serif' }}
              >
                Wizard Name
              </label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                required
                placeholder="Enter your wizard name"
                className="w-full px-4 py-3 rounded-xl outline-none transition-all duration-200"
                style={{
                  background: 'rgba(20,10,40,0.8)',
                  border: '1px solid rgba(100,60,200,0.4)',
                  color: '#e0d0ff',
                  fontFamily: '"Cinzel", serif',
                }}
                onFocus={e => {
                  e.currentTarget.style.borderColor = 'rgba(201,162,39,0.7)';
                  e.currentTarget.style.boxShadow = '0 0 15px rgba(201,162,39,0.2)';
                }}
                onBlur={e => {
                  e.currentTarget.style.borderColor = 'rgba(100,60,200,0.4)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              />
            </div>

            <div>
              <label
                className="block text-sm mb-2 tracking-wider"
                style={{ color: '#9090c0', fontFamily: '"Cinzel", serif' }}
              >
                Owl Post Address (Email)
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                placeholder="your@email.com"
                className="w-full px-4 py-3 rounded-xl outline-none transition-all duration-200"
                style={{
                  background: 'rgba(20,10,40,0.8)',
                  border: '1px solid rgba(100,60,200,0.4)',
                  color: '#e0d0ff',
                  fontFamily: '"Cinzel", serif',
                }}
                onFocus={e => {
                  e.currentTarget.style.borderColor = 'rgba(201,162,39,0.7)';
                  e.currentTarget.style.boxShadow = '0 0 15px rgba(201,162,39,0.2)';
                }}
                onBlur={e => {
                  e.currentTarget.style.borderColor = 'rgba(100,60,200,0.4)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-6 rounded-xl font-semibold tracking-widest transition-all duration-300 mt-2"
              style={{
                background: loading
                  ? 'rgba(80,50,10,0.6)'
                  : 'linear-gradient(135deg, rgba(201,162,39,0.9), rgba(150,100,20,0.9))',
                color: loading ? '#887733' : '#1a0f00',
                fontFamily: '"Cinzel", serif',
                border: '1px solid rgba(201,162,39,0.5)',
                boxShadow: loading ? 'none' : '0 0 20px rgba(201,162,39,0.3)',
                cursor: loading ? 'not-allowed' : 'pointer',
              }}
            >
              {loading ? '✦ Casting Spell... ✦' : '✦ Enter Hogwarts ✦'}
            </button>
          </form>

          <p
            className="text-center text-xs mt-5"
            style={{ color: '#5a5a8a' }}
          >
            New wizards are automatically registered.
            <br />
            Returning wizards continue their quest.
          </p>
        </div>
      </div>

      <style jsx>{`
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700;900&display=swap');
        @keyframes twinkle {
          0%, 100% { opacity: 0.2; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.3); }
        }
      `}</style>
    </div>
  );
}
