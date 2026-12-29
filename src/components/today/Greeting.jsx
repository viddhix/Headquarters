import React from 'react';
import { fmt } from '../../utils';

export default function Greeting() {
  const now = new Date();
  const h = now.getHours();
  const part = h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening';
  return (
    <header className="hero">
      <svg
        viewBox="0 0 700 240"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2f3061" />
            <stop offset=".65" style={{ stopColor: 'var(--accent)' }} />
            <stop offset="1" stopColor="#d99a8c" />
          </linearGradient>
        </defs>
        <rect width="700" height="240" fill="url(#sky)" />
        <circle cx="335" cy="130" r="18" fill="#f4f0ff" />
        <path d="M0 140Q160 115 330 145T700 135V240H0Z" fill="#665577" />
        <path d="M0 150H700V240H0Z" fill="#8d6c86" />
        <path d="M0 172Q180 145 360 188T700 165V240H0Z" fill="#3d4c5c" />
        <path d="M0 215Q250 185 450 215T700 205V240H0Z" fill="#2a3b47" />
        <path d="M535 160v-18l14-12 14 12v18Z" fill="#272a44" />
        <rect x="545" y="145" width="8" height="8" fill="#ffd489" />
        {[30, 55, 80, 105, 490, 515, 620, 645].map((x) => (
          <path key={x} d={`M${x} 118l13 44h-26Z`} fill="#2c2f4f" />
        ))}
        {[190, 300, 410, 480, 590].map((x, i) => (
          <circle key={x} cx={x} cy={40 + (i % 3) * 30} r="5" fill="#ffc678" />
        ))}
        {[40, 100, 165, 250, 300, 345, 395, 470, 535, 610, 665].map((x, i) => (
          <g
            key={x}
            transform={`translate(${x} ${200 + (i % 3) * 8})`}
            fill="#69a48d"
          >
            <path d="M-1 0h2v18h-2Z" />
            <ellipse cx="-5" cy="6" rx="6" ry="3" />
            <ellipse cx="5" cy="3" rx="6" ry="3" />
          </g>
        ))}
      </svg>
      <div>
        <h1>Good {part}</h1>
        <p>
          {fmt(now, { weekday: 'long', day: 'numeric', month: 'long' })}. One
          small step counts.
        </p>
      </div>
    </header>
  );
}
