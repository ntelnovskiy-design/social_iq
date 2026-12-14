import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { PATHS, pathById } from '../data/paths';
import { SCENARIOS, DIFFICULTIES } from '../data/scenarios';
import type { Difficulty, PathId } from '../types';
import { Chip, Header, SectionTitle } from '../components/ui';
import { ScenarioRow, ScenarioTile } from '../components/ScenarioCards';
import { useNav } from '../state/nav';
import { canAccess, useStore } from '../state/store';
import { recommendations } from '../lib/recommend';

export function Explore({ overlay }: { overlay?: boolean } = {}) {
  const { state } = useStore();
  const { open, back } = useNav();
  const [q, setQ] = useState('');
  const [path, setPath] = useState<PathId | 'all'>('all');
  const [diff, setDiff] = useState<Difficulty | 'all'>('all');
  const [len, setLen] = useState<'any' | 'short' | 'long'>('any');
  const [mine, setMine] = useState(false);

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    return SCENARIOS.filter((s) =>
      (path === 'all' || s.path === path) && (diff === 'all' || s.difficulty === diff) &&
      (len === 'any' || (len === 'short' ? s.minutes <= 5 : s.minutes > 5)) && (!mine || canAccess(s.tier, state.tier)) &&
      (!term || [s.title, s.skill, s.situation, pathById(s.path).name].join(' ').toLowerCase().includes(term)));
  }, [q, path, diff, len, mine, state.tier]);
  const filtering = q || path !== 'all' || diff !== 'all' || len !== 'any' || mine;
  const recs = recommendations(state, 4);

  return (
    <div className={overlay ? 'h-full overflow-y-auto bg-ivory pb-8' : 'pb-8'}>
      {overlay && <Header onBack={back} />}
      <div className={overlay ? 'px-5' : 'px-5 pt-6'}>
        <h1 className="font-display text-[40px] leading-none text-ink">Scenario library</h1>
        <p className="mt-2 text-[15px] text-ink-mute">{SCENARIOS.length} real-life scenarios across six paths</p>
        <div className="relative mt-5">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-faint" aria-hidden />
          <label htmlFor="ex-search" className="sr-only">Search scenarios</label>
          <input id="ex-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search: salary, say no, small talk…" className="h-12 w-full rounded-full border border-line bg-ivory-50 pl-11 pr-11 text-[16px] text-ink outline-none placeholder:text-ink-faint focus:border-plum" />
          {q && <button aria-label="Clear search" onClick={() => setQ('')} className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-ink-mute hover:bg-ivory-200"><X size={16} /></button>}
        </div>
      </div>
      <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto px-5">
        <Chip active={path === 'all'} onClick={() => setPath('all')}>All paths</Chip>
        {PATHS.map((p) => <Chip key={p.id} active={path === p.id} onClick={() => setPath(path === p.id ? 'all' : p.id)}>{p.short}</Chip>)}
      </div>
      <div className="no-scrollbar mt-2 flex gap-2 overflow-x-auto px-5">
        {DIFFICULTIES.map((d) => <Chip key={d} active={diff === d} onClick={() => setDiff(diff === d ? 'all' : d)}>{d}</Chip>)}
        <Chip active={len === 'short'} onClick={() => setLen(len === 'short' ? 'any' : 'short')}>5 min or less</Chip>
        <Chip active={len === 'long'} onClick={() => setLen(len === 'long' ? 'any' : 'long')}>Deeper sessions</Chip>
        <Chip active={mine} onClick={() => setMine(!mine)}>In my plan</Chip>
      </div>

      {!filtering && (
        <>
          <section className="mt-8 px-5" aria-labelledby="paths-title">
            <SectionTitle><span id="paths-title">Learning paths</span></SectionTitle>
            <div className="grid grid-cols-2 gap-3">
              {PATHS.map((p) => (
                <button key={p.id} onClick={() => open({ kind: 'path', id: p.id })} className="flex min-h-[132px] flex-col justify-between rounded-[24px] p-4 text-left transition hover:-translate-y-0.5" style={{ background: p.tone }}>
                  <span className="font-display text-[40px] leading-none" style={{ color: p.ink }}>{p.name[0]}</span>
                  <span><span className="block text-[15px] font-medium leading-tight text-ink">{p.name}</span><span className="mt-0.5 block text-[12px] text-ink-mute">{SCENARIOS.filter((s) => s.path === p.id).length} scenarios</span></span>
                </button>
              ))}
            </div>
          </section>
          <section className="mt-8" aria-labelledby="ex-rec">
            <div className="px-5"><SectionTitle><span id="ex-rec">Picked for your goals</span></SectionTitle></div>
            <div className="snap-row flex gap-3 px-5 pb-2">{recs.map((s) => <ScenarioTile key={s.id} sc={s} />)}</div>
          </section>
        </>
      )}

      <section className="mt-8 px-5" aria-labelledby="lib-title" aria-live="polite">
        <SectionTitle action={<span className="text-[13px] text-ink-mute tnum">{list.length} shown</span>}><span id="lib-title">{filtering ? 'Results' : 'Scenario library'}</span></SectionTitle>
        {list.length ? <div className="divide-y divide-line/70">{list.map((s) => <ScenarioRow key={s.id} sc={s} />)}</div> : (
          <div className="rounded-2xl bg-ivory-50 p-6 text-center text-[15px] text-ink-mute">No scenarios match. Try fewer filters, or describe your situation to the <button className="text-plum underline" onClick={() => open({ kind: 'coach' })}>AI coach</button>.</div>
        )}
      </section>
    </div>
  );
}

export function PathDetail({ id }: { id: PathId }) {
  const { back } = useNav();
  const { state } = useStore();
  const p = pathById(id);
  const list = SCENARIOS.filter((s) => s.path === id);
  const done = new Set(state.sessions.filter((s) => s.path === id).map((s) => s.scenarioId)).size;
  return (
    <div className="min-h-full bg-ivory pb-10">
      <div style={{ background: p.tone }}>
        <Header onBack={back} />
        <div className="px-5 pb-7 pt-2">
          <div className="font-display text-[64px] leading-none" style={{ color: p.ink }}>{p.name[0]}</div>
          <h1 className="mt-2 font-display text-[38px] leading-[1.03] text-ink">{p.name}</h1>
          <p className="mt-2 text-[15px] text-ink-soft">{p.blurb}</p>
          <div className="mt-4 flex flex-wrap gap-1.5">{p.topics.map((t) => <span key={t} className="rounded-full bg-ivory-50/70 px-3 py-1 text-[13px] text-ink-soft">{t}</span>)}</div>
          <p className="mt-4 text-[13px] text-ink-mute tnum">{done} of {list.length} scenarios practised</p>
        </div>
      </div>
      <div className="px-5 pt-4">
        <p className="mb-2 text-[14px] text-ink-mute">Scenarios are ordered from foundational to high-stakes.</p>
        <div className="divide-y divide-line/70">{[...list].sort((a, b) => DIFFICULTIES.indexOf(a.difficulty) - DIFFICULTIES.indexOf(b.difficulty)).map((s) => <ScenarioRow key={s.id} sc={s} />)}</div>
      </div>
    </div>
  );
}
