import { useCallback, useRef } from 'react';
import type React from 'react';

export interface HorizontalDragScrollResult<T extends HTMLElement = HTMLDivElement> {
  ref: React.RefObject<T | null>;
  onWheel: React.WheelEventHandler<T>;
  onMouseDown: React.MouseEventHandler<T>;
  onClickCapture: React.MouseEventHandler<T>;
}

/**
 * Enables buttery horizontal scrolling for any `.mobile-h-tabs` rail on BOTH:
 * - Touch devices (native touch-pan-x momentum scrolling)
 * - Desktop mice (vertical mouse-wheel translates smoothly to scrollLeft + click-drag to scroll)
 * Prevents accidental button clicks immediately after dragging (> 6px movement).
 */
export function useHorizontalDragScroll<
  T extends HTMLElement = HTMLDivElement,
>(externalRef?: React.RefObject<T | null>): HorizontalDragScrollResult<T> {
  const internalRef = useRef<T | null>(null);
  const ref = externalRef || internalRef;
  const didDragRef = useRef(false);

  const onWheel = useCallback<React.WheelEventHandler<T>>(
    (e) => {
      const el = ref.current;
      if (!el) return;
      const canScrollX = el.scrollWidth - el.clientWidth > 2;
      if (!canScrollX) return;
      // Translate vertical wheel scroll into horizontal scroll when user hovers over the rail
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && e.deltaY !== 0) {
        const prevLeft = el.scrollLeft;
        el.scrollLeft += e.deltaY;
        if (el.scrollLeft !== prevLeft) {
          e.preventDefault();
        }
      }
    },
    [ref],
  );

  const onMouseDown = useCallback<React.MouseEventHandler<T>>(
    (e) => {
      // Primary button only; let native touch events handle mobile
      if (e.button !== 0) return;
      const el = ref.current;
      if (!el || el.scrollWidth - el.clientWidth <= 2) return;

      const startX = e.clientX;
      const startScrollLeft = el.scrollLeft;
      didDragRef.current = false;

      const handleMouseMove = (moveEvent: MouseEvent) => {
        const dx = moveEvent.clientX - startX;
        if (Math.abs(dx) > 6) {
          didDragRef.current = true;
          el.scrollLeft = startScrollLeft - dx;
        }
      };

      const handleMouseUp = () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
        if (didDragRef.current) {
          window.setTimeout(() => {
            didDragRef.current = false;
          }, 40);
        }
      };

      window.addEventListener('mousemove', handleMouseMove, { passive: true });
      window.addEventListener('mouseup', handleMouseUp, { once: true });
    },
    [ref],
  );

  const onClickCapture = useCallback<React.MouseEventHandler<T>>((e) => {
    if (didDragRef.current) {
      e.preventDefault();
      e.stopPropagation();
      didDragRef.current = false;
    }
  }, []);

  return { ref, onWheel, onMouseDown, onClickCapture };
}
