'use client';

import React, { useState, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowUpRight, GitBranch, Code } from '@phosphor-icons/react';
import { ProjectItem } from '@/lib/types';
import { soundEngine } from '@/lib/audio';

gsap.registerPlugin(ScrollTrigger);

interface ProjectShowcaseGridProps {
  projects: ProjectItem[];
  onInspectBlueprint: (project: ProjectItem) => void;
  onOpenInWorkbench: (projectId: string) => void;
}

const CATEGORIES = [
  'All',
  'AI Infrastructure',
  'Developer Tools',
  'Web & 3D',
] as const;

function getGridSpanClass(total: number, index: number, defaultSpan: string): string {
  if (total >= 6) return defaultSpan;
  if (total === 1) return 'lg:col-span-12';
  if (total === 2) return 'lg:col-span-6';
  if (total === 3) return 'lg:col-span-4';
  if (total === 4) return index < 2 ? 'lg:col-span-6' : 'lg:col-span-6';
  return 'lg:col-span-6';
}

export default function ProjectShowcaseGrid({
  projects,
  onInspectBlueprint,
  onOpenInWorkbench,
}: ProjectShowcaseGridProps) {
  const [selectedCategory, setSelectedCategory] =
    useState<(typeof CATEGORIES)[number]>('All');
  const gridRef = useRef<HTMLDivElement>(null);

  const visibleProjects =
    selectedCategory === 'All'
      ? projects
      : projects.filter((p) => p.category === selectedCategory);

  useGSAP(
    () => {
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced || !gridRef.current) return;

      const cards = gsap.utils.toArray<HTMLElement>('[data-bento-card]', gridRef.current);
      if (!cards.length) return;

      gsap.fromTo(
        cards,
        { y: 12 },
        {
          y: 0,
          duration: 0.4,
          stagger: 0.05,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: gridRef.current,
            start: 'top 90%',
            once: true,
          },
        }
      );
    },
    { scope: gridRef, dependencies: [selectedCategory] }
  );

  return (
    <section
      id="projects"
      className="py-20 sm:py-28 border-b border-rule-strong bg-paper-2 scroll-mt-24 sm:scroll-mt-28"
      aria-label="Selected Systems and Applications"
    >
      <div className="arch-shell">
        {/* Section Heading & Category Filters */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-rule-strong">
          <div>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-ink">
              Shipped Systems &amp; Applications
            </h2>
            <p className="text-sm sm:text-base text-ink-2 mt-3 max-w-[60ch]">
              Practical AI developer tools, full-stack apps, and interactive 3D builds framed around clear problems and verified results.
            </p>
          </div>

          <div
            className="flex flex-wrap gap-1.5"
            role="tablist"
            aria-label="Filter projects by category"
          >
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={(e) => {
                    e.currentTarget.focus({ preventScroll: true });
                    soundEngine.playMechanicalClick();
                    setSelectedCategory(category);
                  }}
                  className={`arch-btn arch-btn-compact ${
                    active ? '' : 'arch-btn-secondary'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Mathematically Dense Gapless 12-Column Bento Grid */}
        <div
          ref={gridRef}
          className="grid grid-cols-1 lg:grid-cols-12 grid-flow-dense gap-px bg-rule border-x border-b border-rule-strong"
        >
          {visibleProjects.map((project, idx) => {
            const spanClass = getGridSpanClass(
              visibleProjects.length,
              idx,
              project.bentoSpan
            );
            const isFullWidth = spanClass.includes('lg:col-span-12');

            const metaAndSummary = (
              <div className="flex flex-col gap-4 min-w-0">
                {/* Top Meta Row */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-rule font-sans text-xs text-muted">
                  <span className="text-accent font-semibold uppercase tracking-wider">
                    {project.category}
                  </span>
                  <div className="flex items-center gap-3 shrink-0">
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-sans text-xs font-semibold uppercase tracking-wider text-ink hover:text-accent underline underline-offset-4 min-h-[44px] -my-2 px-1 whitespace-nowrap"
                      >
                        <span>GitHub</span>
                        <ArrowUpRight size={13} aria-hidden="true" />
                      </a>
                    )}
                    <span className="font-mono tabular">{project.year}</span>
                  </div>
                </div>

                {/* Title & Problem -> Summary */}
                <div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-ink leading-tight">
                    {project.title}
                  </h3>
                  <p className="text-sm text-ink-2 mt-3 leading-relaxed">
                    {project.summary}
                  </p>
                </div>

                <div className="pt-2 text-xs sm:text-sm text-ink">
                  <span className="font-sans text-xs font-semibold uppercase tracking-wider text-muted mr-2">
                    Outcome:
                  </span>
                  <span>{project.outcome}</span>
                </div>
              </div>
            );

            const metricsAndActions = (
              <div
                className={
                  isFullWidth
                    ? 'flex flex-col justify-between gap-5 pt-4 lg:pt-0 lg:pl-8 border-t lg:border-t-0 lg:border-l border-rule min-w-0'
                    : 'flex flex-col gap-5 pt-4 border-t border-rule min-w-0'
                }
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-start">
                  {project.metrics.map((m) => (
                    <div key={m.label} className="min-w-0">
                      <div className="font-sans text-[11px] font-medium uppercase tracking-wider text-muted">
                        {m.label}
                      </div>
                      <div className="font-mono text-sm font-bold text-ink tabular mt-0.5 leading-snug">
                        {m.value}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-rule flex flex-wrap items-center gap-2 mt-auto">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playDockSwoosh();
                      onInspectBlueprint(project);
                    }}
                    className="arch-btn arch-btn-compact"
                  >
                    <Code size={14} aria-hidden="true" />
                    <span>Inspect Blueprint</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playMechanicalClick();
                      onOpenInWorkbench(project.id);
                      document
                        .getElementById('workbench')
                        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }}
                    className="arch-btn arch-btn-secondary arch-btn-compact"
                  >
                    <GitBranch size={14} aria-hidden="true" />
                    <span>Trace Pipe</span>
                  </button>
                </div>
              </div>
            );

            return (
              <article
                key={project.id}
                data-bento-card
                className={`${spanClass} bg-paper p-6 sm:p-8 min-w-0 hover:bg-paper-2 transition-colors duration-200 ${
                  isFullWidth
                    ? 'grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start'
                    : 'flex flex-col justify-between gap-6'
                }`}
              >
                {isFullWidth ? (
                  <>
                    <div className="lg:col-span-7 min-w-0">{metaAndSummary}</div>
                    <div className="lg:col-span-5 min-w-0 h-full">{metricsAndActions}</div>
                  </>
                ) : (
                  <>
                    {metaAndSummary}
                    {metricsAndActions}
                  </>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
