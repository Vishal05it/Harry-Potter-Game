'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import LoginForm from '@/components/LoginForm';

interface User {
  _id: string;
  email: string;
  name: string;
}

export default function HomePage() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const stored = sessionStorage.getItem('hp_user');
    if (stored) {
      try {
        const user: User = JSON.parse(stored);
        if (user?._id && user?.email) {
          router.push('/game');
          return;
        }
      } catch {
        sessionStorage.removeItem('hp_user');
      }
    }
    setChecking(false);
  }, [router]);

  const handleLogin = (user: User, progress: unknown) => {
    sessionStorage.setItem('hp_user', JSON.stringify(user));
    if (progress) {
      sessionStorage.setItem('hp_progress', JSON.stringify(progress));
    }
    router.push('/game');
  };

  if (checking) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ background: '#03000f' }}
      >
        <div className="text-center">
          <div
            className="text-4xl mb-4"
            style={{ animation: 'pulse 1.5s infinite alternate' }}
          >
            ✦
          </div>
          <p
            style={{
              color: '#c9a227',
              fontFamily: '"Cinzel", serif',
              fontSize: '14px',
              letterSpacing: '0.2em',
            }}
          >
            Entering Hogwarts...
          </p>
        </div>
      </div>
    );
  }

  return <LoginForm onLogin={handleLogin} />;
}
