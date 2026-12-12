'use client';

import React, { useState, useEffect } from 'react';
import { CheckCircle, WarningCircle, ArrowsClockwise } from '@phosphor-icons/react';
import { soundEngine } from '@/lib/audio';

const DEFAULT_PAYLOAD_A = `{
  "temperature": 0,
  "model": "qwen2.5-coder",
  "messages": [
    { "role": "user", "content": "Summarize how retry backoff works." }
  ]
}`;

const DEFAULT_PAYLOAD_B = `{ "messages": [{ "content": "Summarize how retry backoff works.", "role": "user" }], "model": "qwen2.5-coder", "temperature": 0 }`;

function sortJsonAst(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sortJsonAst);
  }
  if (value !== null && typeof value === 'object') {
    const record = value as Record<string, unknown>;
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(record).sort()) {
      sorted[key] = sortJsonAst(record[key]);
    }
    return sorted;
  }
  return value;
}

async function sha256Hex(text: string): Promise<string> {
  if (typeof window === 'undefined' || !window.crypto?.subtle) {
    // Deterministic lightweight fallback if subtle crypto is unavailable in insecure context
    let h1 = 0x811c9dc5;
    for (let i = 0; i < text.length; i += 1) {
      h1 ^= text.charCodeAt(i);
      h1 = Math.imul(h1, 0x01000193);
    }
    return (h1 >>> 0).toString(16).padStart(8, '0');
  }
  const encoded = new TextEncoder().encode(text);
  const digest = await window.crypto.subtle.digest('SHA-256', encoded);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export default function ASTCanonicalizerDemo() {
  const [inputA, setInputA] = useState<string>(DEFAULT_PAYLOAD_A);
  const [inputB, setInputB] = useState<string>(DEFAULT_PAYLOAD_B);
  const [canonicalA, setCanonicalA] = useState<string>('');
  const [canonicalB, setCanonicalB] = useState<string>('');
  const [hashA, setHashA] = useState<string>('');
  const [hashB, setHashB] = useState<string>('');
  const [rawHashA, setRawHashA] = useState<string>('');
  const [rawHashB, setRawHashB] = useState<string>('');
  const [errorA, setErrorA] = useState<string | null>(null);
  const [errorB, setErrorB] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function compute() {
      let canonStrA = '';
      let canonStrB = '';

      try {
        const parsedA = JSON.parse(inputA);
        canonStrA = JSON.stringify(sortJsonAst(parsedA));
        if (active) setErrorA(null);
      } catch (err) {
        if (active) {
          setErrorA(err instanceof Error ? `Invalid JSON in Payload A: ${err.message}` : 'Invalid JSON in Payload A.');
        }
      }

      try {
        const parsedB = JSON.parse(inputB);
        canonStrB = JSON.stringify(sortJsonAst(parsedB));
        if (active) setErrorB(null);
      } catch (err) {
        if (active) {
          setErrorB(err instanceof Error ? `Invalid JSON in Payload B: ${err.message}` : 'Invalid JSON in Payload B.');
        }
      }

      const [rA, rB, cA, cB] = await Promise.all([
        sha256Hex(inputA),
        sha256Hex(inputB),
        canonStrA ? sha256Hex(canonStrA) : Promise.resolve(''),
        canonStrB ? sha256Hex(canonStrB) : Promise.resolve(''),
      ]);

      if (!active) return;
      setRawHashA(rA);
      setRawHashB(rB);
      setCanonicalA(canonStrA);
      setCanonicalB(canonStrB);
      setHashA(cA);
      setHashB(cB);
    }

    compute();
    return () => {
      active = false;
    };
  }, [inputA, inputB]);

  const validBoth = !errorA && !errorB && Boolean(hashA) && Boolean(hashB);
  const canonicalMatch = validBoth && hashA === hashB;
  const rawMatch = validBoth && rawHashA === rawHashB;

  const applyPreset = (mode: 'reordered' | 'miss' | 'reset') => {
    soundEngine.playMechanicalClick();
    if (mode === 'reset' || mode === 'reordered') {
      setInputA(DEFAULT_PAYLOAD_A);
      setInputB(DEFAULT_PAYLOAD_B);
    } else {
      setInputA(DEFAULT_PAYLOAD_A);
      setInputB(
        JSON.stringify(
          {
            messages: [
              { role: 'user', content: 'Summarize how retry backoff works.' },
            ],
            model: 'qwen2.5-coder',
            temperature: 0.4,
          },
          null,
          2
        )
      );
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header & Presets */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-rule">
        <div>
          <h3 className="font-display text-xl sm:text-2xl font-bold text-ink">
            Live Prompt Cache Matcher
          </h3>
          <p className="text-sm text-ink-2 mt-1">
            Edit either JSON request below. Plain text checks fail if keys move around or spacing changes; normalizing the structure matches both requests to the same cache key (SHA-256 browser demo; SemCache uses BLAKE3).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => applyPreset('reordered')}
            className="arch-btn arch-btn-secondary arch-btn-compact"
          >
            Reordered Keys (Hit)
          </button>
          <button
            type="button"
            onClick={() => applyPreset('miss')}
            className="arch-btn arch-btn-secondary arch-btn-compact"
          >
            Mutate Temp (Miss)
          </button>
          <button
            type="button"
            onClick={() => applyPreset('reset')}
            className="arch-btn arch-btn-secondary arch-btn-compact"
            aria-label="Reset JSON payloads"
          >
            <ArrowsClockwise size={14} aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Dual JSON Editors */}
      <div className="grid grid-cols-1 lg:grid-cols-2 border border-rule bg-paper">
        <div className="p-5 border-b lg:border-b-0 lg:border-r border-rule flex flex-col gap-2">
          <label
            htmlFor="ast-payload-a"
            className="font-sans text-xs uppercase tracking-wider text-ink font-semibold"
          >
            Request Payload A
          </label>
          <textarea
            id="ast-payload-a"
            value={inputA}
            onChange={(e) => setInputA(e.target.value)}
            aria-invalid={Boolean(errorA)}
            aria-describedby="ast-error-a"
            spellCheck={false}
            className="arch-input font-mono text-xs min-h-[156px]"
          />
          <div
            id="ast-error-a"
            className="min-h-[1.25rem] font-sans text-xs font-medium text-error"
            aria-live="polite"
          >
            {errorA || ''}
          </div>
          <div className="font-sans text-xs text-muted truncate">
            Raw SHA-256:{' '}
            <span className="font-mono tabular text-ink-2">{rawHashA.slice(0, 24)}...</span>
          </div>
        </div>

        <div className="p-5 flex flex-col gap-2">
          <label
            htmlFor="ast-payload-b"
            className="font-sans text-xs uppercase tracking-wider text-ink font-semibold"
          >
            Request Payload B
          </label>
          <textarea
            id="ast-payload-b"
            value={inputB}
            onChange={(e) => setInputB(e.target.value)}
            aria-invalid={Boolean(errorB)}
            aria-describedby="ast-error-b"
            spellCheck={false}
            className="arch-input font-mono text-xs min-h-[156px]"
          />
          <div
            id="ast-error-b"
            className="min-h-[1.25rem] font-sans text-xs font-medium text-error"
            aria-live="polite"
          >
            {errorB || ''}
          </div>
          <div className="font-sans text-xs text-muted truncate">
            Raw SHA-256:{' '}
            <span className="font-mono tabular text-ink-2">{rawHashB.slice(0, 24)}...</span>
          </div>
        </div>
      </div>

      {/* Deterministic Verdict Banner */}
      <div
        className={`border p-5 flex flex-col gap-4 ${
          !validBoth
            ? 'border-error bg-error-soft'
            : canonicalMatch
            ? 'border-success bg-success-soft'
            : 'border-warning bg-warning-soft'
        }`}
        aria-live="polite"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {canonicalMatch ? (
              <CheckCircle size={20} weight="bold" className="text-success shrink-0" aria-hidden="true" />
            ) : (
              <WarningCircle size={20} weight="bold" className={validBoth ? 'text-warning shrink-0' : 'text-error shrink-0'} aria-hidden="true" />
            )}
            <span className="font-display font-bold text-base text-ink">
              {!validBoth
                ? 'Fix JSON syntax to compute cache key'
                : canonicalMatch
                ? 'Match: Reordered Requests Hit the Same Cache Key'
                : 'Miss: Input Values Differ'}
            </span>
          </div>

          <div className="font-sans text-xs text-ink">
            Raw text match:{' '}
            <strong className="font-mono tabular">{rawMatch ? 'HIT' : 'MISS'}</strong> · Normalized
            SHA-256 match:{' '}
            <strong className="font-mono tabular">{canonicalMatch ? 'HIT' : 'MISS'}</strong>
          </div>
        </div>

        {validBoth && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="bg-paper border border-rule p-3 overflow-x-auto">
              <div className="font-sans font-semibold text-muted mb-1.5">
                Normalized Key A:{' '}
                <span className="font-mono font-normal tabular text-ink-2">
                  {hashA.slice(0, 24)}...
                </span>
              </div>
              <code className="font-mono text-ink break-words whitespace-pre-wrap">{canonicalA.replace(/([,:])/g, '$1\u200B')}</code>
            </div>
            <div className="bg-paper border border-rule p-3 overflow-x-auto">
              <div className="font-sans font-semibold text-muted mb-1.5">
                Normalized Key B:{' '}
                <span className="font-mono font-normal tabular text-ink-2">
                  {hashB.slice(0, 24)}...
                </span>
              </div>
              <code className="font-mono text-ink break-words whitespace-pre-wrap">{canonicalB.replace(/([,:])/g, '$1\u200B')}</code>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
