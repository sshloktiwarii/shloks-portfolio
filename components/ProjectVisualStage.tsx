'use client';

import React, { useState } from 'react';
import { Copy, Check, ArrowRight } from '@phosphor-icons/react';
import { ProjectItem } from '@/lib/types';
import { soundEngine } from '@/lib/audio';

interface ProjectVisualStageProps {
  project: ProjectItem;
  onJumpToLab: (mode: 'ast' | 'cli') => void;
}

function VouchProxyCheck({ project }: { project: ProjectItem }) {
  const [allowedHost, setAllowedHost] = useState(true);
  const [copied, setCopied] = useState<'idle' | 'copied' | 'error'>('idle');

  const copyRepro = async () => {
    try {
      await navigator.clipboard.writeText(project.proof.reproCommand ?? '');
      soundEngine.playMechanicalClick();
      setCopied('copied');
    } catch {
      setCopied('error');
    }
    window.setTimeout(() => setCopied('idle'), 2200);
  };

  return (
    <div className="p-5 sm:p-6 flex flex-col gap-4 bg-paper">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-ink">Host allowlist check</span>
        <span className="font-mono text-muted">sample request</span>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setAllowedHost(true)}
          className={`arch-btn arch-btn-compact ${allowedHost ? '' : 'arch-btn-secondary'}`}
          aria-pressed={allowedHost}
        >
          api.openai.com (allow)
        </button>
        <button
          type="button"
          onClick={() => setAllowedHost(false)}
          className={`arch-btn arch-btn-compact ${!allowedHost ? '' : 'arch-btn-secondary'}`}
          aria-pressed={!allowedHost}
        >
          unlisted.example (block)
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
        <div className="bg-paper-2 p-4 space-y-1">
          <div className="text-muted">Agent env</div>
          <div className="text-ink break-all">Bearer sk-vouch-dummy-01</div>
          <div className="text-muted pt-1">Real key stays in memory</div>
        </div>
        <div className={`p-4 space-y-1 ${allowedHost ? 'bg-success-soft' : 'bg-error-soft'}`}>
          <div className={allowedHost ? 'text-success font-bold' : 'text-error font-bold'}>
            {allowedHost ? 'Allowed (0.039 ms)' : 'Blocked'}
          </div>
          <div className="text-ink">
            {allowedHost
              ? 'Real key added in memory for allowlisted upstream.'
              : 'ErrHostNotAllowlisted. Stopped before key lookup.'}
          </div>
        </div>
      </div>

      {project.proof.reproCommand && (
        <div className="pt-3 border-t border-rule flex flex-wrap items-center gap-2">
          <code className="flex-1 min-w-0 font-mono text-xs text-ink-2 truncate">
            {project.proof.reproCommand}
          </code>
          <button type="button" onClick={() => void copyRepro()} className="arch-btn arch-btn-secondary arch-btn-compact">
            {copied === 'copied' ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
            <span>{copied === 'copied' ? 'Copied' : copied === 'error' ? 'Failed' : 'Copy command'}</span>
          </button>
        </div>
      )}
    </div>
  );
}

function SentinelPauseCheck() {
  const [paused, setPaused] = useState(false);

  return (
    <div className="p-5 sm:p-6 flex flex-col gap-4 bg-paper">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-ink">macOS memory check speed</span>
        <span className="font-mono text-muted">resume.tex</span>
      </div>

      <div className="space-y-3 font-mono text-xs">
        <div className="space-y-1">
          <div className="flex justify-between text-ink">
            <span>ctypes host_statistics64</span>
            <span className="text-accent font-bold">~10 us (&lt; 0.02% CPU)</span>
          </div>
          <div className="h-3 bg-paper-2 w-full">
            <div className="h-full bg-accent w-[3%]" />
          </div>
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-muted">
            <span>Shell commands</span>
            <span>9.8 - 14.5 ms</span>
          </div>
          <div className="h-3 bg-paper-2 w-full">
            <div className="h-full bg-rule-2 w-full" />
          </div>
        </div>
      </div>

      <div className="pt-3 border-t border-rule flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs font-mono">
          <span className="text-muted">Signal: </span>
          <strong className={paused ? 'text-accent' : 'text-ink'}>
            {paused ? 'SIGSTOP (paused)' : 'SIGCONT (running)'}
          </strong>
        </div>
        <button
          type="button"
          onClick={() => {
            soundEngine.playMechanicalClick();
            setPaused((p) => !p);
          }}
          className="arch-btn arch-btn-secondary arch-btn-compact"
        >
          {paused ? 'Send SIGCONT' : 'Test SIGSTOP'}
        </button>
      </div>
    </div>
  );
}

function OfflineSyncCheck() {
  const [online, setOnline] = useState(false);

  return (
    <div className="p-5 sm:p-6 flex flex-col gap-4 bg-paper">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-ink">IndexedDB + Service Worker</span>
        <span className="font-mono text-muted">sample state</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
        <div className="bg-paper-2 p-4 space-y-1">
          <div className="text-muted">Network</div>
          <div className={online ? 'text-success font-bold' : 'text-accent font-bold'}>
            {online ? 'Online, syncing' : 'Offline, cached shell'}
          </div>
        </div>
        <div className="bg-paper-2 p-4 space-y-1">
          <div className="text-muted">Storage</div>
          <div className="text-ink">
            {online ? 'Queued items flushed' : 'Saved to pending_sync'}
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          soundEngine.playMechanicalClick();
          setOnline((o) => !o);
        }}
        className="arch-btn arch-btn-secondary arch-btn-compact self-start"
      >
        {online ? 'Go offline' : 'Reconnect'}
      </button>
    </div>
  );
}

export default function ProjectVisualStage({
  project,
  onJumpToLab,
}: ProjectVisualStageProps) {
  if (project.id === 'proj-01') return <VouchProxyCheck project={project} />;
  if (project.id === 'proj-04') return <SentinelPauseCheck />;
  if (project.id === 'proj-08') return <OfflineSyncCheck />;

  if (project.id === 'proj-02') {
    return (
      <div className="p-5 sm:p-6 flex flex-col gap-4 bg-paper">
        <div className="text-xs font-semibold text-ink">Sorted JSON keys match</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono text-xs">
          <pre className="bg-paper-2 p-3 text-ink-2 whitespace-pre-wrap">{`{ "temp": 0, "model": "qwen2.5" }`}</pre>
          <pre className="bg-paper-2 p-3 text-ink-2 whitespace-pre-wrap">{`{ "model": "qwen2.5", "temp": 0 }`}</pre>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-rule">
          <span className="font-mono text-xs text-accent font-bold">39 Cargo tests · &lt; 1.5 ms vs 1-5 ms Redis</span>
          <button type="button" onClick={() => onJumpToLab('ast')} className="arch-btn arch-btn-compact">
            <span>Open matcher</span>
            <ArrowRight size={14} aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-5 sm:p-6 flex flex-col gap-4 bg-paper">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-ink">{project.shortName} steps</span>
        <span className="font-mono text-muted">{project.year}</span>
      </div>
      <div className="divide-y divide-rule bg-paper-2 px-4">
        {project.pipeStages.map((stage, i) => (
          <div key={stage.id} className="py-3 flex flex-wrap items-baseline justify-between gap-2 text-xs">
            <span className="text-ink font-medium">
              {i + 1}. {stage.label}
            </span>
            <span className="font-mono text-accent tabular">{stage.timing}</span>
          </div>
        ))}
      </div>
      <p className="text-xs text-muted">{project.proof.verificationNote}</p>
    </div>
  );
}
