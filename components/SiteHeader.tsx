'use client';

import React, { useState } from 'react';
import {
  Sun,
  Moon,
  SpeakerHigh,
  SpeakerSlash,
  List,
  X,
  FileText,
  ArrowUpRight,
} from '@phosphor-icons/react';
import { soundEngine } from '@/lib/audio';

interface SiteHeaderProps {
  isDarkTheme: boolean;
  onToggleTheme: () => void;
  onOpenResume: () => void;
  onOpenContact: () => void;
}

const NAV_ITEMS = [
  { label: 'Workbench', href: '#workbench' },
  { label: 'Projects', href: '#projects' },
  { label: 'Philosophy', href: '#philosophy' },
  { label: 'Experience', href: '#experience' },
];

export default function SiteHeader({
  isDarkTheme,
  onToggleTheme,
  onOpenResume,
  onOpenContact,
}: SiteHeaderProps) {
  const [soundMuted, setSoundMuted] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  React.useEffect(() => {
    setSoundMuted(soundEngine.getMutedState());
  }, []);

  const handleToggleSound = () => {
    const nextMuted = soundEngine.toggleMute();
    setSoundMuted(nextMuted);
  };

  const handleAnchorJump = (href: string) => {
    soundEngine.playMechanicalClick();
    setMobileMenuOpen(false);
    const el = document.querySelector(href);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header
      className="sticky top-0 z-[200] w-full bg-paper/95 backdrop-blur-sm border-b border-rule-strong"
      role="banner"
    >
      <div className="arch-shell flex items-center justify-between gap-4 min-h-[64px]">
        {/* Wordmark */}
        <div className="flex items-center gap-4 min-w-0">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              handleAnchorJump('#top');
            }}
            className="font-display text-lg font-extrabold tracking-tight text-ink whitespace-nowrap inline-flex items-center gap-2 min-h-[44px] focus-visible:outline-2"
          >
            <span
              className="inline-block w-2.5 h-2.5 bg-accent shrink-0"
              aria-hidden="true"
            />
            <span>SHLOK TIWARI</span>
          </a>

          <span className="hidden xl:inline-flex items-center gap-2 border-l border-rule pl-4 font-sans text-xs text-muted whitespace-nowrap">
            <span
              className="inline-block w-1.5 h-1.5 bg-success rounded-full"
              aria-hidden="true"
            />
            Applied AI &amp; Systems · Mumbai
          </span>
        </div>

        {/* Desktop Nav Links */}
        <nav
          className="hidden lg:flex items-center border-x border-rule"
          aria-label="Primary sections"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => {
                e.preventDefault();
                handleAnchorJump(item.href);
              }}
              className="px-4 min-h-[64px] inline-flex items-center font-sans font-medium text-xs uppercase tracking-wider text-ink-2 hover:text-ink hover:bg-paper-2 border-r last:border-r-0 border-rule whitespace-nowrap transition-colors duration-150"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              soundEngine.playDockSwoosh();
              onOpenResume();
            }}
            className="hidden sm:inline-flex arch-btn arch-btn-secondary arch-btn-compact"
            aria-label="Open Resume PDF and LaTeX viewer"
          >
            <FileText size={15} weight="regular" aria-hidden="true" />
            <span>Resume</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playMechanicalClick();
              onToggleTheme();
            }}
            className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] px-3 border border-rule-2 bg-paper hover:bg-paper-2 text-ink transition-colors duration-150 whitespace-nowrap font-sans text-xs"
            aria-label={isDarkTheme ? 'Switch to light ink-on-paper mode' : 'Switch to dark mode'}
            title={isDarkTheme ? 'Light mode' : 'Dark mode'}
          >
            {isDarkTheme ? (
              <Sun size={16} weight="regular" aria-hidden="true" />
            ) : (
              <Moon size={16} weight="regular" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={handleToggleSound}
            className="hidden md:inline-flex items-center justify-center min-w-[44px] min-h-[44px] px-3 border border-rule-2 bg-paper hover:bg-paper-2 text-ink transition-colors duration-150 whitespace-nowrap"
            aria-label={soundMuted ? 'Enable tactile UI sound' : 'Mute tactile UI sound'}
            title={soundMuted ? 'Sound off' : 'Sound on'}
          >
            {soundMuted ? (
              <SpeakerSlash size={16} weight="regular" aria-hidden="true" />
            ) : (
              <SpeakerHigh size={16} weight="regular" aria-hidden="true" />
            )}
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

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playMechanicalClick();
              setMobileMenuOpen((prev) => !prev);
            }}
            className="lg:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] border border-rule-strong bg-paper text-ink"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-panel"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileMenuOpen ? (
              <X size={18} weight="bold" aria-hidden="true" />
            ) : (
              <List size={18} weight="bold" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Panel */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-panel"
          className="lg:hidden border-t border-rule-strong bg-paper"
        >
          <nav className="arch-shell py-4 flex flex-col divide-y divide-rule" aria-label="Mobile sections">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleAnchorJump(item.href);
                }}
                className="min-h-[44px] flex items-center justify-between font-sans font-medium text-xs uppercase tracking-wider text-ink py-3 whitespace-nowrap"
              >
                <span>{item.label}</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            ))}
            <div className="pt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  soundEngine.playDockSwoosh();
                  onOpenResume();
                }}
                className="arch-btn arch-btn-secondary flex-1"
              >
                Resume
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  soundEngine.playModalChord();
                  onOpenContact();
                }}
                className="arch-btn flex-1"
              >
                Contact
              </button>
              <button
                type="button"
                onClick={handleToggleSound}
                className="arch-btn arch-btn-secondary min-w-[44px] px-3"
                aria-label={soundMuted ? 'Enable sound' : 'Mute sound'}
              >
                {soundMuted ? <SpeakerSlash size={16} /> : <SpeakerHigh size={16} />}
              </button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
