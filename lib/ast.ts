// Pure, testable JSON AST canonicalization and hashing helpers (extracted from client component).

export const MAX_AST_DEPTH = 32;
export const MAX_AST_BYTES = 128 * 1024;

export function sortJsonAst(value: unknown, depth = 0): unknown {
  if (depth > MAX_AST_DEPTH) {
    throw new Error(`JSON nesting exceeds ${MAX_AST_DEPTH} levels.`);
  }
  if (Array.isArray(value)) {
    return value.map((item) => sortJsonAst(item, depth + 1));
  }
  if (value !== null && typeof value === 'object') {
    const record = value as Record<string, unknown>;
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(record).sort()) {
      sorted[key] = sortJsonAst(record[key], depth + 1);
    }
    return sorted;
  }
  return value;
}

export function canonicalizeJsonInput(raw: string): { canonical: string; error: string | null } {
  if (raw.length > MAX_AST_BYTES) {
    return {
      canonical: '',
      error: `Input exceeds ${MAX_AST_BYTES / 1024} KB limit for browser inspection.`,
    };
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    return { canonical: JSON.stringify(sortJsonAst(parsed)), error: null };
  } catch (err) {
    return {
      canonical: '',
      error: err instanceof Error ? err.message : 'Invalid JSON syntax.',
    };
  }
}

export interface HashResult {
  digest: string;
  algorithm: 'SHA-256' | 'FNV-1a-32 (non-crypto fallback)';
}

export async function digestText(text: string): Promise<HashResult> {
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const encoded = new TextEncoder().encode(text);
    const buffer = await window.crypto.subtle.digest('SHA-256', encoded);
    const digest = Array.from(new Uint8Array(buffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    return { digest, algorithm: 'SHA-256' };
  }
  let h1 = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    h1 ^= text.charCodeAt(i);
    h1 = Math.imul(h1, 0x01000193);
  }
  return {
    digest: (h1 >>> 0).toString(16).padStart(8, '0'),
    algorithm: 'FNV-1a-32 (non-crypto fallback)',
  };
}

export function parsePipeValue(raw: string): unknown {
  const trimmed = raw.trim();
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    try {
      return JSON.parse(trimmed) as unknown;
    } catch {
      return raw;
    }
  }
  return raw;
}
