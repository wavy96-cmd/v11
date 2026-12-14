import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

export interface VirtualListProps<T> {
  items: readonly T[];
  getItemKey: (item: T, index: number) => string;
  estimateItemHeight: (item: T, index: number) => number;
  renderItem: (item: T, index: number) => React.ReactNode;
  /** 'container' virtualizes inside a scrollable div; 'window' virtualizes against viewport scroll */
  scrollMode?: 'container' | 'window';
  /** Vertical gap in pixels between items */
  gap?: number;
  /** Extra buffer in pixels rendered above and below the viewport */
  overscanPx?: number;
  /** Fallback viewport height before first measurement */
  fallbackViewportHeight?: number;
  /** Optional external ref synced to the container element (useful for IntersectionObserver roots) */
  scrollContainerRef?: React.MutableRefObject<HTMLDivElement | null>;
  /** Container className (for 'container' mode, include max-h-* and overflow-y-auto) */
  className?: string;
  /** Optional content rendered directly after the virtualized list inside the scroll area */
  footer?: React.ReactNode;
  /** Whenever this key changes (in container mode), scrolls cleanly to the bottom */
  autoScrollToBottomKey?: string | number;
  /** Optional aria-label for the list */
  ariaLabel?: string;
}

interface MeasuredItemProps {
  itemKey: string;
  onMeasure: (key: string, height: number) => void;
  children: React.ReactNode;
}

const MeasuredVirtualRow: React.FC<MeasuredItemProps> = React.memo(
  ({ itemKey, onMeasure, children }) => {
    const rowRef = useRef<HTMLDivElement | null>(null);

    useLayoutEffect(() => {
      const node = rowRef.current;
      if (!node) return;

      const report = () => {
        const h = node.getBoundingClientRect().height;
        if (h > 0) {
          onMeasure(itemKey, Math.round(h));
        }
      };

      report();

      if (typeof ResizeObserver === 'undefined') return;
      const ro = new ResizeObserver(() => {
        report();
      });
      ro.observe(node);
      return () => {
        ro.disconnect();
      };
    }, [itemKey, onMeasure]);

    return (
      <div
        ref={rowRef}
        data-virtual-key={itemKey}
      >
        {children}
      </div>
    );
  },
);

MeasuredVirtualRow.displayName = 'MeasuredVirtualRow';

function findStartIndex(offsets: number[], count: number, targetY: number): number {
  let lo = 0;
  let hi = Math.max(0, count - 1);
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (offsets[mid + 1] <= targetY) {
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }
  return lo;
}

function findEndIndex(offsets: number[], count: number, targetY: number): number {
  let lo = 0;
  let hi = Math.max(0, count - 1);
  while (lo < hi) {
    const mid = (lo + hi + 1) >>> 1;
    if (offsets[mid] <= targetY) {
      lo = mid;
    } else {
      hi = mid - 1;
    }
  }
  return lo;
}

/**
 * Lightweight dynamic-height virtual scrolling list optimized for low-end mobile devices.
 * Uses exact top/bottom padding spacers + ResizeObserver measurement so visible items flow
 * naturally without overlapping when heights expand (images, comments, inline panels).
 */
export function VirtualList<T>({
  items,
  getItemKey,
  estimateItemHeight,
  renderItem,
  scrollMode = 'container',
  gap = 8,
  overscanPx = 280,
  fallbackViewportHeight = 460,
  scrollContainerRef,
  className = '',
  footer,
  autoScrollToBottomKey,
  ariaLabel,
}: VirtualListProps<T>) {
  const internalRef = useRef<HTMLDivElement | null>(null);
  const heightsRef = useRef<Map<string, number>>(new Map());
  const pendingMeasureRafRef = useRef<number | null>(null);
  const scrollRafRef = useRef<number | null>(null);

  const [measureVersion, setMeasureVersion] = useState(0);
  const [viewportWindow, setViewportWindow] = useState<{
    start: number;
    end: number;
  }>({
    start: 0,
    end: fallbackViewportHeight,
  });

  const setContainerNode = useCallback(
    (node: HTMLDivElement | null) => {
      internalRef.current = node;
      if (scrollContainerRef) {
        scrollContainerRef.current = node;
      }
    },
    [scrollContainerRef],
  );

  // Prune stale measured height entries when list shrinks or changes significantly
  useEffect(() => {
    const map = heightsRef.current;
    if (map.size <= items.length + 120) return;
    const activeKeys = new Set<string>();
    for (let i = 0; i < items.length; i += 1) {
      activeKeys.add(getItemKey(items[i], i));
    }
    for (const key of map.keys()) {
      if (!activeKeys.has(key)) {
        map.delete(key);
      }
    }
  }, [items, getItemKey]);

  const handleMeasure = useCallback((key: string, height: number) => {
    const prev = heightsRef.current.get(key);
    if (prev !== undefined && Math.abs(prev - height) <= 1) return;
    heightsRef.current.set(key, height);
    if (pendingMeasureRafRef.current === null) {
      pendingMeasureRafRef.current = window.requestAnimationFrame(() => {
        pendingMeasureRafRef.current = null;
        setMeasureVersion((v) => v + 1);
      });
    }
  }, []);

  useEffect(() => {
    return () => {
      if (pendingMeasureRafRef.current !== null) {
        window.cancelAnimationFrame(pendingMeasureRafRef.current);
      }
      if (scrollRafRef.current !== null) {
        window.cancelAnimationFrame(scrollRafRef.current);
      }
    };
  }, []);

  const syncViewportWindow = useCallback(() => {
    const node = internalRef.current;
    if (!node) return;

    let nextStart = 0;
    let nextEnd = fallbackViewportHeight;

    if (scrollMode === 'container') {
      const top = node.scrollTop;
      const height = node.clientHeight || fallbackViewportHeight;
      nextStart = Math.max(0, top);
      nextEnd = nextStart + height;
    } else {
      const rect = node.getBoundingClientRect();
      const winH = window.innerHeight || fallbackViewportHeight;
      nextStart = Math.max(0, -rect.top);
      nextEnd = Math.max(0, winH - rect.top);
    }

    setViewportWindow((prev) => {
      if (
        Math.abs(prev.start - nextStart) < 12 &&
        Math.abs(prev.end - nextEnd) < 12
      ) {
        return prev;
      }
      return { start: nextStart, end: nextEnd };
    });
  }, [scrollMode, fallbackViewportHeight]);

  useEffect(() => {
    const scheduleSync = () => {
      if (scrollRafRef.current !== null) return;
      scrollRafRef.current = window.requestAnimationFrame(() => {
        scrollRafRef.current = null;
        syncViewportWindow();
      });
    };

    syncViewportWindow();

    if (scrollMode === 'container') {
      const node = internalRef.current;
      if (!node) return;
      node.addEventListener('scroll', scheduleSync, { passive: true });
      window.addEventListener('resize', scheduleSync, { passive: true });
      let ro: ResizeObserver | null = null;
      if (typeof ResizeObserver !== 'undefined') {
        ro = new ResizeObserver(scheduleSync);
        ro.observe(node);
      }
      return () => {
        node.removeEventListener('scroll', scheduleSync);
        window.removeEventListener('resize', scheduleSync);
        ro?.disconnect();
      };
    }

    window.addEventListener('scroll', scheduleSync, { passive: true });
    window.addEventListener('resize', scheduleSync, { passive: true });
    return () => {
      window.removeEventListener('scroll', scheduleSync);
      window.removeEventListener('resize', scheduleSync);
    };
  }, [scrollMode, syncViewportWindow]);

  useEffect(() => {
    syncViewportWindow();
  }, [items.length, syncViewportWindow]);

  // Auto-scroll to bottom for chat threads when new messages arrive or thread switches
  const lastAutoScrollKeyRef = useRef<string | number | undefined>(undefined);
  useEffect(() => {
    if (scrollMode !== 'container') return;
    if (autoScrollToBottomKey === undefined) return;
    if (lastAutoScrollKeyRef.current === autoScrollToBottomKey) return;
    lastAutoScrollKeyRef.current = autoScrollToBottomKey;

    let raf2: number | null = null;
    const raf1 = window.requestAnimationFrame(() => {
      const node = internalRef.current;
      if (!node) return;
      node.scrollTop = node.scrollHeight;
      syncViewportWindow();
      raf2 = window.requestAnimationFrame(() => {
        const el = internalRef.current;
        if (!el) return;
        el.scrollTop = el.scrollHeight;
        syncViewportWindow();
      });
    });
    return () => {
      window.cancelAnimationFrame(raf1);
      if (raf2 !== null) window.cancelAnimationFrame(raf2);
    };
  }, [scrollMode, autoScrollToBottomKey, syncViewportWindow]);

  const { keys, offsets, totalHeight } = useMemo(() => {
    void measureVersion;
    const count = items.length;
    const nextKeys = new Array<string>(count);
    const nextOffsets = new Array<number>(count + 1);
    nextOffsets[0] = 0;

    for (let i = 0; i < count; i += 1) {
      const item = items[i];
      const key = getItemKey(item, i);
      nextKeys[i] = key;
      const measured = heightsRef.current.get(key);
      const h =
        typeof measured === 'number' && measured > 0
          ? measured
          : Math.max(24, estimateItemHeight(item, i));
      nextOffsets[i + 1] = nextOffsets[i] + h + gap;
    }

    const total = count > 0 ? Math.max(0, nextOffsets[count] - gap) : 0;
    return {
      keys: nextKeys,
      offsets: nextOffsets,
      totalHeight: total,
    };
  }, [items, getItemKey, estimateItemHeight, gap, measureVersion]);

  const count = items.length;
  const paddedStart = Math.max(0, viewportWindow.start - overscanPx);
  const paddedEnd = viewportWindow.end + overscanPx;

  let startIndex = 0;
  let endIndex = count - 1;
  if (count > 0) {
    startIndex = findStartIndex(offsets, count, paddedStart);
    endIndex = findEndIndex(offsets, count, paddedEnd);
    if (endIndex < startIndex) {
      endIndex = startIndex;
    }
  }

  const topPadding = count > 0 ? offsets[startIndex] : 0;
  const bottomPadding =
    count > 0 ? Math.max(0, offsets[count] - offsets[endIndex + 1]) : 0;

  const visibleSlice: React.ReactNode[] = [];
  for (let i = startIndex; i <= endIndex && i < count; i += 1) {
    const item = items[i];
    const key = keys[i];
    visibleSlice.push(
      <MeasuredVirtualRow key={key} itemKey={key} onMeasure={handleMeasure}>
        {renderItem(item, i)}
      </MeasuredVirtualRow>,
    );
  }

  return (
    <div
      ref={setContainerNode}
      aria-label={ariaLabel}
      className={className}
      style={
        scrollMode === 'container'
          ? { WebkitOverflowScrolling: 'touch' }
          : undefined
      }
    >
      <div
        style={{
          paddingTop: topPadding > 0 ? `${topPadding}px` : undefined,
          paddingBottom: bottomPadding > 0 ? `${bottomPadding}px` : undefined,
          minHeight: totalHeight > 0 ? `${totalHeight}px` : undefined,
          display: 'flex',
          flexDirection: 'column',
          gap: `${gap}px`,
        }}
      >
        {visibleSlice}
      </div>
      {footer}
    </div>
  );
}
