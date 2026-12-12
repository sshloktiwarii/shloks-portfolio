'use client';

import React from 'react';
import { TECH_STACK_MARQUEE } from '@/lib/projects-data';

export default function StackMarquee() {
  const repeated = [...TECH_STACK_MARQUEE, ...TECH_STACK_MARQUEE];

  return (
    <div
      className="marquee-wrap border-b border-rule-strong bg-paper-2 overflow-hidden py-3 select-none"
      aria-label="Core engineering stack"
    >
      <div className="marquee-track items-center">
        {repeated.map((item, index) => (
          <span
            key={`${item}-${index}`}
            className="inline-flex items-center gap-5 px-5 font-sans font-medium text-xs uppercase tracking-widest text-ink-2 whitespace-nowrap"
          >
            <span
              className="inline-block w-1.5 h-1.5 bg-accent shrink-0"
              aria-hidden="true"
            />
            <span>{item}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
