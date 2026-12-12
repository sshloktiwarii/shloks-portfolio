'use client';

import React from 'react';

export default function FallbackCanvas() {
  return (
    <div
      className="w-full h-full min-h-[340px] flex items-center justify-center bg-paper-2 border border-rule overflow-hidden"
      aria-label="Vector Geometric Lattice Fallback"
    >
      <svg
        width="320"
        height="320"
        viewBox="-160 -160 320 320"
        className="max-w-[85%] max-h-[85%] text-accent"
        aria-hidden="true"
      >
        <circle
          cx="0"
          cy="0"
          r="130"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.28"
          strokeWidth="1"
          strokeDasharray="4 6"
        />
        <circle
          cx="0"
          cy="0"
          r="84"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.4"
          strokeWidth="1"
        />
        <line x1="-145" y1="0" x2="145" y2="0" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1" />
        <line x1="0" y1="-145" x2="0" y2="145" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1" />
        <polygon
          points="0,-110 95,-55 95,55 0,110 -95,55 -95,-55"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <polygon
          points="0,-70 60,-35 60,35 0,70 -60,35 -60,-35"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.6"
          strokeWidth="1"
        />
      </svg>
    </div>
  );
}
