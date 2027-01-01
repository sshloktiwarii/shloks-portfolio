import { describe, expect, it } from 'vitest';
import {
  MAX_AST_BYTES,
  canonicalizeJsonInput,
  parsePipeValue,
  sortJsonAst,
} from '@/lib/ast';
import {
  TRACE_ARC_RATIOS,
  activeNodeIndexFromProgress,
  computeCriticalAngleDeg,
  traceBoundary,
  validateContactField,
} from '@/lib/validation';

describe('JSON AST canonicalization', () => {
  it('collapses reordered keys and whitespace into identical output', () => {
    const a = canonicalizeJsonInput('{ "b": 1, "a": { "d": 2, "c": 3 } }');
    const b = canonicalizeJsonInput('{"a":{"c":3,"d":2},"b":1}');
    expect(a.error).toBeNull();
    expect(b.error).toBeNull();
    expect(a.canonical).toBe(b.canonical);
  });

  it('rejects nesting deeper than 32 levels', () => {
    let nested: unknown = 'leaf';
    for (let i = 0; i < 36; i += 1) {
      nested = { child: nested };
    }
    expect(() => sortJsonAst(nested)).toThrow(/32/);
  });

  it('rejects payloads exceeding byte cap', () => {
    const oversized = JSON.stringify({ data: 'x'.repeat(MAX_AST_BYTES + 10) });
    const res = canonicalizeJsonInput(oversized);
    expect(res.error).toMatch(/128 KB/);
  });

  it('parses valid JSON strings and returns raw strings unchanged', () => {
    expect(parsePipeValue('{"ok":true}')).toEqual({ ok: true });
    expect(parsePipeValue('plain text')).toBe('plain text');
  });
});

describe('Contact validation', () => {
  it('rejects empty/malformed/oversized fields and accepts valid input', () => {
    expect(validateContactField('name', '')).not.toBe('');
    expect(validateContactField('email', 'bad-email')).not.toBe('');
    expect(validateContactField('email', 'eng@team.org')).toBe('');
    expect(validateContactField('message', 'a'.repeat(1700))).toMatch(/1600/);
    expect(validateContactField('message', 'Interested in discussing AI systems.')).toBe('');
  });
});

describe('Optical Snell & TIR physics (n1=1.48, n2=1.45)', () => {
  it('computes critical angle near 78.4 degrees', () => {
    const thetaC = computeCriticalAngleDeg(1.48, 1.45);
    expect(thetaC).toBeGreaterThan(78.3);
    expect(thetaC).toBeLessThan(78.5);
  });

  it('reports TIR above critical angle and refraction below', () => {
    expect(traceBoundary(82, 1.48, 1.45).tir).toBe(true);
    const leaked = traceBoundary(60, 1.48, 1.45);
    expect(leaked.tir).toBe(false);
    expect(leaked.transmittedDeg).not.toBeNull();
  });
});

describe('SVG signal trace exact arc-length mapping', () => {
  it('is strictly monotonic from 0 to 1 for all 8 nodes', () => {
    expect(TRACE_ARC_RATIOS.length).toBe(8);
    expect(TRACE_ARC_RATIOS[0]).toBe(0);
    expect(TRACE_ARC_RATIOS[7]).toBeCloseTo(1, 5);
    for (let i = 1; i < TRACE_ARC_RATIOS.length; i += 1) {
      expect(TRACE_ARC_RATIOS[i]!).toBeGreaterThan(TRACE_ARC_RATIOS[i - 1]!);
    }
  });

  it('snaps to the exact node index at each arc ratio and never activates early', () => {
    TRACE_ARC_RATIOS.forEach((ratio, idx) => {
      expect(activeNodeIndexFromProgress(ratio)).toBe(idx);
    });
    // Midpoint between Node 03 and Node 04 must keep Node 03 (idx 2) active until cursor reaches Node 04.
    const r2 = TRACE_ARC_RATIOS[2]!;
    const r3 = TRACE_ARC_RATIOS[3]!;
    expect(activeNodeIndexFromProgress((r2 + r3) / 2)).toBe(2);
    expect(activeNodeIndexFromProgress(r3 - 0.02)).toBe(2);
  });
});
