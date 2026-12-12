'use client';

import React, { useState } from 'react';
import { ExperienceEntry } from '@/lib/types';
import { soundEngine } from '@/lib/audio';

interface ExperienceMatrixProps {
  experience: ExperienceEntry[];
}

export default function ExperienceMatrix({ experience }: ExperienceMatrixProps) {
  const [filter, setFilter] = useState<'all' | 'ai-systems' | 'education'>('all');

  const filtered = experience.filter((entry) => {
    if (filter === 'all') return true;
    return entry.track === filter;
  });

  return (
    <section
      id="experience"
      className="py-20 sm:py-28 border-b border-rule-strong bg-paper-2 scroll-mt-24 sm:scroll-mt-28"
      aria-label="Experience and Academic Track Record"
    >
      <div className="arch-shell flex flex-col gap-8">
        {/* Section Header + Filter */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-rule-strong">
          <div>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-ink">
              Track Record &amp; Education
            </h2>
            <p className="text-sm sm:text-base text-ink-2 mt-2">
              Open-source AI engineering, hackathon placements, and formal Computer Engineering study.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter experience records">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'ai-systems', label: 'Engineering' },
                { id: 'education', label: 'Education' },
              ] as const
            ).map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={(e) => {
                    e.currentTarget.focus({ preventScroll: true });
                    soundEngine.playMechanicalClick();
                    setFilter(tab.id);
                  }}
                  className={`arch-btn arch-btn-compact ${
                    active ? '' : 'arch-btn-secondary'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Ruled Ledger Rows (Responsive across 320px to 1440px without table overflow) */}
        <div className="border border-rule-strong divide-y divide-rule bg-paper">
          {filtered.map((item, idx) => (
            <article
              key={`${item.role}-${idx}`}
              className="grid grid-cols-1 lg:grid-cols-12 p-6 sm:p-8 gap-6 hover:bg-paper-2 transition-colors duration-150"
            >
              <div className="lg:col-span-3 flex flex-col gap-1">
                <span className="font-mono text-xs font-bold text-accent tabular">
                  {item.period}
                </span>
                <span className="font-sans text-xs text-muted">{item.location}</span>
              </div>

              <div className="lg:col-span-4 flex flex-col gap-2">
                <h3 className="font-display text-xl font-bold text-ink">{item.role}</h3>
                <div className="font-sans text-xs font-medium text-ink-2">{item.organization}</div>
                <p className="text-sm text-ink-2 mt-1 leading-relaxed">{item.summary}</p>
              </div>

              <div className="lg:col-span-5 flex flex-col justify-between gap-4">
                <ul className="space-y-2">
                  {item.highlights.map((hl, i) => (
                    <li key={i} className="text-xs sm:text-sm text-ink flex gap-2.5 leading-relaxed">
                      <span className="font-sans font-bold text-accent shrink-0" aria-hidden="true">
                        +
                      </span>
                      <span>{hl}</span>
                    </li>
                  ))}
                </ul>

                <div className="flex flex-wrap gap-1.5 pt-2 border-t border-rule">
                  {item.techTags.map((tag) => (
                    <span
                      key={tag}
                      className="font-sans text-[11px] font-medium px-2 py-0.5 border border-rule bg-paper-2 text-ink-2 whitespace-nowrap"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
