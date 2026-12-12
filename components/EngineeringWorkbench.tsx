'use client';

import React, { useState, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import {
  GitBranch,
  BracketsCurly,
  Terminal,
  Cube,
  Sparkle,
} from '@phosphor-icons/react';
import { ProjectItem } from '@/lib/types';
import { soundEngine } from '@/lib/audio';
import SystemPipeDiagram from './SystemPipeDiagram';
import ASTCanonicalizerDemo from './ASTCanonicalizerDemo';
import CLISimulator from './CLISimulator';
import KineticCanvas from './KineticCanvas';

gsap.registerPlugin(ScrollTrigger);

export type WorkbenchMode = 'pipes' | 'ast' | 'cli' | 'webgl';

interface EngineeringWorkbenchProps {
  projects: ProjectItem[];
  selectedProjectId: string;
  onSelectProjectId: (id: string) => void;
  onInspectBlueprint: (project: ProjectItem) => void;
  isDarkTheme: boolean;
}

const MODES: { id: WorkbenchMode; label: string; icon: React.ReactNode }[] = [
  { id: 'pipes', label: 'Data Flow', icon: <GitBranch size={15} aria-hidden="true" /> },
  { id: 'ast', label: 'Cache Matcher', icon: <BracketsCurly size={15} aria-hidden="true" /> },
  { id: 'cli', label: 'CLI Sandbox', icon: <Terminal size={15} aria-hidden="true" /> },
  { id: 'webgl', label: '3D WebGL Preview', icon: <Cube size={15} aria-hidden="true" /> },
];

export default function EngineeringWorkbench({
  projects,
  selectedProjectId,
  onSelectProjectId,
  onInspectBlueprint,
  isDarkTheme,
}: EngineeringWorkbenchProps) {
  const [activeMode, setActiveMode] = useState<WorkbenchMode>('pipes');
  const [shapeType, setShapeType] = useState<'icosahedron' | 'octahedron' | 'torus' | 'tetrahedron'>('icosahedron');
  const [wireframeActive, setWireframeActive] = useState<boolean>(true);
  const [impulseNonce, setImpulseNonce] = useState<number>(0);

  const sectionRef = useRef<HTMLElement>(null);
  const gridBoxRef = useRef<HTMLDivElement>(null);
  const pinnedRailRef = useRef<HTMLDivElement>(null);
  const rightPaneRef = useRef<HTMLDivElement>(null);

  const selectedProject =
    projects.find((p) => p.id === selectedProjectId) || projects[0];

  useGSAP(
    () => {
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (
        prefersReduced ||
        !gridBoxRef.current ||
        !rightPaneRef.current
      ) {
        return;
      }

      const ro = new ResizeObserver(() => {
        ScrollTrigger.refresh();
      });
      ro.observe(rightPaneRef.current);

      const raf = requestAnimationFrame(() => ScrollTrigger.refresh());
      return () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
      };
    },
    { scope: sectionRef, dependencies: [activeMode, selectedProjectId] }
  );

  return (
    <section
      id="workbench"
      ref={sectionRef}
      className="py-20 sm:py-28 border-b border-rule-strong bg-paper scroll-mt-24 sm:scroll-mt-28"
      aria-label="Interactive Engineering Workbench"
    >
      <div className="arch-shell">
        <div ref={gridBoxRef} className="grid grid-cols-1 lg:grid-cols-12 border border-rule-strong bg-paper">
          {/* Left Sticky Workbench Navigation & Summary Rail */}
          <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-rule bg-paper-2">
            <div ref={pinnedRailRef} className="lg:sticky lg:top-[92px] p-6 sm:p-8 flex flex-col gap-6">
              <div>
                <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-ink">
                  Engineering Workbench
                </h2>
                <p className="text-sm sm:text-base text-ink-2 mt-3 leading-relaxed">
                  Switch between live tools below: follow how each project handles data, test request cache matching in your browser, try sample CLI output, or drag the 3D WebGL scene.
                </p>
              </div>

              {/* Workbench Mode Tabs */}
              <div className="flex flex-col border border-rule bg-paper divide-y divide-rule" role="tablist" aria-label="Workbench instrument modes">
                {MODES.map((m) => {
                  const isActive = activeMode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={(e) => {
                        e.currentTarget.focus({ preventScroll: true });
                        soundEngine.playMechanicalClick();
                        setActiveMode(m.id);
                      }}
                      className={`min-h-[46px] px-4 flex items-center justify-between gap-2 text-left font-sans font-semibold text-xs uppercase tracking-wider transition-colors duration-150 whitespace-nowrap ${
                        isActive
                          ? 'bg-accent text-accent-ink font-semibold'
                          : 'bg-paper text-ink hover:bg-paper-2'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2.5">
                        {m.icon}
                        <span>{m.label}</span>
                      </span>
                      <span aria-hidden="true">{isActive ? 'ACTIVE' : 'OPEN'}</span>
                    </button>
                  );
                })}
              </div>

              {/* Active Project Selector (for Data Pipes mode) */}
              <div className="flex flex-col gap-2">
                <span className="font-sans text-xs font-semibold uppercase tracking-wider text-muted">
                  Pick a Project
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {projects.map((proj) => {
                    const active = proj.id === selectedProject.id;
                    return (
                      <button
                        key={proj.id}
                        type="button"
                        onClick={(e) => {
                          e.currentTarget.focus({ preventScroll: true });
                          soundEngine.playMechanicalClick();
                          onSelectProjectId(proj.id);
                          setActiveMode('pipes');
                        }}
                        className={`min-h-[44px] px-2.5 border text-left font-sans text-xs transition-colors duration-150 ${
                          active && activeMode === 'pipes'
                            ? 'border-ink bg-ink text-paper font-semibold'
                            : 'border-rule bg-paper text-ink hover:bg-paper-2'
                        }`}
                      >
                        {proj.shortName}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Right Interactive Stage */}
          <div ref={rightPaneRef} className="lg:col-span-8 p-6 sm:p-8 lg:p-10 bg-paper min-w-0">
            {activeMode === 'pipes' && (
              <SystemPipeDiagram
                project={selectedProject}
                onInspectBlueprint={onInspectBlueprint}
              />
            )}

            {activeMode === 'ast' && <ASTCanonicalizerDemo />}

            {activeMode === 'cli' && <CLISimulator />}

            {activeMode === 'webgl' && (
              <div className="flex flex-col gap-6">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-rule">
                  <div>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-ink">
                      Interactive 3D Shader &amp; Physics Preview
                    </h3>
                    <p className="text-sm text-ink-2 mt-1">
                      Drag the shape or switch geometry to see live GPU motion and wireframe lines. Pauses off-screen to save battery.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playMechanicalClick();
                      setImpulseNonce((n) => n + 1);
                    }}
                    className="arch-btn arch-btn-compact"
                  >
                    <Sparkle size={14} weight="bold" aria-hidden="true" />
                    <span>Perturb Field</span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {(['icosahedron', 'octahedron', 'torus', 'tetrahedron'] as const).map(
                      (shape) => (
                        <button
                          key={shape}
                          type="button"
                          onClick={(e) => {
                            e.currentTarget.focus({ preventScroll: true });
                            soundEngine.playMechanicalClick();
                            setShapeType(shape);
                          }}
                          className={`arch-btn arch-btn-compact ${
                            shapeType === shape ? '' : 'arch-btn-secondary'
                          }`}
                        >
                          {shape}
                        </button>
                      )
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playMechanicalClick();
                      setWireframeActive((prev) => !prev);
                    }}
                    className="arch-btn arch-btn-secondary arch-btn-compact"
                    aria-pressed={wireframeActive}
                  >
                    Wireframe: {wireframeActive ? 'On' : 'Off'}
                  </button>
                </div>

                <div className="h-[360px] sm:h-[420px] w-full">
                  <KineticCanvas
                    shapeType={shapeType}
                    activeWireframeMode={wireframeActive}
                    isDarkTheme={isDarkTheme}
                    impulseNonce={impulseNonce}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
