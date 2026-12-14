import { Clock, ChevronRight } from 'lucide-react';
import type { Scenario } from '../types';
import { charById } from '../data/characters';
import { pathById } from '../data/paths';
import { Avatar } from './Avatar';
import { TierTag } from './ui';
import { canAccess, useStore } from '../state/store';
import { useNav } from '../state/nav';

export function DifficultyDots({ level }: { level: Scenario['difficulty'] }) {
  const n = { Beginner: 1, Intermediate: 2, Advanced: 3, Expert: 4 }[level];
  return (
    <span className="inline-flex items-center gap-1.5 text-[13px] text-ink-mute">
      <span className="flex gap-0.5" aria-hidden>{[0, 1, 2, 3].map((i) => <span key={i} className={`h-1.5 w-1.5 rounded-full ${i < n ? 'bg-plum' : 'bg-line'}`} />)}</span>
      {level}
    </span>
  );
}

export function ScenarioRow({ sc }: { sc: Scenario }) {
  const { state } = useStore();
  const { open } = useNav();
  const ch = charById(sc.characterId);
  const path = pathById(sc.path);
  const locked = !canAccess(sc.tier, state.tier);
  const done = state.sessions.some((s) => s.scenarioId === sc.id && !s.sample);
  return (
    <button onClick={() => open({ kind: 'scenario', id: sc.id })} className="group flex w-full items-center gap-4 rounded-2xl py-3 text-left transition hover:bg-ivory-200/60">
      <div className="relative">
        <Avatar spec={ch.avatar} size={56} />
        {done && <span className="absolute -bottom-0.5 -right-0.5 grid h-5 w-5 place-items-center rounded-full bg-sage-700 text-[11px] text-white ring-2 ring-ivory" aria-label="Completed">✓</span>}
      </div>
      <div className="min-w-0 flex-1">
        <div className="mb-0.5 flex items-center gap-2 text-[12px] font-medium" style={{ color: path.ink }}>{path.short}{locked && sc.tier !== 'free' && <TierTag tier={sc.tier as 'premium' | 'elite'} />}</div>
        <div className="truncate text-[16px] font-medium text-ink">{sc.title}</div>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-3 text-[13px] text-ink-mute">
          <DifficultyDots level={sc.difficulty} />
          <span className="inline-flex items-center gap-1"><Clock size={12} aria-hidden /> {sc.minutes} min</span>
        </div>
      </div>
      <ChevronRight size={18} className="text-ink-faint transition group-hover:translate-x-0.5" aria-hidden />
    </button>
  );
}

export function ScenarioTile({ sc, wide }: { sc: Scenario; wide?: boolean }) {
  const { state } = useStore();
  const { open } = useNav();
  const ch = charById(sc.characterId);
  const path = pathById(sc.path);
  const locked = !canAccess(sc.tier, state.tier);
  return (
    <button onClick={() => open({ kind: 'scenario', id: sc.id })} className={`flex shrink-0 flex-col rounded-xl3 p-4 text-left transition hover:-translate-y-0.5 ${wide ? 'w-full' : 'w-[232px]'}`} style={{ background: path.tone }}>
      <div className="flex items-start justify-between">
        <Avatar spec={ch.avatar} size={44} ring />
        {locked && sc.tier !== 'free' ? <TierTag tier={sc.tier as 'premium' | 'elite'} /> : <span className="text-[12px] font-medium" style={{ color: path.ink }}>{sc.minutes} min</span>}
      </div>
      <div className="mt-6 text-[12px] font-medium" style={{ color: path.ink }}>{sc.skill}</div>
      <div className="mt-0.5 font-display text-[23px] leading-[1.08] text-ink">{sc.title}</div>
      <div className="mt-3 text-[13px] text-ink-soft">with {ch.name.split(' ')[0]} · {sc.difficulty}</div>
    </button>
  );
}
