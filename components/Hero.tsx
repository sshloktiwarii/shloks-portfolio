'use client';

import React from 'react';
import { ArrowDown, ArrowUpRight, FileText } from '@phosphor-icons/react';
import { ProjectItem } from '@/lib/types';
import { soundEngine } from '@/lib/audio';

interface HeroProps {
  projects: ProjectItem[];
  onJumpToProject: (idx: number) => void;
  onOpenResume: () => void;
}

const INDEX_ROWS: readonly {
  projectIdx: number;
  name: string;
  stack: string;
  figure: string;
  note: string;
}[] = [
  { projectIdx: 3, name: 'Sentinel-AI', stack: 'Python', figure: '~10 us', note: '190 pytest tests' },
  { projectIdx: 0, name: 'VouchProxy', stack: 'Go', figure: '0.039 ms', note: '500+ race-tested reqs' },
  { projectIdx: 2, name: 'AgentVault', stack: 'Rust', figure: '< 1.0 ms', note: 'CAS + Zstd snapshot' },
  { projectIdx: 1, name: 'SemCache', stack: 'Rust', figure: '< 1.5 ms', note: '39 Cargo tests' },
  { projectIdx: 4, name: 'VerciLumn', stack: 'Swift', figure: '0.95 s', note: '23 XCTests' },
  { projectIdx: 7, name: 'SIH 2026 PWA', stack: 'TypeScript', figure: 'Offline', note: 'Cathcon 1st Place' },
];

export default function Hero({
  projects,
  onJumpToProject,
  onOpenResume,
}: HeroProps) {
  return (
    <section
      id="top"
      className="border-b border-rule bg-paper pt-10 sm:pt-14 pb-12 sm:pb-16"
      aria-label="Introduction and measured project index"
    >
      <div className="arch-shell grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        <div className="lg:col-span-7 space-y-5 min-w-0">
          <p className="text-xs font-medium text-accent">
            Mumbai · B.Tech Computer Engineering, 1st year (SVKM&apos;s NMIMS)
          </p>

          <h1 className="font-display font-bold text-[clamp(2.2rem,4.3vw,3.9rem)] leading-[1.04] tracking-[-0.035em] text-ink">
            Shlok Tiwari builds local AI tools in Go, Rust, Python, and Swift.
          </h1>

          <p className="text-base text-ink-2 max-w-[50ch] leading-relaxed">
            Proxies that keep API keys out of agent logs, cache repeated prompts, undo bad edits, and pause runaway Mac processes.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.playMechanicalClick();
                document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              className="arch-btn"
            >
              <ArrowDown size={15} weight="bold" aria-hidden="true" />
              <span>See 8 projects</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playDockSwoosh();
                onOpenResume();
              }}
              className="arch-btn arch-btn-secondary"
            >
              <FileText size={15} aria-hidden="true" />
              <span>Resume</span>
            </button>
          </div>
        </div>

        <aside className="lg:col-span-5 min-w-0 bg-paper-2 border border-rule" aria-label="Verified builds quick jump">
          <div className="px-4 py-3 border-b border-rule flex items-baseline justify-between gap-2">
            <span className="text-xs font-semibold text-ink">Measured figures (resume.tex)</span>
            <span className="font-mono text-xs text-muted">6 of {projects.length}</span>
          </div>
          <ul className="divide-y divide-rule">
            {INDEX_ROWS.map((row) => (
              <li key={row.name}>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playMechanicalClick();
                    onJumpToProject(row.projectIdx);
                  }}
                  aria-label={`Jump to ${row.name}: ${row.figure}, ${row.note}`}
                  className="w-full min-h-[44px] px-4 py-2.5 text-left grid grid-cols-12 items-center gap-2 hover:bg-paper-3 transition-colors"
                >
                  <span className="col-span-5 text-sm font-medium text-ink truncate">
                    {row.name}
                    <span className="block text-xs font-normal text-muted">{row.stack}</span>
                  </span>
                  <span className="col-span-5 text-right min-w-0">
                    <span className="block font-mono text-xs font-bold text-ink tabular">{row.figure}</span>
                    <span className="block text-xs text-muted truncate">{row.note}</span>
                  </span>
                  <span className="col-span-2 flex justify-end text-muted" aria-hidden="true">
                    <ArrowUpRight size={14} />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </section>
  );
}
