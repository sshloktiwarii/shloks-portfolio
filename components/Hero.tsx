'use client';

import React, { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowRight, FileText, TerminalWindow } from '@phosphor-icons/react';
import { ProjectItem } from '@/lib/types';
import { soundEngine } from '@/lib/audio';

interface HeroProps {
  projects: ProjectItem[];
  onSelectWorkbenchProject: (projectId: string) => void;
  onOpenResume: () => void;
  onOpenContact: () => void;
}

export default function Hero({
  projects,
  onSelectWorkbenchProject,
  onOpenResume,
  onOpenContact,
}: HeroProps) {
  const rootRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) return;

      gsap.from('[data-hero-enter]', {
        y: 18,
        opacity: 0,
        duration: 0.55,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    },
    { scope: rootRef }
  );

  const handleScrollToWorkbench = (projectId?: string) => {
    soundEngine.playDockSwoosh();
    if (projectId) {
      onSelectWorkbenchProject(projectId);
    }
    const target = document.getElementById('workbench');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="top"
      ref={rootRef}
      className="border-b border-rule-strong bg-paper"
      aria-label="Introduction and system index"
    >
      <div className="arch-shell">
        <div className="grid grid-cols-1 lg:grid-cols-12 border-x border-rule">
          {/* Left Editorial Split Pane: 2-Line Iron Rule H1 + Actions */}
          <div className="lg:col-span-8 p-5 sm:p-10 lg:p-14 flex flex-col justify-between gap-6 sm:gap-10">
            <div className="max-w-4xl">
              <h1
                data-hero-enter
                className="font-display font-extrabold text-[clamp(2.1rem,4.9vw,5rem)] leading-[1.03] tracking-[-0.035em] text-ink"
              >
                Practical AI tools,{' '}
                <br className="hidden sm:inline" />
                built to inspect and ship.
              </h1>

              <p
                data-hero-enter
                className="mt-4 sm:mt-6 text-sm sm:text-lg text-ink-2 max-w-[60ch] leading-relaxed"
              >
                I build software that cuts duplicate AI API calls, backs up coding-agent edits, monitors local model memory, and runs fast web interfaces in TypeScript, Python, Rust, and Go.
              </p>
            </div>

            <div
              data-hero-enter
              className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-4 border-t border-rule"
            >
              <button
                type="button"
                onClick={() => handleScrollToWorkbench(projects[0]?.id)}
                className="arch-btn"
              >
                <TerminalWindow size={16} weight="bold" aria-hidden="true" />
                <span>Inspect Workbench</span>
                <ArrowRight size={15} weight="bold" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playDockSwoosh();
                  onOpenResume();
                }}
                className="arch-btn arch-btn-secondary"
              >
                <FileText size={16} weight="regular" aria-hidden="true" />
                <span>View Resume</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playModalChord();
                  onOpenContact();
                }}
                className="inline-flex items-center gap-1.5 font-sans text-sm font-medium text-ink hover:text-accent underline underline-offset-4 min-h-[44px] px-2 transition-colors"
              >
                <span>Start a Conversation</span>
                <ArrowRight size={14} weight="bold" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Right Pane: Interactive System Directory */}
          <aside
            data-hero-enter
            className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-rule bg-paper-2 flex flex-col justify-between"
            aria-label="Interactive system jump index"
          >
            <div className="px-6 py-4 border-b border-rule flex items-center justify-between gap-2">
              <span className="font-sans text-xs font-semibold uppercase tracking-wider text-ink">
                Selected Projects
              </span>
              <span className="font-mono text-xs text-muted tabular">
                {projects.length} Modules
              </span>
            </div>

            <div className="divide-y divide-rule flex-1">
              {projects.map((proj) => (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => handleScrollToWorkbench(proj.id)}
                  className="w-full text-left px-6 py-4 flex items-center justify-between gap-3 hover:bg-paper transition-colors duration-150 group min-h-[54px]"
                >
                  <div className="min-w-0">
                    <div className="font-display font-bold text-sm text-ink group-hover:text-accent transition-colors">
                      {proj.shortName}
                    </div>
                    <div className="font-sans text-xs text-muted">
                      {proj.techStack.slice(0, 2).join(' · ')}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono text-xs text-accent font-semibold tabular whitespace-nowrap">
                      {proj.metrics[0]?.value}
                    </span>
                    <ArrowRight
                      size={14}
                      className="text-muted group-hover:text-accent group-hover:translate-x-0.5 transition-transform"
                      aria-hidden="true"
                    />
                  </div>
                </button>
              ))}
            </div>

            <div className="px-6 py-4 border-t border-rule bg-paper flex flex-wrap items-center justify-between gap-x-4 gap-y-1 font-sans text-xs text-muted">
              <span>SVKM NMIMS · B.Tech CS</span>
              <span className="text-ink font-semibold">Open for AI &amp; Full-Stack roles</span>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
