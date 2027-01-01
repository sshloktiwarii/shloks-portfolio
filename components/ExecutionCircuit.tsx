'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, SlidersHorizontal } from '@phosphor-icons/react';
import { ProjectItem } from '@/lib/types';
import {
  TRACE_ARC_RATIOS,
  TRACE_PATH_D,
  TRACE_POINTS,
  activeNodeIndexFromProgress,
} from '@/lib/validation';
import { drive } from '@/lib/scroll-engine';
import { soundEngine } from '@/lib/audio';
import ProjectVisualStage from './ProjectVisualStage';

interface ExecutionCircuitProps {
  projects: ProjectItem[];
  highlightedProjectId?: string;
  onInspectBlueprint: (project: ProjectItem) => void;
  onJumpToLab: (mode: 'ast' | 'cli', projectId?: string) => void;
}

const CATEGORIES = ['All', 'AI Infrastructure', 'Developer Tools', 'Web & 3D'] as const;
type CircuitCategory = (typeof CATEGORIES)[number];

const SVG_W = 624;
const SVG_H = 264;

export default function ExecutionCircuit({
  projects,
  highlightedProjectId,
  onInspectBlueprint,
  onJumpToLab,
}: ExecutionCircuitProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const cursorRef = useRef<SVGCircleElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const activeIdxRef = useRef<number>(0);
  const mountedRef = useRef<boolean>(false);

  const [activeIdx, setActiveIdx] = useState<number>(0);
  const [category, setCategory] = useState<CircuitCategory>('All');
  const [showLiveCheck, setShowLiveCheck] = useState<boolean>(false);
  const [scrollDriverEnabled, setScrollDriverEnabled] = useState<boolean>(false);

  const activeProject = projects[activeIdx] ?? projects[0];

  const isInCategory = (proj: ProjectItem) =>
    category === 'All' || proj.category === category;

  useEffect(() => {
    const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      setScrollDriverEnabled(!mqMotion.matches);
    };
    sync();
    mqMotion.addEventListener('change', sync);
    return () => {
      mqMotion.removeEventListener('change', sync);
    };
  }, []);

  const paintTraceGeometry = (progress: number) => {
    const p = Math.max(0, Math.min(1, progress));
    const pathEl = pathRef.current;
    const cursorEl = cursorRef.current;
    const barEl = progressBarRef.current;

    if (pathEl) {
      pathEl.style.strokeDashoffset = String(1 - p);
      if (cursorEl) {
        const total = pathEl.getTotalLength();
        if (total > 0) {
          const pt = pathEl.getPointAtLength(p * total);
          cursorEl.setAttribute('cx', String(pt.x));
          cursorEl.setAttribute('cy', String(pt.y));
        }
      }
    }
    if (barEl) {
      barEl.style.transform = `scaleX(${p})`;
    }
  };

  useEffect(() => {
    if (!scrollDriverEnabled) {
      paintTraceGeometry(TRACE_ARC_RATIOS[activeIdxRef.current] ?? 0);
      return;
    }

    const stage = stageRef.current;
    if (!stage) return;

    return drive(stage, (p) => {
      paintTraceGeometry(p);
      const nextIdx = activeNodeIndexFromProgress(p, TRACE_ARC_RATIOS);
      if (nextIdx !== activeIdxRef.current) {
        activeIdxRef.current = nextIdx;
        setActiveIdx(nextIdx);
      }
    });
  }, [scrollDriverEnabled]);

  useEffect(() => {
    if (!scrollDriverEnabled) {
      paintTraceGeometry(TRACE_ARC_RATIOS[activeIdx] ?? 0);
    }
  }, [activeIdx, scrollDriverEnabled]);

  const jumpToNode = (idx: number, smooth = false) => {
    const clampedIdx = Math.max(0, Math.min(projects.length - 1, idx));
    activeIdxRef.current = clampedIdx;
    setActiveIdx(clampedIdx);
    soundEngine.playMechanicalClick();

    const ratio = TRACE_ARC_RATIOS[clampedIdx] ?? 0;
    paintTraceGeometry(ratio);

    if (scrollDriverEnabled && stageRef.current) {
      const stage = stageRef.current;
      const top = stage.getBoundingClientRect().top + window.scrollY;
      const span = Math.max(1, stage.offsetHeight - window.innerHeight);
      window.scrollTo({
        top: top + ratio * span,
        behavior: smooth ? 'smooth' : 'instant',
      });
    } else if (smooth) {
      document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Sync Command Palette / J-K selection cleanly without synchronous setState in effect
  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }
    if (!highlightedProjectId) return;
    const idx = projects.findIndex((p) => p.id === highlightedProjectId);
    if (idx < 0) return;
    const raf = window.requestAnimationFrame(() => jumpToNode(idx, true));
    return () => window.cancelAnimationFrame(raf);
  }, [highlightedProjectId]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section
      id="projects"
      className="border-b border-rule bg-paper scroll-mt-[64px]"
      aria-label="Execution circuit across 8 shipped systems"
    >
      <div
        ref={stageRef}
        className={scrollDriverEnabled ? 'relative h-[240svh] sm:h-[260svh]' : 'relative'}
      >
        <div
          className={
            scrollDriverEnabled
              ? 'sticky top-[64px] [@media(max-height:460px)]:top-[48px] min-h-[calc(100svh-64px)] max-h-[calc(100svh-64px)] [@media(max-height:460px)]:min-h-[calc(100svh-48px)] [@media(max-height:460px)]:max-h-[calc(100svh-48px)] sm:max-h-none flex flex-col justify-between py-2 sm:py-8 [@media(max-height:460px)]:py-1 bg-paper trace-rule-bg overflow-y-auto sm:overflow-visible'
              : 'py-8 sm:py-10 bg-paper trace-rule-bg flex flex-col gap-6'
          }
        >
          <div className="arch-shell flex flex-col gap-2 sm:gap-5 [@media(max-height:460px)]:gap-1.5 flex-1 justify-center">
            <div className="flex flex-col lg:flex-row lg:items-end [@media(max-height:460px)]:flex-row [@media(max-height:460px)]:items-center justify-between gap-2 sm:gap-4">
              <div>
                <h2 className="font-display text-xl sm:text-3xl [@media(max-height:460px)]:text-base font-bold text-ink">
                  Projects ({projects.length})
                </h2>
                <p className="text-xs sm:text-sm text-ink-2 mt-0.5 sm:mt-1 [@media(max-height:700px)]:hidden">
                  {scrollDriverEnabled
                    ? 'Scroll to move the dot along the line, or click any node.'
                    : 'Select any node below to inspect metrics and source links.'}
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 sm:gap-3">
                <div className="flex flex-nowrap sm:flex-wrap gap-1" role="group" aria-label="Filter projects">
                  {CATEGORIES.map((cat) => {
                    const active = category === cat;
                    const shortLabel =
                      cat === 'AI Infrastructure' ? 'AI' : cat === 'Developer Tools' ? 'Tools' : cat === 'Web & 3D' ? 'Web' : cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        aria-pressed={active}
                        aria-label={cat}
                        onClick={() => {
                          soundEngine.playMechanicalClick();
                          setCategory(cat);
                          if (cat !== 'All') {
                            const matchIdx = projects.findIndex((p) => p.category === cat);
                            if (matchIdx >= 0) jumpToNode(matchIdx, false);
                          }
                        }}
                        className={`min-h-[44px] px-2.5 sm:px-3 font-sans text-xs font-semibold border whitespace-nowrap transition-colors ${
                          active
                            ? 'bg-accent text-accent-ink border-accent'
                            : 'bg-paper-2 text-ink border-rule-2 hover:bg-paper-3'
                        }`}
                      >
                        <span className="lg:hidden">{shortLabel}</span>
                        <span className="hidden lg:inline">{cat}</span>
                      </button>
                    );
                  })}
                </div>

                <span className="font-mono text-xs font-bold text-accent tabular whitespace-nowrap shrink-0">
                  <span className="hidden sm:inline">NODE </span>
                  {String(activeIdx + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 [@media(max-height:460px)]:grid-cols-12 gap-3 sm:gap-6 [@media(max-height:460px)]:gap-2 items-center">
              {/* Schematic SVG with Accessible 44x44px Button Overlays */}
              <div className="lg:col-span-7 [@media(max-height:460px)]:col-span-6 bg-paper-2 border border-rule p-2 sm:p-5 [@media(max-height:460px)]:p-1.5">
                <div className="relative w-full" style={{ aspectRatio: `${SVG_W} / ${SVG_H}` }}>
                  <svg
                    viewBox={`0 0 ${SVG_W} ${SVG_H}`}
                    className="block w-full h-full"
                    aria-hidden="true"
                  >
                    <path
                      d={TRACE_PATH_D}
                      fill="none"
                      stroke="var(--color-rule-2)"
                      strokeWidth="2.5"
                      strokeLinecap="square"
                      strokeLinejoin="miter"
                    />
                    <path
                      ref={pathRef}
                      d={TRACE_PATH_D}
                      pathLength={1}
                      fill="none"
                      stroke="var(--color-accent)"
                      strokeWidth="3.5"
                      strokeLinecap="square"
                      strokeLinejoin="miter"
                      strokeDasharray="1"
                      strokeDashoffset={1}
                    />
                    <circle
                      ref={cursorRef}
                      cx={TRACE_POINTS[0]?.x ?? 48}
                      cy={TRACE_POINTS[0]?.y ?? 58}
                      r={7}
                      fill="var(--color-accent)"
                      stroke="var(--color-paper-2)"
                      strokeWidth={2.5}
                    />
                    {TRACE_POINTS.map((pt, idx) => {
                      const proj = projects[idx];
                      if (!proj) return null;
                      const isTopRow = idx < 4;
                      const isActive = idx === activeIdx;
                      const matches = isInCategory(proj);
                      return (
                        <g key={proj.id} opacity={matches ? 1 : 0.35}>
                          <circle
                            cx={pt.x}
                            cy={pt.y}
                            r={isActive ? 9 : 6}
                            fill={isActive ? 'var(--color-accent)' : 'var(--color-paper-2)'}
                            stroke={isActive ? 'var(--color-ink)' : 'var(--color-rule-strong)'}
                            strokeWidth={2}
                          />
                          <text
                            x={pt.x}
                            y={isTopRow ? pt.y - 24 : pt.y + 34}
                            textAnchor={idx === 0 || idx === 7 ? 'start' : idx === 3 || idx === 4 ? 'end' : 'middle'}
                            dx={idx === 0 || idx === 7 ? -10 : idx === 3 || idx === 4 ? 10 : 0}
                            fill={isActive ? 'var(--color-accent-text)' : 'var(--color-ink)'}
                            fontSize="12"
                            fontWeight={isActive ? '700' : '600'}
                            fontFamily="var(--font-body)"
                          >
                            {String(idx + 1).padStart(2, '0')} {proj.shortName}
                          </text>
                        </g>
                      );
                    })}
                  </svg>

                  {TRACE_POINTS.map((pt, idx) => {
                    const proj = projects[idx];
                    if (!proj) return null;
                    const isActive = idx === activeIdx;
                    return (
                      <button
                        key={proj.id}
                        type="button"
                        onClick={() => jumpToNode(idx, false)}
                        aria-label={`Select node ${idx + 1}: ${proj.shortName}`}
                        aria-pressed={isActive}
                        style={{
                          left: `${(pt.x / SVG_W) * 100}%`,
                          top: `${(pt.y / SVG_H) * 100}%`,
                        }}
                        className="absolute -translate-x-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] rounded-full bg-transparent cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)]"
                      />
                    );
                  })}
                </div>
              </div>

              {/* Compact Readout Card matching the screenshot + optional Live Check drawer */}
              {activeProject && (
                <article className="lg:col-span-5 [@media(max-height:460px)]:col-span-6 bg-paper-2 border border-rule overflow-hidden">
                  <div className="p-3 sm:p-6 [@media(max-height:460px)]:p-2.5 space-y-2 sm:space-y-4 [@media(max-height:460px)]:space-y-1.5">
                    <div className="flex items-start justify-between gap-3 border-b border-rule pb-3 [@media(max-height:460px)]:pb-1.5">
                      <div className="space-y-1 min-w-0">
                        <div className="font-mono text-xs text-accent font-bold tabular flex flex-wrap gap-x-1.5 [@media(max-height:460px)]:hidden">
                          <span>{activeProject.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="whitespace-nowrap">{activeProject.year}</span>
                        </div>
                        <h3 className="font-display text-2xl [@media(max-height:460px)]:text-lg font-bold text-ink">
                          {activeProject.shortName}
                        </h3>
                      </div>
                      {activeProject.latencyLabel && (
                        <span className="font-mono text-xs font-bold px-2.5 py-1 bg-accent text-accent-ink whitespace-nowrap shrink-0 tabular">
                          {activeProject.latencyLabel}
                        </span>
                      )}
                    </div>

                    <p className="text-xs sm:text-sm font-medium text-ink [@media(max-height:460px)]:hidden [@media(min-height:461px)_and_(max-height:700px)]:line-clamp-1">{activeProject.title}</p>
                    <p className="hidden sm:block [@media(max-height:460px)]:hidden text-sm text-ink-2 leading-relaxed">{activeProject.outcome}</p>

                    <div className="grid grid-cols-3 gap-1.5 sm:gap-2 pt-2 [@media(max-height:460px)]:pt-1 border-t border-rule">
                      {activeProject.metrics.map((m) => (
                        <div key={m.label} className="bg-paper p-1.5 sm:p-2.5 [@media(max-height:460px)]:p-1 min-w-0">
                          <div className="font-sans text-[11px] sm:text-xs text-muted leading-tight [@media(max-height:460px)]:truncate">{m.label}</div>
                          <div className="font-mono text-[11px] sm:text-sm font-bold text-ink tabular mt-0.5 break-words leading-tight">
                            {m.value}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center sm:flex-wrap gap-1 xl:gap-2 pt-1 sm:pt-2 [@media(max-height:460px)]:pt-0.5">
                      <button
                        type="button"
                        aria-label={`Proof and Blueprint for ${activeProject.shortName}`}
                        onClick={() => {
                          soundEngine.playDockSwoosh();
                          onInspectBlueprint(activeProject);
                        }}
                        className="arch-btn arch-btn-compact flex-1 sm:flex-none px-1.5 sm:px-2 xl:px-3 text-[11px] sm:text-xs tracking-normal sm:tracking-[0.03em]"
                      >
                        <span>Blueprint</span>
                      </button>
                      <button
                        type="button"
                        aria-label={`Open ${activeProject.shortName} in Workbench`}
                        onClick={() => {
                          soundEngine.playMechanicalClick();
                          onJumpToLab(activeProject.id === 'proj-02' ? 'ast' : 'cli', activeProject.id);
                        }}
                        className="arch-btn arch-btn-secondary arch-btn-compact flex-auto sm:flex-none px-1.5 sm:px-2 xl:px-3 text-[11px] sm:text-xs tracking-normal sm:tracking-[0.03em]"
                      >
                        <span>Lab</span>
                      </button>
                      <button
                        type="button"
                        aria-expanded={showLiveCheck}
                        aria-label={`Toggle quick check for ${activeProject.shortName}`}
                        onClick={() => {
                          soundEngine.playMechanicalClick();
                          setShowLiveCheck((prev) => !prev);
                        }}
                        className="arch-btn arch-btn-secondary arch-btn-compact flex-1 sm:flex-none px-1.5 sm:px-2 xl:px-3 text-[11px] sm:text-xs tracking-normal sm:tracking-[0.03em]"
                      >
                        <SlidersHorizontal size={14} className="hidden xl:inline" aria-hidden="true" />
                        <span className="xl:hidden">{showLiveCheck ? 'Hide' : 'Check'}</span>
                        <span className="hidden xl:inline">{showLiveCheck ? 'Hide check' : 'Quick check'}</span>
                      </button>
                      {activeProject.githubUrl && (
                        <a
                          href={activeProject.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${activeProject.shortName} GitHub repository`}
                          className="arch-btn arch-btn-secondary arch-btn-compact flex-1 sm:flex-none px-1.5 sm:px-2 xl:px-3 text-[11px] sm:text-xs tracking-normal sm:tracking-[0.03em]"
                        >
                          <span>GitHub</span>
                          <ArrowUpRight size={14} className="hidden xl:inline" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>

                  {showLiveCheck && (
                    <div className="border-t border-rule bg-paper">
                      <ProjectVisualStage
                        project={activeProject}
                        onJumpToLab={(mode) => onJumpToLab(mode, activeProject.id)}
                      />
                    </div>
                  )}
                </article>
              )}
            </div>
          </div>

          {/* Bottom 44x44px Chapter Ticks + Exact Progress Hairline */}
          <div className="arch-shell pt-1 sm:pt-3 [@media(max-height:460px)]:pt-0.5">
            <div className="h-[2px] w-full bg-rule overflow-hidden mb-1 sm:mb-2 [@media(max-height:460px)]:mb-0.5">
              <div
                ref={progressBarRef}
                className="h-full w-full bg-accent origin-left"
                style={{ transform: `scaleX(${TRACE_ARC_RATIOS[activeIdx] ?? 0})` }}
              />
            </div>
            <div className="grid grid-cols-8 gap-0.5 sm:gap-1">
              {projects.map((proj, idx) => {
                const active = idx === activeIdx;
                const matches = isInCategory(proj);
                return (
                  <button
                    key={proj.id}
                    type="button"
                    onClick={() => jumpToNode(idx, false)}
                    aria-pressed={active}
                    aria-label={`Jump to node ${idx + 1}: ${proj.shortName}`}
                    className={`min-w-0 min-h-[44px] [@media(max-height:460px)]:min-h-[34px] px-0 sm:px-2 flex flex-col items-center justify-center gap-1 [@media(max-height:460px)]:gap-0.5 font-mono text-[11px] sm:text-xs transition-colors ${
                      active ? 'text-accent font-bold' : matches ? 'text-muted hover:text-ink' : 'text-muted opacity-40 hover:opacity-100'
                    }`}
                  >
                    <span
                      className={`block h-[3px] w-4 sm:w-6 ${active ? 'bg-accent' : 'bg-rule-2'}`}
                      aria-hidden="true"
                    />
                    <span className="tabular">{String(idx + 1).padStart(2, '0')}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
