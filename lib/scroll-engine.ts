// Event-driven scroll & reveal utilities — zero idle rAF loop, zero body MutationObserver.

export const clamp = (v: number, min = 0, max = 1): number =>
  Math.min(max, Math.max(min, v));

export const range = (v: number, a: number, b: number): number =>
  clamp((v - a) / Math.max(1e-6, b - a));

export const easeOutCubic = (t: number): number => 1 - (1 - t) ** 3;

export function pinProgress(el: HTMLElement): { p: number; rect: DOMRect; vh: number } {
  const rect = el.getBoundingClientRect();
  const vh = window.innerHeight || 1;
  return { p: clamp(-rect.top / Math.max(1, rect.height - vh)), rect, vh };
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Event-driven stage driver: coalesces passive scroll/resize events into at most
 * one requestAnimationFrame callback per frame and stays completely idle between scrolls.
 */
export function drive(
  stageEl: HTMLElement,
  fn: (p: number, rect: DOMRect, vh: number) => void
): () => void {
  let rafId = 0;
  let lastP = -1;

  const flush = (force: boolean) => {
    rafId = 0;
    if (typeof document !== 'undefined' && document.hidden && !force) return;
    const { p, rect, vh } = pinProgress(stageEl);
    if (force || Math.abs(p - lastP) > 0.0005) {
      lastP = p;
      fn(p, rect, vh);
    }
  };

  const schedule = (force = false) => {
    if (rafId) return;
    rafId = window.requestAnimationFrame(() => flush(force));
  };

  let lastWidth = typeof window !== 'undefined' ? window.innerWidth : 0;
  const isTouch =
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(pointer: coarse)').matches);

  const onScroll = () => schedule(false);
  // Ignore URL-bar height-only resizes on phones so scroll progress never jumps.
  const onResize = () => {
    const nextWidth = window.innerWidth;
    if (isTouch && nextWidth === lastWidth) return;
    lastWidth = nextWidth;
    schedule(true);
  };
  const onOrientation = () => {
    lastWidth = window.innerWidth;
    schedule(true);
  };
  const onVisibility = () => {
    if (!document.hidden) schedule(true);
  };

  flush(true);
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });
  window.addEventListener('orientationchange', onOrientation, { passive: true });
  document.addEventListener('visibilitychange', onVisibility);

  return () => {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('orientationchange', onOrientation);
    document.removeEventListener('visibilitychange', onVisibility);
  };
}

/** Progressively reveals [data-reveal] nodes once scrolled into view. Zero MutationObserver. */
export function watchReveals(root: HTMLElement | Document = document): () => void {
  const showAll = () => {
    root.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => el.classList.add('is-in'));
  };

  if (
    typeof window === 'undefined' ||
    !('IntersectionObserver' in window) ||
    prefersReducedMotion()
  ) {
    showAll();
    return () => {};
  }

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -6% 0px' }
  );

  root.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-in)').forEach((el) => io.observe(el));

  // Failsafe so no block can stay hidden if observer callback lags.
  const failsafe = window.setTimeout(showAll, 1400);

  return () => {
    window.clearTimeout(failsafe);
    io.disconnect();
  };
}
