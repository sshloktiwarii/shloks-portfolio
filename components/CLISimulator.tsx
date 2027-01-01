'use client';

import React, { useRef, useState } from 'react';
import { Terminal, ArrowElbowDownLeft } from '@phosphor-icons/react';
import { WORKBENCH_CLI_COMMANDS } from '@/lib/projects-data';
import { soundEngine } from '@/lib/audio';

interface HistoryEntry {
  id: number;
  command: string;
  lines: string[];
  status: 'ok' | 'unknown';
}

export default function CLISimulator() {
  const nextIdRef = useRef<number>(2);
  const [inputCmd, setInputCmd] = useState<string>(WORKBENCH_CLI_COMMANDS[0]?.command ?? '');
  const [history, setHistory] = useState<HistoryEntry[]>(() => {
    const first = WORKBENCH_CLI_COMMANDS[0];
    return first ? [{ id: 1, command: first.command, lines: first.outputLines, status: 'ok' }] : [];
  });

  const executeCommand = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;

    soundEngine.playMechanicalClick();
    const id = nextIdRef.current;
    nextIdRef.current += 1;

    if (trimmed === 'clear') {
      setHistory([]);
      setInputCmd('');
      return;
    }

    if (trimmed === 'help') {
      setHistory((prev) => [
        ...prev,
        {
          id,
          command: trimmed,
          status: 'ok',
          lines: [
            'Client-simulated commands (illustrative static data):',
            ...WORKBENCH_CLI_COMMANDS.map((c) => `  ${c.command}  (${c.project})`),
            '  clear',
          ],
        },
      ]);
      setInputCmd('');
      return;
    }

    const match = WORKBENCH_CLI_COMMANDS.find(
      (c) =>
        c.command.toLowerCase() === trimmed.toLowerCase() ||
        (c.command.split(' ')[0] ?? '').toLowerCase() === trimmed.toLowerCase()
    );

    if (match) {
      setHistory((prev) => [...prev, { id, command: trimmed, status: 'ok', lines: match.outputLines }]);
    } else {
      setHistory((prev) => [
        ...prev,
        {
          id,
          command: trimmed,
          status: 'unknown',
          lines: [`Command not found in sandbox: "${trimmed}".`, 'Use a preset chip above or enter "help".'],
        },
      ]);
    }
    setInputCmd('');
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-rule">
        <div>
          <h3 className="font-display text-xl sm:text-2xl font-bold text-ink">
            Sample CLI Output Sandbox
          </h3>
          <p className="text-sm text-ink-2 mt-1">
            Run illustrative commands for VouchProxy, SemCache, Sentinel-AI, and AgentVault.
          </p>
        </div>
        <span className="font-sans font-medium text-xs border border-rule-2 px-2.5 py-1 bg-paper-2 text-muted whitespace-nowrap">
          Static client simulation
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {WORKBENCH_CLI_COMMANDS.map((spec) => (
          <button
            key={spec.command}
            type="button"
            onClick={() => executeCommand(spec.command)}
            className="arch-btn arch-btn-secondary arch-btn-compact"
          >
            <Terminal size={14} aria-hidden="true" />
            <span className="font-mono">{spec.command}</span>
          </button>
        ))}
      </div>

      <div className="border border-rule-strong bg-paper-3">
        <div className="px-4 py-2.5 border-b border-rule flex items-center justify-between font-sans font-semibold text-xs text-muted">
          <span>SANDBOX OUTPUT</span>
          <span className="font-mono font-normal">help · clear</span>
        </div>

        <div
          className="p-4 sm:p-5 font-mono text-xs leading-relaxed min-h-[200px] max-h-[300px] overflow-y-auto space-y-4"
          aria-live="polite"
        >
          {history.length === 0 ? (
            <p className="text-muted">Output cleared. Select a preset command or type help.</p>
          ) : (
            history.map((entry) => (
              <div key={entry.id} className="space-y-1">
                {entry.lines.map((line, i) => (
                  <div
                    key={`${entry.id}-${i}`}
                    className={
                      i === 0 && line.startsWith('$')
                        ? 'text-accent font-semibold'
                        : entry.status === 'unknown'
                        ? 'text-error'
                        : 'text-ink'
                    }
                  >
                    {line}
                  </div>
                ))}
              </div>
            ))
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            executeCommand(inputCmd);
          }}
          className="border-t border-rule flex items-stretch bg-paper"
        >
          <label htmlFor="workbench-cli-input" className="sr-only">
            Enter sandbox CLI command
          </label>
          <span
            className="px-4 inline-flex items-center font-mono text-xs text-accent font-bold border-r border-rule select-none"
            aria-hidden="true"
          >
            $
          </span>
          <input
            id="workbench-cli-input"
            type="text"
            value={inputCmd}
            onChange={(e) => setInputCmd(e.target.value)}
            placeholder="semcache inspect --ast"
            className="flex-1 min-h-[44px] px-3 bg-transparent font-mono text-xs text-ink placeholder:text-muted focus-visible:outline-2"
          />
          <button type="submit" className="arch-btn arch-btn-compact border-y-0 border-r-0">
            <span>Run</span>
            <ArrowElbowDownLeft size={14} aria-hidden="true" />
          </button>
        </form>
      </div>
    </div>
  );
}
