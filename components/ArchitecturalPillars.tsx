'use client';

import React, { useState } from 'react';
import { CaretDown } from '@phosphor-icons/react';
import { DeveloperPillar } from '@/lib/types';
import { soundEngine } from '@/lib/audio';

interface ArchitecturalPillarsProps {
  pillars: DeveloperPillar[];
}

export default function ArchitecturalPillars({ pillars }: ArchitecturalPillarsProps) {
  const [activeId, setActiveId] = useState<string>(pillars[0]?.id || 'pillar-ai-tooling');

  return (
    <div id="disciplines" className="scroll-mt-24 sm:scroll-mt-28 flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-ink">
          Core Engineering Disciplines
        </h3>
        <span className="font-sans text-xs text-muted">
          Select or hover any column to expand
        </span>
      </div>

      {/* Desktop Horizontal Expanding Accordion */}
      <div
        className="hidden lg:flex border border-rule-strong bg-paper min-h-[300px] divide-x divide-rule"
        role="tablist"
        aria-label="Core engineering disciplines horizontal accordion"
      >
        {pillars.map((pillar) => {
          const isActive = pillar.id === activeId;
          return (
            <div
              key={pillar.id}
              onMouseEnter={() => {
                if (activeId !== pillar.id) {
                  soundEngine.playHoverBlip(580);
                  setActiveId(pillar.id);
                }
              }}
              className={`transition-[flex-grow] duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] flex flex-col justify-between overflow-hidden min-w-0 ${
                isActive ? 'flex-[2.6] bg-paper' : 'flex-1 bg-paper-2'
              }`}
            >
              <button
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={(e) => {
                  e.currentTarget.focus({ preventScroll: true });
                  soundEngine.playMechanicalClick();
                  setActiveId(pillar.id);
                }}
                className="w-full text-left p-5 border-b border-rule flex items-start justify-between gap-3 hover:bg-paper-3/60 transition-colors"
              >
                <h4 className="font-display text-lg font-bold text-ink leading-snug">
                  {pillar.title}
                </h4>
                <span
                  className={`font-sans text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 border shrink-0 ${
                    isActive
                      ? 'border-accent bg-accent text-accent-ink'
                      : 'border-rule text-muted'
                  }`}
                >
                  {isActive ? 'Open' : 'View'}
                </span>
              </button>

              {isActive ? (
                <div className="p-5 flex flex-col justify-between gap-4 flex-1">
                  <div className="space-y-3">
                    <p className="text-sm font-medium text-ink">{pillar.tagline}</p>
                    <p className="text-sm text-ink-2 leading-relaxed">{pillar.summary}</p>
                    <ul className="space-y-2 pt-2 border-t border-rule">
                      {pillar.evidence.map((ev, i) => (
                        <li key={i} className="text-xs sm:text-sm text-ink flex gap-2.5">
                          <span className="font-sans font-bold text-accent shrink-0" aria-hidden="true">
                            +
                          </span>
                          <span>{ev}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-3 border-t border-rule">
                    {pillar.techFocus.map((tech) => (
                      <span
                        key={tech}
                        className="font-sans text-[11px] font-medium px-2 py-1 border border-rule bg-paper-2 text-ink-2 whitespace-nowrap"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <p className="text-xs font-medium text-ink leading-relaxed">
                    {pillar.tagline}
                  </p>
                  <div className="pt-2 border-t border-rule font-sans text-xs font-medium text-ink-2">
                    {pillar.techFocus.slice(0, 3).join(' · ')}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Mobile & Tablet Vertical Accordion */}
      <div className="lg:hidden border border-rule-strong divide-y divide-rule bg-paper">
        {pillars.map((pillar) => {
          const isOpen = pillar.id === activeId;
          return (
            <div key={pillar.id}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => {
                  soundEngine.playMechanicalClick();
                  setActiveId(isOpen ? '' : pillar.id);
                }}
                className="w-full min-h-[56px] p-5 flex items-center justify-between gap-4 text-left bg-paper hover:bg-paper-2"
              >
                <span className="font-display text-base font-bold text-ink">
                  {pillar.title}
                </span>
                <CaretDown
                  size={16}
                  className={`shrink-0 text-ink transition-transform duration-200 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {isOpen && (
                <div className="p-5 pt-2 bg-paper-2 border-t border-rule space-y-4">
                  <p className="text-sm text-ink-2">{pillar.summary}</p>
                  <ul className="space-y-2">
                    {pillar.evidence.map((ev, idx) => (
                      <li key={idx} className="text-xs text-ink flex gap-2">
                        <span className="font-sans font-bold text-accent shrink-0">+</span>
                        <span>{ev}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {pillar.techFocus.map((tech) => (
                      <span
                        key={tech}
                        className="font-sans text-[11px] font-medium px-2 py-0.5 border border-rule bg-paper text-ink-2"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
