import './globals.css';
import Link from 'next/link';
import { ReactNode } from 'react';

export const metadata = { title: 'Time-Capsule', description: 'Yearly photo folders & public albums' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="container">
          <div className="header">
            <div className="flex">
              <Link href="/"><strong>Time‑Capsule</strong></Link>
              <span className="badge">MVP</span>
            </div>
            <nav className="flex">
              <Link href="/albums">Albums</Link>
              <Link href="/auth">Sign In</Link>
            </nav>
          </div>
          {children}
        </div>
      </body>
    </html>
  );
}
