'use client';

import React from 'react';
import { BracketsCurly, Terminal } from '@phosphor-icons/react';
import { soundEngine } from '@/lib/audio';
import ASTCanonicalizerDemo from './ASTCanonicalizerDemo';
import CLISimulator from './CLISimulator';

export type WorkbenchMode = 'ast' | 'cli';

interface EngineeringWorkbenchProps {
  activeMode: WorkbenchMode;
  onModeChange: (mode: WorkbenchMode) => void;
}

const MODES: { id: WorkbenchMode; label: string; icon: React.ReactNode }[] = [
  { id: 'ast', label: 'Cache matcher', icon: <BracketsCurly size={15} aria-hidden="true" /> },
  { id: 'cli', label: 'CLI samples', icon: <Terminal size={15} aria-hidden="true" /> },
];

export default function EngineeringWorkbench({
  activeMode,
  onModeChange,
}: EngineeringWorkbenchProps) {
  const handleKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const nextIdx = e.key === 'ArrowRight' ? (idx + 1) % MODES.length : (idx - 1 + MODES.length) % MODES.length;
    const next = MODES[nextIdx];
    if (next) {
      onModeChange(next.id);
      document.getElementById(`lab-tab-${next.id}`)?.focus();
    }
  };

  return (
    <section
      id="workbench"
      className="py-16 sm:py-24 border-b border-rule bg-paper scroll-mt-16"
      aria-label="Workbench"
    >
      <div className="arch-shell space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-rule-strong pb-5">
          <div>
            <h2 className="font-display text-3xl sm:text-5xl font-bold text-ink">
              Workbench
            </h2>
            <p className="text-sm sm:text-base text-ink-2 mt-2">
              Test JSON key sorting for prompt caching, or view sample CLI outputs.
            </p>
          </div>

          <div className="flex flex-wrap lg:flex-nowrap shrink-0 gap-1.5" role="tablist" aria-label="Workbench tools">
            {MODES.map((m, idx) => {
              const active = activeMode === m.id;
              return (
                <button
                  key={m.id}
                  id={`lab-tab-${m.id}`}
                  type="button"
                  role="tab"
                  tabIndex={active ? 0 : -1}
                  aria-selected={active}
                  aria-controls={`lab-panel-${m.id}`}
                  onKeyDown={(e) => handleKeyDown(e, idx)}
                  onClick={() => {
                    soundEngine.playMechanicalClick();
                    onModeChange(m.id);
                  }}
                  className={`arch-btn arch-btn-compact ${active ? '' : 'arch-btn-secondary'}`}
                >
                  {m.icon}
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div id={`lab-panel-${activeMode}`} role="tabpanel" aria-labelledby={`lab-tab-${activeMode}`} className="bg-paper-2 p-5 sm:p-8 border-t-2 border-rule-strong">
          {activeMode === 'ast' && <ASTCanonicalizerDemo />}
          {activeMode === 'cli' && <CLISimulator />}
        </div>
      </div>
    </section>
  );
}
