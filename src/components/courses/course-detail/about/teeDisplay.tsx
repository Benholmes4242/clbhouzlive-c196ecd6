/**
 * Brief 208 §9 — one way for a tee list to show a tee's name. The surface
 * that knows the course (and club) provides the names once; every tee row,
 * pill and title under it shows teeDisplayName through useTeeDisplay, and
 * keeps keying on the stored tee_label. No provider: the stored label shows.
 */
import React, { createContext, useContext, useMemo } from 'react';
import { teeDisplayName } from './teesRules';

const TeeNamesContext = createContext<ReadonlyArray<string | null | undefined>>([]);

export function TeeNamesProvider({ names, children }: { names: ReadonlyArray<string | null | undefined>; children: React.ReactNode }) {
  const key = names.map((n) => n ?? '').join('\u0001');
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const value = useMemo(() => names, [key]);
  return <TeeNamesContext.Provider value={value}>{children}</TeeNamesContext.Provider>;
}

export function useTeeDisplay(): (label: string) => string {
  const names = useContext(TeeNamesContext);
  return useMemo(() => (label: string) => teeDisplayName(label, names), [names]);
}
