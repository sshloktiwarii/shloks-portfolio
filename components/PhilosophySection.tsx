'use client';

import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import {
  PHILOSOPHY_STATEMENT,
  TRAJECTORY_BEATS,
  DEVELOPER_PILLARS,
} from '@/lib/projects-data';
import ArchitecturalPillars from './ArchitecturalPillars';

gsap.registerPlugin(ScrollTrigger);

export default function PhilosophySection() {
  const containerRef = useRef<HTMLElement>(null);
  const words = PHILOSOPHY_STATEMENT.split(' ');

  useGSAP(
    () => {
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced || !containerRef.current) return;

      const wordSpans = gsap.utils.toArray<HTMLElement>(
        '[data-scrub-word]',
        containerRef.current
      );
      if (!wordSpans.length) return;

      gsap.fromTo(
        wordSpans,
        { y: 8 },
        {
          y: 0,
          stagger: 0.015,
          duration: 0.35,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: '[data-philosophy-quote]',
            start: 'top 90%',
            once: true,
          },
        }
      );
    },
    { scope: containerRef }
  );

  return (
    <section
      id="philosophy"
      ref={containerRef}
      className="py-20 sm:py-28 border-b border-rule-strong bg-paper scroll-mt-24 sm:scroll-mt-28"
      aria-label="Engineering Philosophy, Inspiration and Principles"
    >
      <div className="arch-shell flex flex-col gap-12 sm:gap-16">
        {/* Scrubbing Statement */}
        <div
          data-philosophy-quote
          className="border border-rule-strong p-6 sm:p-10 lg:p-14 bg-paper-2"
        >
          <h2 className="sr-only">Engineering Philosophy</h2>
          <p className="font-display font-bold text-2xl sm:text-4xl lg:text-[2.75rem] leading-[1.14] tracking-[-0.03em] text-ink max-w-5xl">
            {words.map((word, idx) => (
              <span key={`${word}-${idx}`} data-scrub-word className="inline-block mr-[0.26em]">
                {word}
              </span>
            ))}
          </p>
          <div className="mt-8 pt-4 border-t border-rule flex flex-wrap items-center justify-between gap-4 font-sans text-xs text-muted">
            <span>How I build software · Design notes before code</span>
            <span className="text-ink font-semibold">Shlok Sachindra Tiwari</span>
          </div>
        </div>

        {/* Grounded Inspiration & Trajectory Compartment */}
        <div
          id="trajectory"
          className="scroll-mt-24 sm:scroll-mt-28 border border-rule-strong bg-paper grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-rule"
        >
          <div className="lg:col-span-4 p-6 sm:p-8 bg-paper-2 flex flex-col justify-between gap-4">
            <div>
              <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-ink leading-tight">
                Inspiration &amp; Trajectory
              </h3>
              <p className="text-sm text-ink-2 mt-3 leading-relaxed">
                What pulled me into systems work, how I go from a problem to a shipped tool, and where I am heading next.
              </p>
            </div>
            <div className="pt-3 border-t border-rule font-sans text-xs font-medium text-muted">
              Mumbai · B.Tech CS (2026–2030 Expected)
            </div>
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-rule">
            {TRAJECTORY_BEATS.map((beat) => (
              <article key={beat.id} className="p-6 sm:p-7 flex flex-col gap-3 bg-paper">
                <span className="font-sans text-xs font-semibold uppercase tracking-wider text-accent">
                  {beat.label}
                </span>
                <h4 className="font-display text-lg font-bold text-ink leading-snug">
                  {beat.title}
                </h4>
                <p className="text-sm text-ink-2 leading-relaxed">{beat.body}</p>
              </article>
            ))}
          </div>
        </div>

        {/* Horizontal Expanding Accordion for Engineering Pillars */}
        <ArchitecturalPillars pillars={DEVELOPER_PILLARS} />
      </div>
    </section>
  );
}
