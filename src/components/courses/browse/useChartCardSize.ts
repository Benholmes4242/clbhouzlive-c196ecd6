import { useLayoutEffect, useState } from 'react';
import { chartCardSize } from './clbhouzTenRules';

export type ChartCardSize = ReturnType<typeof chartCardSize>;
/** Before anything is measured: the Ten's own starting point (the document width). */
export const initialChartCardSize = (): ChartCardSize => chartCardSize(document.documentElement.clientWidth);

/**
 * Brief 206: the played rails and their shell take the clbhouz Ten's card size,
 * measured the way ClbhouzTenSection measures: a ResizeObserver on the section
 * itself, never the viewport. A hidden section (width 0, behind PageLoadGate)
 * keeps the last good size, exactly as the Ten does.
 */
export function useChartCardSize<T extends HTMLElement>(): [(element: T | null) => void, ChartCardSize] {
  const [element, setElement] = useState<T | null>(null);
  const [size, setSize] = useState<ChartCardSize>(initialChartCardSize);
  useLayoutEffect(() => {
    if (!element) return;
    const measure = () => {
      const width = element.getBoundingClientRect().width;
      if (width <= 32) return;
      const next = chartCardSize(width);
      setSize((prev) => (prev.width === next.width && prev.height === next.height ? prev : next));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [element]);
  return [setElement, size];
}
