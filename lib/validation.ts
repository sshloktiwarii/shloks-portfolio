// Pure validation, optical physics (n1=1.48, n2=1.45), and exact SVG trace arc-length helpers.

export const CONTACT_MAX_NAME = 120;
export const CONTACT_MAX_EMAIL = 160;
export const CONTACT_MAX_MESSAGE = 1600;

export function validateContactField(
  field: 'name' | 'email' | 'message',
  raw: string
): string {
  const trimmed = raw.trim();
  if (field === 'name') {
    if (!trimmed) return 'Add your name or team so I know who reached out.';
    if (trimmed.length > CONTACT_MAX_NAME) return `Keep name under ${CONTACT_MAX_NAME} characters.`;
  }
  if (field === 'email') {
    if (!trimmed) return 'Add a return email address.';
    if (trimmed.length > CONTACT_MAX_EMAIL) return `Keep email under ${CONTACT_MAX_EMAIL} characters.`;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      return 'Use a valid email format like name@company.com.';
    }
  }
  if (field === 'message') {
    if (!trimmed) return 'Include a brief note about the role or project.';
    if (trimmed.length > CONTACT_MAX_MESSAGE) {
      return `Keep message under ${CONTACT_MAX_MESSAGE} characters so mail clients do not truncate it.`;
    }
  }
  return '';
}

export const OPTICAL_N_CORE = 1.48;
export const OPTICAL_N_CLAD = 1.45;

export function computeCriticalAngleDeg(n1 = OPTICAL_N_CORE, n2 = OPTICAL_N_CLAD): number {
  if (n2 >= n1 || n1 <= 0 || n2 <= 0) return 90;
  return (Math.asin(n2 / n1) * 180) / Math.PI;
}

export function traceBoundary(
  incidenceFromNormalDeg: number,
  n1 = OPTICAL_N_CORE,
  n2 = OPTICAL_N_CLAD
): { tir: boolean; criticalAngleDeg: number; transmittedDeg: number | null; sinThetaT: number } {
  const criticalAngleDeg = computeCriticalAngleDeg(n1, n2);
  const clamped = Math.max(0, Math.min(89.9, incidenceFromNormalDeg));
  const sinI = Math.sin((clamped * Math.PI) / 180);
  const sinThetaT = (n1 / n2) * sinI;
  if (sinThetaT >= 1.0) {
    return { tir: true, criticalAngleDeg, transmittedDeg: null, sinThetaT };
  }
  const transmittedDeg = (Math.asin(sinThetaT) * 180) / Math.PI;
  return { tir: false, criticalAngleDeg, transmittedDeg, sinThetaT };
}

/**
 * Exact cumulative arc-length ratios for V4's 8-node orthogonal drafting circuit
 * computed directly from geometry so cursor position and active node never desync.
 */
export const TRACE_POINTS: readonly { x: number; y: number }[] = [
  { x: 48, y: 58 },   // 0: VouchProxy
  { x: 224, y: 58 },  // 1: SemCache
  { x: 400, y: 58 },  // 2: AgentVault
  { x: 576, y: 58 },  // 3: Sentinel-AI
  { x: 576, y: 196 }, // 4: VerciLumn
  { x: 400, y: 196 }, // 5: WebGL2 Lab
  { x: 224, y: 196 }, // 6: Horizon
  { x: 48, y: 196 },  // 7: SIH 2026 PWA
];

export const TRACE_PATH_D = TRACE_POINTS.map(
  (pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`
).join(' ');

export function computeArcRatios(points: readonly { x: number; y: number }[]): number[] {
  const cumulative: number[] = [0];
  for (let i = 1; i < points.length; i += 1) {
    const prev = points[i - 1];
    const curr = points[i];
    if (!prev || !curr) continue;
    const len = Math.hypot(curr.x - prev.x, curr.y - prev.y);
    cumulative.push((cumulative[i - 1] ?? 0) + len);
  }
  const total = cumulative[cumulative.length - 1] || 1;
  return cumulative.map((d) => d / total);
}

export const TRACE_ARC_RATIOS = computeArcRatios(TRACE_POINTS);

/** Activate node i only after the cursor physically reaches its arc ratio (never early at midpoint). */
export function activeNodeIndexFromProgress(
  progress: number,
  ratios: readonly number[] = TRACE_ARC_RATIOS
): number {
  const p = Math.max(0, Math.min(1, progress));
  const epsilon = 0.002;
  let reached = 0;
  for (let i = 0; i < ratios.length; i += 1) {
    const r = ratios[i] ?? 0;
    if (p + epsilon >= r) reached = i;
  }
  return reached;
}
