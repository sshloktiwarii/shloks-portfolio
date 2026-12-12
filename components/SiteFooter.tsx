'use client';

import React from 'react';

export default function SiteFooter() {
  return (
    <footer className="bg-paper text-ink-2 py-8" role="contentinfo">
      <div className="arch-shell flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 font-sans text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-semibold text-ink">Shlok Sachindra Tiwari</span>
          <span aria-hidden="true">·</span>
          <span>Mumbai, India</span>
          <span aria-hidden="true">·</span>
          <span>Measure twice, cut once</span>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <a
            href="https://github.com/sshloktiwarii"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-accent underline underline-offset-4 whitespace-nowrap min-h-[44px] inline-flex items-center"
          >
            @sshloktiwarii
          </a>
          <a
            href="/resume.pdf"
            download="Shlok_Tiwari_Resume.pdf"
            className="hover:text-accent underline underline-offset-4 whitespace-nowrap min-h-[44px] inline-flex items-center"
          >
            Resume PDF
          </a>
          <span className="font-mono text-muted tabular">2026</span>
        </div>
      </div>
    </footer>
  );
}
