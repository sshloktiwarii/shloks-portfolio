'use client';

import React, { useState, useEffect } from 'react';
import { CheckCircle, WarningCircle, ArrowsClockwise } from '@phosphor-icons/react';
import { canonicalizeJsonInput, digestText, HashResult } from '@/lib/ast';
import { soundEngine } from '@/lib/audio';

const DEFAULT_PAYLOAD_A = `{
  "temperature": 0,
  "model": "qwen2.5-coder",
  "messages": [
    { "role": "user", "content": "Summarize how retry backoff works." }
  ]
}`;

const DEFAULT_PAYLOAD_B = `{ "messages": [{ "content": "Summarize how retry backoff works.", "role": "user" }], "model": "qwen2.5-coder", "temperature": 0 }`;

export default function ASTCanonicalizerDemo() {
  const [inputA, setInputA] = useState<string>(DEFAULT_PAYLOAD_A);
  const [inputB, setInputB] = useState<string>(DEFAULT_PAYLOAD_B);
  const [canonicalA, setCanonicalA] = useState<string>('');
  const [canonicalB, setCanonicalB] = useState<string>('');
  const [hashA, setHashA] = useState<HashResult>({ digest: '', algorithm: 'SHA-256' });
  const [hashB, setHashB] = useState<HashResult>({ digest: '', algorithm: 'SHA-256' });
  const [rawHashA, setRawHashA] = useState<HashResult>({ digest: '', algorithm: 'SHA-256' });
  const [rawHashB, setRawHashB] = useState<HashResult>({ digest: '', algorithm: 'SHA-256' });
  const [errorA, setErrorA] = useState<string | null>(null);
  const [errorB, setErrorB] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      void (async () => {
        const resA = canonicalizeJsonInput(inputA);
        const resB = canonicalizeJsonInput(inputB);
        if (!active) return;

        setErrorA(resA.error ? `Payload A: ${resA.error}` : null);
        setErrorB(resB.error ? `Payload B: ${resB.error}` : null);

        const [rA, rB, cA, cB] = await Promise.all([
          digestText(inputA),
          digestText(inputB),
          resA.canonical ? digestText(resA.canonical) : Promise.resolve({ digest: '', algorithm: 'SHA-256' as const }),
          resB.canonical ? digestText(resB.canonical) : Promise.resolve({ digest: '', algorithm: 'SHA-256' as const }),
        ]);

        if (!active) return;
        setRawHashA(rA);
        setRawHashB(rB);
        setCanonicalA(resA.canonical);
        setCanonicalB(resB.canonical);
        setHashA(cA);
        setHashB(cB);
      })();
    }, 150);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [inputA, inputB]);

  const validBoth = !errorA && !errorB && Boolean(hashA.digest) && Boolean(hashB.digest);
  const canonicalMatch = validBoth && hashA.digest === hashB.digest;
  const rawMatch = validBoth && rawHashA.digest === rawHashB.digest;
  const algoLabel = hashA.algorithm;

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
            messages: [{ role: 'user', content: 'Summarize how retry backoff works.' }],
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
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-rule">
        <div>
          <h3 className="font-display text-xl sm:text-2xl font-bold text-ink">
            Live Prompt Cache Matcher
          </h3>
          <p className="text-sm text-ink-2 mt-1">
            Edit either JSON request. Raw byte hashing misses on key-order or whitespace changes; AST sorting collapses both to the same key. Browser demo uses {algoLabel} (SemCache runs BLAKE3 in Rust).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => applyPreset('reordered')}
            className="arch-btn arch-btn-secondary arch-btn-compact"
          >
            Reordered (Hit)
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
          >
            <ArrowsClockwise size={14} aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 border border-rule bg-paper">
        <div className="p-4 sm:p-5 border-b lg:border-b-0 lg:border-r border-rule flex flex-col gap-2 min-w-0">
          <label htmlFor="ast-payload-a" className="font-sans text-xs uppercase tracking-wider text-ink font-semibold">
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
          <div id="ast-error-a" className="min-h-[1lh] font-sans text-xs font-medium text-error" aria-live="polite">
            {errorA ?? ''}
          </div>
          <div className="font-sans text-xs text-muted truncate">
            Raw {rawHashA.algorithm}:{' '}
            <span className="font-mono tabular text-ink-2">{rawHashA.digest.slice(0, 20)}...</span>
          </div>
        </div>

        <div className="p-4 sm:p-5 flex flex-col gap-2 min-w-0">
          <label htmlFor="ast-payload-b" className="font-sans text-xs uppercase tracking-wider text-ink font-semibold">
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
          <div id="ast-error-b" className="min-h-[1lh] font-sans text-xs font-medium text-error" aria-live="polite">
            {errorB ?? ''}
          </div>
          <div className="font-sans text-xs text-muted truncate">
            Raw {rawHashB.algorithm}:{' '}
            <span className="font-mono tabular text-ink-2">{rawHashB.digest.slice(0, 20)}...</span>
          </div>
        </div>
      </div>

      <div
        className={`border p-4 sm:p-5 flex flex-col gap-3 ${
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
                ? 'Match: reordered payloads hit the same key'
                : 'Miss: input values differ'}
            </span>
          </div>

          <div className="font-sans text-xs text-ink">
            Raw: <strong className="font-mono tabular">{rawMatch ? 'HIT' : 'MISS'}</strong> · Canonical ({algoLabel}):{' '}
            <strong className="font-mono tabular">{canonicalMatch ? 'HIT' : 'MISS'}</strong>
          </div>
        </div>

        {validBoth && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="bg-paper border border-rule p-3 overflow-x-auto min-w-0">
              <div className="font-sans font-semibold text-muted mb-1">
                Canonical A · <span className="font-mono font-normal tabular text-ink-2">{hashA.digest.slice(0, 20)}...</span>
              </div>
              <code className="font-mono text-ink break-words whitespace-pre-wrap">
                {canonicalA.replace(/([,:])/g, '$1\u200B')}
              </code>
            </div>
            <div className="bg-paper border border-rule p-3 overflow-x-auto min-w-0">
              <div className="font-sans font-semibold text-muted mb-1">
                Canonical B · <span className="font-mono font-normal tabular text-ink-2">{hashB.digest.slice(0, 20)}...</span>
              </div>
              <code className="font-mono text-ink break-words whitespace-pre-wrap">
                {canonicalB.replace(/([,:])/g, '$1\u200B')}
              </code>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
