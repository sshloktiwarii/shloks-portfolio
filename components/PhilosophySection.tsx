import React from 'react';
import { TECH_STACK_LIST, TRAJECTORY_BEATS } from '@/lib/projects-data';

export default function PhilosophySection() {
  return (
    <section
      id="philosophy"
      className="py-16 sm:py-24 border-b border-rule bg-paper scroll-mt-16"
      aria-label="Notes and tools"
    >
      <div className="arch-shell space-y-10">
        <div className="divide-y divide-rule border-t border-b border-rule-strong">
          {TRAJECTORY_BEATS.map((beat) => (
            <div key={beat.id} className="py-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-baseline">
              <div className="md:col-span-3 text-xs font-medium text-accent">
                {beat.label}
              </div>
              <h3 className="md:col-span-3 font-display text-xl font-bold text-ink">
                {beat.title}
              </h3>
              <p className="md:col-span-6 text-sm text-ink-2 leading-relaxed">
                {beat.body}
              </p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-ink-2">
          <span className="font-semibold text-ink">Tools:</span>
          {TECH_STACK_LIST.map((item) => (
            <span key={item} className="whitespace-nowrap">{item}</span>
          ))}
        </div>
      </div>
    </section>
  );
}
