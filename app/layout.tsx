import type { Metadata } from 'next';
import { Cinzel } from 'next/font/google';
import './globals.css';

const cinzel = Cinzel({
  subsets: ['latin'],
  weight: ['400', '600', '700', '900'],
  display: 'swap',
  variable: '--font-cinzel',
});

export const metadata: Metadata = {
  title: 'Hogwarts: A Battle of Magic',
  description: 'A Harry Potter themed browser game — defend Hogwarts from the Dark Lord and his minions!',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={cinzel.variable}>
      <body style={{ background: '#03000f', margin: 0, padding: 0 }}>
        {children}
      </body>
    </html>
  );
}
