'use client';

import React, { useState, useEffect, useRef } from 'react';
import { X, ArrowUpRight, Copy, Check } from '@phosphor-icons/react';
import { ProjectItem } from '@/lib/types';
import { soundEngine } from '@/lib/audio';

interface ProjectDrawerProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export default function ProjectDrawer({ project, onClose }: ProjectDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [activeTab, setActiveTab] = useState<'architecture' | 'code' | 'benchmarks'>('architecture');
  const [copiedCode, setCopiedCode] = useState<boolean>(false);

  useEffect(() => {
    setActiveTab('architecture');
    setCopiedCode(false);
  }, [project?.id]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (project) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [project]);

  const handleClose = () => {
    soundEngine.playMechanicalClick();
    onClose();
  };

  const handleCopyCode = async () => {
    if (!project) return;
    try {
      await navigator.clipboard.writeText(project.codeBlueprint.code);
      soundEngine.playMechanicalClick();
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2500);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="arch-dialog arch-dialog--wide"
      aria-labelledby="drawer-project-title"
      onCancel={(e) => {
        e.preventDefault();
        handleClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          handleClose();
        }
      }}
    >
      {project && (
        <div className="flex flex-col h-full max-h-[90dvh]">
          {/* Header */}
          <div className="px-6 py-4 border-b border-rule-strong bg-paper-2 flex items-center justify-between gap-4">
            <div className="font-sans text-xs uppercase tracking-wider text-accent font-semibold">
              {project.category} · <span className="font-mono tabular">{project.year}</span>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="arch-btn arch-btn-secondary arch-btn-compact"
              aria-label="Close project blueprint"
            >
              <X size={15} aria-hidden="true" />
              <span>Close</span>
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="p-6 sm:p-8 overflow-y-auto flex-1 space-y-6">
            <div>
              <h2
                id="drawer-project-title"
                className="font-display text-2xl sm:text-3xl font-extrabold text-ink"
              >
                {project.title}
              </h2>
              <p className="text-sm sm:text-base text-ink-2 mt-2">{project.subtitle}</p>
            </div>

            {/* Tabs */}
            <div
              className="flex flex-wrap border border-rule bg-paper-2 divide-y sm:divide-y-0 sm:divide-x divide-rule"
              role="tablist"
              aria-label="Project blueprint sections"
            >
              {(
                [
                  { id: 'architecture', label: 'Architecture & Flow' },
                  { id: 'code', label: 'Source Blueprint' },
                  { id: 'benchmarks', label: 'Verified Outcomes' },
                ] as const
              ).map((tab) => {
                const isSelected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={(e) => {
                      e.currentTarget.focus({ preventScroll: true });
                      soundEngine.playMechanicalClick();
                      setActiveTab(tab.id);
                    }}
                    className={`flex-1 min-h-[44px] px-4 font-sans text-xs uppercase tracking-wider whitespace-nowrap transition-colors ${
                      isSelected
                        ? 'bg-ink text-paper font-semibold'
                        : 'bg-paper text-ink hover:bg-paper-2'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {activeTab === 'architecture' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 border border-rule bg-paper-2">
                  <div className="p-4 border-b md:border-b-0 md:border-r border-rule">
                    <div className="font-sans text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
                      Problem
                    </div>
                    <p className="text-sm text-ink leading-relaxed">{project.problem}</p>
                  </div>
                  <div className="p-4">
                    <div className="font-sans text-xs font-semibold uppercase tracking-wider text-accent mb-1.5">
                      Outcome
                    </div>
                    <p className="text-sm text-ink leading-relaxed">{project.outcome}</p>
                  </div>
                </div>

                <div>
                  <h3 className="font-display text-lg font-bold text-ink mb-3">
                    Implementation Invariants
                  </h3>
                  <ul className="border border-rule divide-y divide-rule bg-paper">
                    {project.architectureDetails.map((detail, idx) => (
                      <li key={idx} className="p-4 text-sm text-ink flex gap-3 leading-relaxed">
                        <span className="font-mono text-xs text-accent font-bold tabular shrink-0 pt-0.5">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span>{detail}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {project.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="font-sans text-xs font-medium px-2.5 py-1 border border-rule bg-paper-2 text-ink-2"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'code' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-rule">
                  <div>
                    <div className="font-mono text-xs font-bold text-ink">
                      {project.codeBlueprint.filename} · {project.codeBlueprint.language}
                    </div>
                    <p className="text-xs sm:text-sm text-ink-2 mt-1">
                      {project.codeBlueprint.summary}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="arch-btn arch-btn-secondary arch-btn-compact"
                    data-state={copiedCode ? 'success' : undefined}
                  >
                    {copiedCode ? (
                      <>
                        <Check size={14} weight="bold" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy size={14} aria-hidden="true" />
                        <span>Copy Snippet</span>
                      </>
                    )}
                  </button>
                </div>

                <pre className="border-y border-rule-strong bg-paper-3 p-5 overflow-x-auto font-mono text-xs leading-relaxed text-ink">
                  <code>{project.codeBlueprint.code}</code>
                </pre>
              </div>
            )}

            {activeTab === 'benchmarks' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-3 border border-rule divide-y sm:divide-y-0 sm:divide-x divide-rule bg-paper-2">
                  {project.metrics.map((metric) => (
                    <div key={metric.label} className="p-5">
                      <div className="font-sans text-xs font-semibold uppercase tracking-wider text-muted">
                        {metric.label}
                      </div>
                      <div className="font-display text-2xl font-extrabold text-ink tabular mt-1">
                        {metric.value}
                      </div>
                      {metric.qualifier && (
                        <div className="font-sans text-xs font-medium text-accent mt-1">
                          {metric.qualifier}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <div className="border border-rule p-5 bg-paper">
                  <div className="font-sans text-xs font-semibold uppercase tracking-wider text-muted mb-2">
                    Pipeline Execution Steps
                  </div>
                  <div className="divide-y divide-rule">
                    {project.pipeStages.map((stage) => (
                      <div
                        key={stage.id}
                        className="py-3 flex flex-wrap items-baseline justify-between gap-2 text-sm"
                      >
                        <span className="font-medium text-ink">{stage.label}</span>
                        <span className="font-mono text-xs text-accent tabular">
                          {stage.timing}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer Bar */}
          <div className="px-6 py-4 border-t border-rule-strong bg-paper-2 flex flex-wrap items-center justify-between gap-3">
            <span className="font-sans text-xs text-muted">{project.repoStatus}</span>
            <div className="flex items-center gap-2">
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="arch-btn arch-btn-compact"
                >
                  <span>Open Repository</span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              )}
              <button
                type="button"
                onClick={handleClose}
                className="arch-btn arch-btn-secondary arch-btn-compact"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
