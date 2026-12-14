import { useEffect, useState } from 'react';
import {
  ensureObjectUrlForSource,
  getCachedObjectUrl,
  isMediaRef,
  subscribeMediaCache,
  type ManagedMediaKind,
} from '../utils/mediaMemoryManager';

interface UseResolvedMediaUrlOptions {
  keyHint: string;
  pageIndex: number | null;
  kind: ManagedMediaKind;
  enabled?: boolean;
}

interface UseResolvedMediaUrlResult {
  resolvedUrl: string;
  isLoading: boolean;
}

/**
 * Resolves `idb-media://`, `data:image/...`, or direct URLs into a renderable URL
 * backed by managed revocable Object URLs. Automatically avoids loading when
 * `enabled` is false (e.g. off-screen or > 10 pages away from `currentPage`) and
 * reloads seamlessly when the user returns near the page.
 */
export function useResolvedMediaUrl(
  source: string | undefined,
  options: UseResolvedMediaUrlOptions,
): UseResolvedMediaUrlResult {
  const { keyHint, pageIndex, kind, enabled = true } = options;
  const trimmed = (source || '').trim();

  const needsManagedCache = Boolean(
    enabled &&
      trimmed &&
      (isMediaRef(trimmed) || trimmed.startsWith('data:image/')),
  );

  const computeSyncUrl = (): string => {
    if (!enabled || !trimmed) return '';
    if (!needsManagedCache) {
      return trimmed;
    }
    return getCachedObjectUrl(trimmed, keyHint) || '';
  };

  const [resolvedUrl, setResolvedUrl] = useState<string>(computeSyncUrl);
  const [isLoading, setIsLoading] = useState<boolean>(
    () => Boolean(needsManagedCache && !computeSyncUrl()),
  );
  const [cacheTick, setCacheTick] = useState(0);

  useEffect(() => {
    if (!needsManagedCache) return;
    return subscribeMediaCache(() => {
      setCacheTick((t) => t + 1);
    });
  }, [needsManagedCache]);

  useEffect(() => {
    let cancelled = false;

    if (!enabled || !trimmed) {
      setResolvedUrl((prev) => (prev === '' ? prev : ''));
      setIsLoading((prev) => (prev ? false : prev));
      return;
    }

    if (!needsManagedCache) {
      setResolvedUrl((prev) => (prev === trimmed ? prev : trimmed));
      setIsLoading((prev) => (prev ? false : prev));
      return;
    }

    const cached = getCachedObjectUrl(trimmed, keyHint);
    if (cached) {
      setResolvedUrl((prev) => (prev === cached ? prev : cached));
      setIsLoading((prev) => (prev ? false : prev));
      return;
    }

    setIsLoading((prev) => (prev ? prev : true));
    void ensureObjectUrlForSource(trimmed, {
      keyHint,
      pageIndex,
      kind,
    }).then((url) => {
      if (cancelled) return;
      setResolvedUrl((prev) => (prev === url ? prev : url));
      setIsLoading((prev) => (prev ? false : prev));
    });

    return () => {
      cancelled = true;
    };
  }, [trimmed, keyHint, pageIndex, kind, enabled, needsManagedCache, cacheTick]);

  return { resolvedUrl, isLoading };
}
