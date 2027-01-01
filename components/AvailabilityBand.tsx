'use client';

import React, { useState } from 'react';
import { ArrowUpRight, Check, Copy, EnvelopeSimple, FileText } from '@phosphor-icons/react';
import { soundEngine } from '@/lib/audio';

interface AvailabilityBandProps {
  onOpenContact: () => void;
  onOpenResume: () => void;
}

const CURL_CMD = 'curl -sL https://shloktiwari.dev/resume.txt';

export default function AvailabilityBand({
  onOpenContact,
  onOpenResume,
}: AvailabilityBandProps) {
  const [curlState, setCurlState] = useState<'idle' | 'copied' | 'error'>('idle');

  const copyCurl = async () => {
    try {
      await navigator.clipboard.writeText(CURL_CMD);
      soundEngine.playMechanicalClick();
      setCurlState('copied');
    } catch {
      setCurlState('error');
    }
    window.setTimeout(() => setCurlState('idle'), 2400);
  };

  return (
    <section
      id="contact"
      className="py-16 sm:py-20 border-b border-rule bg-paper scroll-mt-16"
      aria-label="Contact and plain-text resume"
    >
      <div className="arch-shell flex flex-col lg:flex-row lg:items-end justify-between gap-8">
        <div className="space-y-4">
          <h2 className="font-display text-3xl sm:text-5xl font-bold text-ink">
            Looking for internships
          </h2>
          <p className="text-sm sm:text-base text-ink-2 max-w-[50ch]">
            Available for software, developer-tools, or applied AI internships in Mumbai or remote.
          </p>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <code className="bg-paper-2 border border-rule px-3 py-2.5 font-mono text-xs text-ink whitespace-nowrap">
              {CURL_CMD}
            </code>
            <button
              type="button"
              onClick={() => void copyCurl()}
              className="arch-btn arch-btn-secondary arch-btn-compact"
              data-state={curlState === 'copied' ? 'success' : curlState === 'error' ? 'error' : undefined}
            >
              {curlState === 'copied' ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
              <span>{curlState === 'copied' ? 'Copied' : curlState === 'error' ? 'Failed' : 'Copy curl'}</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              soundEngine.playModalChord();
              onOpenContact();
            }}
            className="arch-btn"
          >
            <EnvelopeSimple size={15} weight="bold" aria-hidden="true" />
            <span>Contact</span>
            <ArrowUpRight size={14} weight="bold" aria-hidden="true" />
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
    </section>
  );
}
