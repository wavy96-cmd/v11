import { useEffect, useRef } from 'react';

/**
 * Smoothly scrolls the active tab button (marked with `data-active="true"`)
 * into the horizontal center of a scrollable `.mobile-h-tabs` strip whenever
 * `activeKey` changes, without disrupting vertical scroll (`block: 'nearest'`).
 */
export function useScrollActiveTabIntoView(activeKey: string | number | null | undefined) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const activeEl = container.querySelector<HTMLElement>('[data-active="true"]');
    if (!activeEl || typeof activeEl.scrollIntoView !== 'function') return;
    const raf = window.requestAnimationFrame(() => {
      try {
        activeEl.scrollIntoView({
          behavior: 'smooth',
          inline: 'center',
          block: 'nearest',
        });
      } catch {
        // Fallback for older mobile WebViews that do not support options object
        activeEl.scrollIntoView(false);
      }
    });
    return () => window.cancelAnimationFrame(raf);
  }, [activeKey]);

  return containerRef;
}
