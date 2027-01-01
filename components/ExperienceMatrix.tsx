'use client';

import React, { useState } from 'react';
import { ExperienceEntry } from '@/lib/types';
import { soundEngine } from '@/lib/audio';

interface ExperienceMatrixProps {
  experience: ExperienceEntry[];
}

const FILTER_TABS = [
  { id: 'all', label: 'All' },
  { id: 'ai-systems', label: 'Engineering' },
  { id: 'education', label: 'Education' },
] as const;

type TrackFilter = (typeof FILTER_TABS)[number]['id'];

export default function ExperienceMatrix({ experience }: ExperienceMatrixProps) {
  const [filter, setFilter] = useState<TrackFilter>('all');

  const filtered = experience.filter((entry) =>
    filter === 'all' ? true : entry.track === filter
  );

  const handleKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const nextIdx =
      e.key === 'ArrowRight'
        ? (idx + 1) % FILTER_TABS.length
        : (idx - 1 + FILTER_TABS.length) % FILTER_TABS.length;
    const nextTab = FILTER_TABS[nextIdx];
    if (nextTab) {
      setFilter(nextTab.id);
      document.getElementById(`exp-tab-${nextTab.id}`)?.focus();
    }
  };

  return (
    <section
      id="experience"
      className="py-16 sm:py-24 border-b border-rule-strong bg-paper-2 scroll-mt-20"
      aria-label="Experience and Academic Track Record"
    >
      <div className="arch-shell flex flex-col gap-8">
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
            {FILTER_TABS.map((tab, idx) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`exp-tab-${tab.id}`}
                  type="button"
                  role="tab"
                  tabIndex={active ? 0 : -1}
                  aria-selected={active}
                  aria-controls="exp-tabpanel"
                  onKeyDown={(e) => handleKeyDown(e, idx)}
                  onClick={(e) => {
                    e.currentTarget.focus({ preventScroll: true });
                    soundEngine.playMechanicalClick();
                    setFilter(tab.id);
                  }}
                  className={`arch-btn arch-btn-compact ${active ? '' : 'arch-btn-secondary'}`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div
          id="exp-tabpanel"
          role="tabpanel"
          aria-labelledby={`exp-tab-${filter}`}
          className="divide-y divide-rule border-t border-b border-rule-strong"
        >
          {filtered.map((item) => (
            <article
              key={`${item.role}-${item.period}`}
              className="grid grid-cols-1 lg:grid-cols-12 py-7 sm:py-8 gap-6"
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
                <ul className="space-y-2 list-disc pl-4 marker:text-accent">
                  {item.highlights.map((hl) => (
                    <li key={hl} className="text-xs sm:text-sm text-ink leading-relaxed">
                      {hl}
                    </li>
                  ))}
                </ul>

                <div className="flex flex-wrap gap-1.5 pt-2 border-t border-rule">
                  {item.techTags.map((tag) => (
                    <span
                      key={tag}
                      className="font-sans text-xs font-medium px-2 py-0.5 bg-paper text-ink-2 whitespace-nowrap"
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
