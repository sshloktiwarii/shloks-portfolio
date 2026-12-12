'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Play, ArrowRight, Code, Eye, ArrowCounterClockwise } from '@phosphor-icons/react';
import { ProjectItem } from '@/lib/types';
import { soundEngine } from '@/lib/audio';

interface SystemPipeDiagramProps {
  project: ProjectItem;
  onInspectBlueprint: (project: ProjectItem) => void;
}

export default function SystemPipeDiagram({
  project,
  onInspectBlueprint,
}: SystemPipeDiagramProps) {
  const [activeStageIdx, setActiveStageIdx] = useState<number>(0);
  const [rawView, setRawView] = useState<boolean>(false);
  const [isStepping, setIsStepping] = useState<boolean>(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    setActiveStageIdx(0);
    setIsStepping(false);
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, [project.id]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const stages = project.pipeStages;
  const activeStage = stages[activeStageIdx] || stages[0];

  const handleRunTrace = () => {
    soundEngine.playDockSwoosh();
    if (timerRef.current) clearInterval(timerRef.current);

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setActiveStageIdx(stages.length - 1);
      setIsStepping(false);
      return;
    }

    setActiveStageIdx(0);
    setIsStepping(true);
    let current = 0;

    timerRef.current = setInterval(() => {
      current += 1;
      if (current >= stages.length) {
        if (timerRef.current) clearInterval(timerRef.current);
        timerRef.current = null;
        setIsStepping(false);
        return;
      }
      soundEngine.playHoverBlip(540 + current * 80);
      setActiveStageIdx(current);
    }, 650);
  };

function parsePipeValue(raw: string): unknown {
  const trimmed = raw.trim();
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    try {
      return JSON.parse(trimmed);
    } catch {
      return raw;
    }
  }
  return raw;
}

  return (
    <div className="flex flex-col gap-6">
      {/* Control Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-rule">
        <div className="min-w-0">
          <h3 className="font-display text-xl sm:text-2xl font-bold text-ink">
            {project.shortName} Request &amp; Data Flow
          </h3>
          <p className="text-sm text-ink-2 mt-1">{project.subtitle}</p>
          <p className="font-sans text-xs text-muted mt-1.5">
            Sample flow steps · static demo values
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRunTrace}
            className="arch-btn arch-btn-compact"
            data-state={isStepping ? 'loading' : undefined}
          >
            <Play size={14} weight="fill" aria-hidden="true" />
            <span>{isStepping ? 'Tracing...' : 'Trace Flow'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playMechanicalClick();
              setRawView((prev) => !prev);
            }}
            className="arch-btn arch-btn-secondary arch-btn-compact"
            aria-pressed={rawView}
          >
            <Code size={14} weight="regular" aria-hidden="true" />
            <span>{rawView ? 'Structured View' : 'Raw Pipe'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playMechanicalClick();
              onInspectBlueprint(project);
            }}
            className="arch-btn arch-btn-secondary arch-btn-compact"
          >
            <Eye size={14} weight="regular" aria-hidden="true" />
            <span>Full Blueprint</span>
          </button>
        </div>
      </div>

      {/* Interactive Stage Flow Nodes */}
      <div
        className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 border border-rule bg-paper"
        role="tablist"
        aria-label={`${project.shortName} pipeline stages`}
      >
        {stages.map((stage, idx) => {
          const isSelected = idx === activeStageIdx;
          return (
            <button
              key={stage.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={(e) => {
                e.currentTarget.focus({ preventScroll: true });
                soundEngine.playMechanicalClick();
                if (timerRef.current) {
                  clearInterval(timerRef.current);
                  timerRef.current = null;
                  setIsStepping(false);
                }
                setActiveStageIdx(idx);
              }}
              className={`text-left p-5 border-b md:border-b-0 md:border-r last:border-b-0 last:border-r-0 border-rule transition-colors duration-150 flex flex-col justify-between gap-4 min-h-[124px] ${
                isSelected
                  ? 'bg-accent text-accent-ink'
                  : 'bg-paper hover:bg-paper-2 text-ink'
              }`}
            >
              <div className="flex items-center justify-between gap-3 w-full">
                <span
                  className={`font-sans text-[11px] font-semibold uppercase tracking-wider ${
                    isSelected ? 'text-accent-ink/85' : 'text-muted'
                  }`}
                >
                  Step {idx + 1}
                </span>
                <span
                  className={`font-mono text-xs tabular font-semibold whitespace-nowrap ${
                    isSelected ? 'text-accent-ink' : 'text-accent'
                  }`}
                >
                  {stage.timing}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 w-full">
                <span className="font-display text-base font-bold leading-snug">
                  {stage.label}
                </span>
                {idx < stages.length - 1 && (
                  <ArrowRight
                    size={15}
                    className={`shrink-0 ${
                      isSelected ? 'text-accent-ink' : 'text-muted'
                    }`}
                    aria-hidden="true"
                  />
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Stage Inspector */}
      {activeStage && (
        <div
          className="border border-rule bg-paper-2 p-5 sm:p-6 flex flex-col gap-5"
          role="tabpanel"
          aria-label={activeStage.label}
        >
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-rule pb-4">
            <div>
              <div className="font-sans text-xs font-semibold uppercase tracking-wider text-accent">
                Active Node · {activeStage.label}
              </div>
              <p className="text-sm sm:text-base text-ink mt-1.5">{activeStage.role}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                soundEngine.playMechanicalClick();
                setActiveStageIdx(0);
              }}
              className="inline-flex items-center gap-1.5 font-sans text-xs font-medium text-muted hover:text-ink min-h-[44px] px-2 whitespace-nowrap"
            >
              <ArrowCounterClockwise size={14} aria-hidden="true" />
              <span>Reset Stage</span>
            </button>
          </div>

          {rawView ? (
            <pre className="bg-paper-3 border border-rule p-4 font-mono text-xs leading-relaxed text-ink whitespace-pre-wrap break-words">
              <code className="whitespace-pre-wrap break-words">
                {JSON.stringify(
                  {
                    notice: 'illustrative_static_trace_sample',
                    system: project.shortName,
                    stage: activeStage.id,
                    label: activeStage.label,
                    timing_bound: activeStage.timing,
                    pipe_in: parsePipeValue(activeStage.sampleInput),
                    pipe_out: parsePipeValue(activeStage.sampleOutput),
                  },
                  null,
                  2
                )}
              </code>
            </pre>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 border border-rule bg-paper">
              <div className="p-4 border-b md:border-b-0 md:border-r border-rule">
                <div className="font-sans text-xs font-semibold uppercase tracking-wider text-muted mb-2">
                  Pipe Input
                </div>
                <pre className="font-mono text-xs text-ink whitespace-pre-wrap break-words leading-relaxed">
                  {activeStage.sampleInput}
                </pre>
              </div>
              <div className="p-4">
                <div className="font-sans text-xs font-semibold uppercase tracking-wider text-accent mb-2">
                  Pipe Output
                </div>
                <pre className="font-mono text-xs text-ink whitespace-pre-wrap break-words leading-relaxed">
                  {activeStage.sampleOutput}
                </pre>
              </div>
            </div>
          )}

          {/* Problem -> Outcome Grounding */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1 text-sm">
            <div>
              <span className="font-sans text-xs font-semibold uppercase tracking-wider text-muted block mb-1">
                Problem Solved
              </span>
              <p className="text-ink-2">{project.problem}</p>
            </div>
            <div>
              <span className="font-sans text-xs font-semibold uppercase tracking-wider text-muted block mb-1">
                Result
              </span>
              <p className="text-ink font-medium">{project.outcome}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
