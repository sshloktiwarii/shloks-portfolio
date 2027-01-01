import React from 'react';

export default function SiteFooter() {
  return (
    <footer className="bg-paper-2 text-ink-2 py-12 border-t border-rule" role="contentinfo">
      <div className="arch-shell flex flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-rule pb-6">
          <div className="font-display font-bold text-[clamp(2.2rem,6vw,5rem)] leading-[1.02] tracking-[-0.035em] text-ink">
            SHLOK <span className="text-accent">TIWARI</span>
          </div>
          <div className="font-sans text-xs text-muted">
            B.Tech in Computer Engineering (1st Year) · SVKM&apos;s NMIMS MPSTME
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-semibold text-ink">Shlok Sachindra Tiwari</span>
            <span aria-hidden="true">·</span>
            <span>Mumbai, India</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <a href="mailto:shlok.tiwari.dev@gmail.com" className="hover:text-accent underline underline-offset-4 min-h-[44px] inline-flex items-center">
              shlok.tiwari.dev@gmail.com
            </a>
            <a href="https://github.com/sshloktiwarii" target="_blank" rel="noopener noreferrer" className="hover:text-accent underline underline-offset-4 min-h-[44px] inline-flex items-center">
              GitHub
            </a>
            <a href="https://www.linkedin.com/in/shlok-tiwari-36368a3a1/" target="_blank" rel="noopener noreferrer" className="hover:text-accent underline underline-offset-4 min-h-[44px] inline-flex items-center">
              LinkedIn
            </a>
            <a href="/resume.txt" className="hover:text-accent underline underline-offset-4 min-h-[44px] inline-flex items-center">
              resume.txt
            </a>
            <a href="/resume.pdf" download="Shlok_Tiwari_Resume.pdf" className="hover:text-accent underline underline-offset-4 min-h-[44px] min-w-[44px] inline-flex items-center">
              Resume PDF
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
