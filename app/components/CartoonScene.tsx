"use client";
import React, { useMemo } from "react";

export default function CartoonScene({
  playing,
  progress,
  activeLine
}: { playing: boolean; progress: number; activeLine: number }){
  // derive some playful positions from progress
  const bubbles = useMemo(() => {
    const arr = Array.from({length: 8}, (_, i) => ({
      x: 50 + Math.sin((progress*6 + i) * 1.2) * 40,
      y: 70 - (progress * 60) - i*2,
      r: 6 + (i % 3) * 3
    }));
    return arr;
  }, [progress]);

  const germSpin = 20 + progress * 220;
  const handsY = 55 + Math.sin(progress * Math.PI * 4) * 2;

  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" width="100%" height="100%">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c7f1ff" />
          <stop offset="100%" stopColor="#ffffff" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="100" height="100" fill="url(#sky)" />

      {/* Sink */}
      <rect x="20" y="70" width="60" height="8" rx="2" fill="#e7eef5" stroke="#c5d3e3" />
      <rect x="25" y="55" width="50" height="16" rx="4" fill="#f6fbff" stroke="#c5d3e3" />
      <circle cx="50" cy="62" r="3" fill="#bde7ff" stroke="#8cc8e6" />

      {/* Faucet */}
      <rect x="47" y="46" width="6" height="10" rx="2" fill="#d3e1ef" stroke="#a5b7ce" />
      <rect x="45" y="43" width="10" height="4" rx="2" fill="#d3e1ef" stroke="#a5b7ce" />

      {/* Water stream when playing */}
      {playing && (
        <path d="M50 50 C 49 54, 51 58, 49 62" stroke="#7fd6ff" strokeWidth="2" fill="none" opacity="0.9" />
      )}

      {/* Hands */}
      <g transform={`translate(0, ${handsY})`}>
        <path d="M35 58 C 30 54, 30 48, 36 48 C 41 48, 44 50, 45 53 C 46 56, 42 60, 38 60 Z" fill="#ffe1c6" stroke="#e3bfa4" />
        <path d="M65 58 C 70 54, 70 48, 64 48 C 59 48, 56 50, 55 53 C 54 56, 58 60, 62 60 Z" fill="#ffe1c6" stroke="#e3bfa4" />
        {/* Soap bar */}
        <rect x="47" y="54" width="10" height="6" rx="3" className="soap" />
      </g>

      {/* Bubbles */}
      {bubbles.map((b, i) => (
        <circle key={i} cx={b.x} cy={b.y} r={b.r} className="bubble float" style={{animationDelay: `${i*0.2}s`}} />
      ))}

      {/* Germ character */}
      <g transform={`translate(${25 + (activeLine%5)*10}, ${30 + (activeLine%3)*5})`} className="spin" style={{animationDuration: `${8 - (activeLine%5)}s`}}>
        <circle cx="0" cy="0" r="6" className="germ" opacity="0.9" />
        <circle cx="-2" cy="-1" r="1" fill="#fff" />
        <circle cx="2" cy="-1" r="1" fill="#fff" />
        <circle cx="-2" cy="-1" r="0.5" fill="#423a8a" />
        <circle cx="2" cy="-1" r="0.5" fill="#423a8a" />
        <path d="M-3 2 C -1 4, 1 4, 3 2" stroke="#423a8a" fill="none" strokeWidth="0.6" />
        {Array.from({length:8}).map((_, i) => (
          <line key={i} x1="0" y1="0" x2={Math.cos((i/8)*Math.PI*2)*9} y2={Math.sin((i/8)*Math.PI*2)*9} stroke="#6c63ff" strokeWidth="0.8" />
        ))}
      </g>

      {/* Ground */}
      <rect x="0" y="90" width="100" height="10" fill="#f4f8fb" />
    </svg>
  );
}
