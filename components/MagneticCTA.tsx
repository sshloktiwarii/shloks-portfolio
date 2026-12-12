'use client';

import React from 'react';
import { ArrowUpRight, FileText, EnvelopeSimple } from '@phosphor-icons/react';
import { soundEngine } from '@/lib/audio';

interface MagneticCTAProps {
  onOpenContact: () => void;
  onOpenResume: () => void;
}

export default function MagneticCTA({
  onOpenContact,
  onOpenResume,
}: MagneticCTAProps) {
  return (
    <section
      id="contact"
      className="py-20 sm:py-28 border-b border-rule-strong bg-paper scroll-mt-24 sm:scroll-mt-28"
      aria-label="Contact and Availability"
    >
      <div className="arch-shell">
        <div className="border border-rule-strong bg-paper-2 p-8 sm:p-12 lg:p-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-ink leading-tight">
              Open for Applied AI &amp; Full-Stack roles.
            </h2>
            <p className="text-base text-ink-2 max-w-[58ch]">
              Available for AI product internships, workflow automation builds, and full-stack software roles in Mumbai or remote.
            </p>
          </div>

          <div className="lg:col-span-4 flex flex-col gap-3">
            <button
              type="button"
              onClick={() => {
                soundEngine.playModalChord();
                onOpenContact();
              }}
              className="arch-btn w-full justify-between"
            >
              <span className="inline-flex items-center gap-2">
                <EnvelopeSimple size={16} weight="bold" aria-hidden="true" />
                <span>Start a Conversation</span>
              </span>
              <ArrowUpRight size={16} weight="bold" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playDockSwoosh();
                onOpenResume();
              }}
              className="arch-btn arch-btn-secondary w-full justify-between"
            >
              <span className="inline-flex items-center gap-2">
                <FileText size={16} aria-hidden="true" />
                <span>Open Resume PDF</span>
              </span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </button>

            <div className="flex flex-wrap gap-4 pt-2 font-sans text-xs text-ink">
              <a
                href="mailto:shlok.tiwari.dev@gmail.com"
                className="hover:text-accent underline underline-offset-4 min-h-[44px] inline-flex items-center"
              >
                shlok.tiwari.dev@gmail.com
              </a>
              <a
                href="https://github.com/sshloktiwarii"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-accent underline underline-offset-4 min-h-[44px] inline-flex items-center"
              >
                GitHub
              </a>
              <a
                href="https://www.linkedin.com/in/shlok-tiwari-36368a3a1/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-accent underline underline-offset-4 min-h-[44px] inline-flex items-center"
              >
                LinkedIn
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
