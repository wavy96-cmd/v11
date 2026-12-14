import { useEffect, useRef, useState, type RefObject } from 'react';

export interface UseViewportLazyLoadOptions {
  /** When false, immediately marks as visible (eager load). Default: true */
  enabled?: boolean;
  /** Optional scroll container element ref (e.g. scrollable DM contact list) */
  rootRef?: RefObject<Element | null>;
  /** Preload margin around viewport / scroll container. Default: '140px 0px' */
  rootMargin?: string;
  /**
   * When true, sets isVisible back to false when scrolled outside rootMargin
   * so decoded <img> bitmaps are released in long lists. Default: true
   */
  unloadWhenOffscreen?: boolean;
}

/**
 * Shared IntersectionObserver-based lazy loading hook for avatars and feed media.
 * Prevents IndexedDB blob hydration and <img> bitmap decoding for off-screen items
 * in long DM contact lists and MXH feeds.
 */
export function useViewportLazyLoad<T extends Element = HTMLDivElement>(
  options?: UseViewportLazyLoadOptions,
): {
  targetRef: RefObject<T | null>;
  isVisible: boolean;
} {
  const enabled = options?.enabled !== false;
  const rootRef = options?.rootRef;
  const rootMargin = options?.rootMargin ?? '140px 0px';
  const unloadWhenOffscreen = options?.unloadWhenOffscreen !== false;

  const targetRef = useRef<T | null>(null);
  const [isVisible, setIsVisible] = useState<boolean>(() => {
    if (!enabled) return true;
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
      return true;
    }
    return false;
  });

  useEffect(() => {
    if (!enabled) {
      setIsVisible(true);
      return;
    }

    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    const node = targetRef.current;
    if (!node) return;

    const rootEl = rootRef?.current ?? null;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) {
          setIsVisible(true);
          if (!unloadWhenOffscreen) {
            observer.unobserve(node);
          }
        } else if (unloadWhenOffscreen) {
          setIsVisible(false);
        }
      },
      {
        root: rootEl,
        rootMargin,
        threshold: 0.01,
      },
    );

    observer.observe(node);
    return () => {
      observer.disconnect();
    };
  }, [enabled, rootRef, rootMargin, unloadWhenOffscreen]);

  return { targetRef, isVisible };
}
