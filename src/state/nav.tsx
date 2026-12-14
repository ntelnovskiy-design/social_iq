import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Difficulty, PathId, SessionRecord } from '../types';
import type { SessionFeedback } from '../services/ai/types';

export type Tab = 'today' | 'goals' | 'practice' | 'progress' | 'profile';
export type Overlay =
  | { kind: 'scenario'; id: string; goalId?: string; stepId?: string }
  | { kind: 'studio'; id: string; difficulty: Difficulty; mode: 'text' | 'voice'; goalId?: string; stepId?: string }
  | { kind: 'results'; session: SessionRecord; feedback: SessionFeedback }
  | { kind: 'paywall'; reason?: string }
  | { kind: 'coach' }
  | { kind: 'path'; id: PathId }
  | { kind: 'history'; id: string }
  | { kind: 'library' }
  | { kind: 'goalSetup'; title?: string }
  | { kind: 'goal'; id: string }
  | { kind: 'board'; goalId: string }
  | { kind: 'mentors'; goalId?: string }
  | { kind: 'mentorChat'; mentorId: string; goalId?: string }
  | { kind: 'workStyle' };

interface Nav {
  tab: Tab;
  stack: Overlay[];
  go: (t: Tab) => void;
  open: (o: Overlay) => void;
  replace: (o: Overlay) => void;
  back: () => void;
  closeAll: () => void;
}
const NavCtx = createContext<Nav | null>(null);
const TABS: Tab[] = ['today', 'goals', 'practice', 'progress', 'profile'];
const fromHash = (): Tab => {
  const h = location.hash.slice(1) as Tab;
  return TABS.includes(h) ? h : 'today';
};

export function NavProvider({ children }: { children: ReactNode }) {
  const [tab, setTab] = useState<Tab>(fromHash);
  const [stack, setStack] = useState<Overlay[]>([]);
  useEffect(() => {
    const f = () => { setTab(fromHash()); setStack([]); };
    window.addEventListener('hashchange', f);
    return () => window.removeEventListener('hashchange', f);
  }, []);
  const go = useCallback((t: Tab) => {
    setStack([]);
    setTab(t);
    try { history.replaceState(null, '', `#${t}`); } catch { /* sandboxed */ }
  }, []);
  const open = useCallback((o: Overlay) => setStack((s) => [...s, o]), []);
  const replace = useCallback((o: Overlay) => setStack((s) => [...s.slice(0, -1), o]), []);
  const back = useCallback(() => setStack((s) => s.slice(0, -1)), []);
  const closeAll = useCallback(() => setStack([]), []);
  const value = useMemo(() => ({ tab, stack, go, open, replace, back, closeAll }), [tab, stack, go, open, replace, back, closeAll]);
  return <NavCtx.Provider value={value}>{children}</NavCtx.Provider>;
}

export function useNav() {
  const c = useContext(NavCtx);
  if (!c) throw new Error('NavProvider missing');
  return c;
}
