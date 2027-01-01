'use client';

import React, { useState } from 'react';
import { List, X, Command, FileText, ArrowUpRight } from '@phosphor-icons/react';
import { soundEngine } from '@/lib/audio';

interface SiteHeaderProps {
  onOpenResume: () => void;
  onOpenContact: () => void;
  onOpenPalette: () => void;
}

const NAV_ITEMS = [
  { label: 'Projects', href: '#projects' },
  { label: 'Lab', href: '#workbench' },
  { label: 'Experience', href: '#experience' },
];

export default function SiteHeader({
  onOpenResume,
  onOpenContact,
  onOpenPalette,
}: SiteHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const jump = (href: string) => {
    soundEngine.playMechanicalClick();
    setMobileOpen(false);
    document.querySelector(href)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <header
      className="sticky top-0 z-[300] w-full bg-paper border-b border-rule"
      role="banner"
      onKeyDown={(e) => {
        if (e.key === 'Escape' && mobileOpen) setMobileOpen(false);
      }}
    >
      <div className="arch-shell flex items-center justify-between gap-3 min-h-[64px] [@media(max-height:460px)]:min-h-[48px]">
        <div className="flex items-center gap-4 min-w-0">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              jump('#top');
            }}
            className="font-sans text-sm font-bold tracking-tight text-ink whitespace-nowrap inline-flex items-center gap-2 min-h-[44px]"
          >
            <span className="inline-block w-2 h-2 bg-accent shrink-0" aria-hidden="true" />
            <span>SHLOK TIWARI</span>
          </a>

          {/* N13 Inline Command Pill */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playMechanicalClick();
              onOpenPalette();
            }}
            className="hidden sm:inline-flex items-center gap-2.5 min-h-[44px] px-3.5 rounded-xs border border-rule-2 bg-paper-2 hover:border-ink text-xs text-muted hover:text-ink transition-colors whitespace-nowrap"
            aria-label="Open command palette"
          >
            <Command size={13} className="text-accent shrink-0" aria-hidden="true" />
            <span>Search or jump</span>
            <kbd className="kbd-cap">⌘K</kbd>
          </button>
        </div>

        <nav className="hidden lg:flex items-center gap-1" aria-label="Primary sections">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => {
                e.preventDefault();
                jump(item.href);
              }}
              className="px-3 min-h-[44px] inline-flex items-center font-sans text-xs font-semibold uppercase tracking-wider text-ink-2 hover:text-accent whitespace-nowrap transition-colors"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              soundEngine.playDockSwoosh();
              onOpenResume();
            }}
            className="hidden md:inline-flex arch-btn arch-btn-secondary arch-btn-compact"
            aria-label="Open resume viewer"
          >
            <FileText size={14} aria-hidden="true" />
            <span>Resume</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playModalChord();
              onOpenContact();
            }}
            className="hidden sm:inline-flex arch-btn arch-btn-compact"
          >
            <span>Contact</span>
            <ArrowUpRight size={14} weight="bold" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onOpenPalette}
            className="sm:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] border border-rule-2 bg-paper-2 text-ink"
            aria-label="Open command palette"
          >
            <Command size={16} aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playMechanicalClick();
              setMobileOpen((prev) => !prev);
            }}
            className="lg:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] border border-rule-strong bg-paper text-ink"
            aria-expanded={mobileOpen}
            aria-controls="v2-mobile-nav"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <X size={18} aria-hidden="true" /> : <List size={18} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          id="v2-mobile-nav"
          className="lg:hidden border-t border-rule bg-paper arch-shell py-4 flex flex-col divide-y divide-rule"
          aria-label="Mobile sections"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => {
                e.preventDefault();
                jump(item.href);
              }}
              className="min-h-[44px] flex items-center justify-between font-sans text-xs font-semibold uppercase tracking-wider text-ink"
            >
              <span>{item.label}</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          ))}
          <div className="pt-4 flex gap-2">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenResume();
              }}
              className="arch-btn arch-btn-secondary flex-1"
            >
              Resume
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenContact();
              }}
              className="arch-btn flex-1"
            >
              Contact
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
