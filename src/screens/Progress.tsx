import { useMemo } from 'react';
import { Award, ChevronRight, Trash2 } from 'lucide-react';
import { goalProgress } from '../services/goals/planner';
import { Bar as RBar, BarChart, CartesianGrid, Line, LineChart, PolarAngleAxis, PolarGrid, Radar, RadarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { SKILLS, PATHS, pathById } from '../data/paths';
import { useStore, skillProfile, firstSkills, socialIQ, streak } from '../state/store';
import { useNav } from '../state/nav';
import { recommendations } from '../lib/recommend';
import { SectionTitle } from '../components/ui';
import { ScenarioTile } from '../components/ScenarioCards';
import { addDays, cx, localDate } from '../lib/util';
import type { SessionRecord } from '../types';

// Validated two-series pair (passes CVD + contrast checks on ivory).
const NOW = '#E07F16';
const START = '#4AA3E0';

const tip = { contentStyle: { background: '#40190D', border: '1px solid #824322', borderRadius: 14, fontSize: 13, boxShadow: '0 8px 24px -12px rgba(30,21,36,.2)' }, labelStyle: { color: '#C2A692' }, itemStyle: { color: '#FFF6EE' } };

function achievements(sessions: SessionRecord[]) {
  const paths = new Set(sessions.map((s) => s.path));
  return [
    { id: 'first', name: 'First rehearsal', desc: 'Completed a practice conversation', got: sessions.length >= 1 },
    { id: 'rhythm', name: 'Steady rhythm', desc: 'Practised three days in a row', got: streak(sessions) >= 3 },
    { id: 'range', name: 'Range', desc: 'Practised in three different paths', got: paths.size >= 3 },
    { id: 'composed', name: 'Composed', desc: 'Scored 80+ on emotional regulation', got: sessions.some((s) => s.scores.regulation >= 80) },
    { id: 'stakes', name: 'Higher stakes', desc: 'Reached the outcome at Advanced or above', got: sessions.some((s) => s.outcome === 'resolved' && (s.difficulty === 'Advanced' || s.difficulty === 'Expert')) },
    { id: 'negotiator', name: 'Negotiator', desc: 'Moved the offer in “Negotiating your offer”', got: sessions.some((s) => s.scenarioId === 'salary-offer' && s.outcome !== 'stalled') },
  ];
}

export function Progress() {
  const { state, dispatch } = useStore();
  const realTalks = state.goals.flatMap((g) => g.steps).filter((x) => x.status === 'done').length;
  const { open } = useNav();
  const sessions = useMemo(() => [...state.sessions].sort((a, b) => a.ts - b.ts), [state.sessions]);
  const now = skillProfile(state);
  const start = firstSkills(state);
  const radar = SKILLS.map((s) => ({ skill: s.short, Now: now[s.key], Start: start?.[s.key] ?? now[s.key] }));
  const line = sessions.map((s, i) => ({ i: i + 1, label: new Date(s.ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), score: s.overall, title: s.title }));
  const days = Array.from({ length: 14 }, (_, i) => {
    const d = addDays(new Date(), i - 13);
    const k = localDate(d);
    return { k, label: d.toLocaleDateString('en-US', { weekday: 'narrow' }), date: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), minutes: sessions.filter((s) => s.date === k).reduce((a, b) => a + b.minutes, 0) };
  });
  const totalMin = sessions.reduce((a, b) => a + b.minutes, 0);
  const uniq = new Set(sessions.map((s) => s.scenarioId)).size;
  const ach = achievements(sessions);
  const hasSample = sessions.some((s) => s.sample);
  const iq = socialIQ(now);
  const gained = start ? iq - socialIQ(start) : 0;
  const top = start ? SKILLS.map((s) => ({ ...s, d: now[s.key] - start[s.key] })).sort((a, b) => b.d - a.d)[0] : null;

  if (!sessions.length) {
    return (
      <div className="px-5 pt-6">
        <h1 className="font-display text-[40px] leading-none text-ink">Progress</h1>
        <div className="mt-8 rounded-[28px] bg-ivory-50 p-6 text-center shadow-soft">
          <p className="font-display text-[26px] text-ink">Your growth will show up here.</p>
          <p className="mt-2 text-[15px] text-ink-mute">Complete a practice conversation to see your skill profile, trends and achievements.</p>
        </div>
        <div className="mt-6 grid gap-3">{recommendations(state, 2).map((s) => <ScenarioTile key={s.id} sc={s} wide />)}</div>
      </div>
    );
  }

  return (
    <div className="pb-8">
      <div className="px-5 pt-6">
        <h1 className="font-display text-[40px] leading-none text-ink">Progress</h1>
        <p className="mt-3 font-display text-[26px] leading-tight text-ink">
          {gained > 0 ? <>Your Social IQ is up {gained} points, led by {top!.label.toLowerCase()}.</> : <>Your Social IQ profile stands at {iq}.</>}
        </p>
        {hasSample && <p className="mt-2 text-[13px] text-ink-mute">Includes two weeks of sample history for the demo. <button className="text-plum underline" onClick={() => dispatch({ type: 'clearSample' })}>Remove sample data</button></p>}
      </div>

      <div className="mt-5 grid grid-cols-4 gap-2 px-5">
        {[[iq, 'Social IQ'], [sessions.length, 'Sessions'], [totalMin, 'Minutes'], [streak(sessions), 'Day streak']].map(([v, l]) => (
          <div key={l} className="rounded-2xl bg-ivory-50 px-2 py-3 text-center shadow-soft">
            <div className="font-display text-[28px] leading-none text-ink tnum">{v}</div>
            <div className="mt-1 text-[12px] text-ink-mute">{l}</div>
          </div>
        ))}
      </div>

      {state.goals.length > 0 && (
        <section className="mt-8 px-5" aria-labelledby="pg-goals">
          <SectionTitle action={<span className="text-[13px] text-ink-mute tnum">{realTalks} real conversation{realTalks === 1 ? '' : 's'} logged</span>}><span id="pg-goals">Goals</span></SectionTitle>
          <div className="space-y-2">
            {state.goals.map((g) => {
              const pr = goalProgress(g);
              return (
                <button key={g.id} onClick={() => open({ kind: 'goal', id: g.id })} className="flex w-full items-center gap-3 rounded-2xl bg-ivory-50 p-3 text-left shadow-soft">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-medium text-ink">{g.title}</span>
                    <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-white/10"><span className="block h-full rounded-full bg-gradient-to-r from-[#F06A00] to-[#FFB23D]" style={{ width: `${pr.pct}%` }} /></span>
                  </span>
                  <span className="text-[13px] text-ink-mute tnum">{pr.done}/{pr.total}{g.status !== 'active' && ` · ${g.status}`}</span>
                  <ChevronRight size={16} className="text-ink-mute" aria-hidden />
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-[13px] text-ink-faint">Rehearsals build the skill; the real conversations are what move a goal.</p>
        </section>
      )}

      <section className="mt-8 px-4" aria-labelledby="pg-radar">
        <div className="rounded-[28px] bg-ivory-50 p-4 shadow-soft">
          <div className="flex items-center justify-between px-1">
            <h2 id="pg-radar" className="font-display text-[24px] text-ink">Communication skills</h2>
            <div className="flex gap-3 text-[12px] text-ink-mute">
              <span className="inline-flex items-center gap-1.5"><span className="h-0.5 w-4" style={{ background: NOW }} />Now</span>
              {start && <span className="inline-flex items-center gap-1.5"><span className="h-0 w-4 border-t-2 border-dashed" style={{ borderColor: START }} />First sessions</span>}
            </div>
          </div>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radar} outerRadius="72%">
                <PolarGrid stroke="#824322" />
                <PolarAngleAxis dataKey="skill" tick={{ fill: '#EBD8C9', fontSize: 12 }} />
                {start && <Radar name="First sessions" dataKey="Start" stroke={START} strokeWidth={2} strokeDasharray="4 4" fill="none" />}
                <Radar name="Now" dataKey="Now" stroke={NOW} strokeWidth={2} fill={NOW} fillOpacity={0.12} dot={{ r: 3, fill: NOW }} />
                <Tooltip {...tip} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          <table className="sr-only"><caption>Skill scores</caption><thead><tr><th>Skill</th><th>Now</th><th>First sessions</th></tr></thead><tbody>{radar.map((r) => <tr key={r.skill}><td>{r.skill}</td><td>{r.Now}</td><td>{r.Start}</td></tr>)}</tbody></table>
          <p className="px-1 text-[12px] text-ink-faint">Average of your six most recent sessions vs your first three. Educational feedback, not a psychological assessment.</p>
        </div>
      </section>

      <section className="mt-4 px-4" aria-labelledby="pg-line">
        <div className="rounded-[28px] bg-ivory-50 p-4 shadow-soft">
          <h2 id="pg-line" className="px-1 font-display text-[24px] text-ink">Session scores over time</h2>
          <div className="mt-2 h-[180px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={line} margin={{ top: 10, right: 12, left: -24, bottom: 0 }}>
                <CartesianGrid stroke="#3A2318" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: '#C2A692', fontSize: 12 }} tickLine={false} axisLine={false} interval="preserveStartEnd" minTickGap={24} />
                <YAxis domain={[30, 100]} tick={{ fill: '#C2A692', fontSize: 12 }} tickLine={false} axisLine={false} ticks={[40, 60, 80, 100]} />
                <Tooltip {...tip} formatter={(v: number) => [v, 'Overall']} labelFormatter={(_, p) => (p?.[0]?.payload?.title ? `${p[0].payload.label} · ${p[0].payload.title}` : '')} />
                <Line type="monotone" dataKey="score" stroke={NOW} strokeWidth={2} dot={{ r: 4, fill: NOW, stroke: '#40190D', strokeWidth: 2 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section className="mt-4 px-4" aria-labelledby="pg-act">
        <div className="rounded-[28px] bg-ivory-50 p-4 shadow-soft">
          <div className="flex items-baseline justify-between px-1"><h2 id="pg-act" className="font-display text-[24px] text-ink">Practice, last 14 days</h2><span className="text-[13px] text-ink-mute tnum">{days.reduce((a, b) => a + b.minutes, 0)} min</span></div>
          <div className="mt-2 h-[140px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={days} margin={{ top: 8, right: 4, left: -28, bottom: 0 }}>
                <CartesianGrid stroke="#3A2318" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: '#C2A692', fontSize: 12 }} tickLine={false} axisLine={false} />
                <YAxis allowDecimals={false} tick={{ fill: '#C2A692', fontSize: 12 }} tickLine={false} axisLine={false} />
                <Tooltip {...tip} cursor={{ fill: '#3A2318' }} formatter={(v: number) => [`${v} min`, 'Practice']} labelFormatter={(_, p) => p?.[0]?.payload?.date ?? ''} />
                <RBar dataKey="minutes" fill={NOW} radius={[4, 4, 0, 0]} maxBarSize={14} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section className="mt-8 px-5" aria-labelledby="pg-paths">
        <SectionTitle><span id="pg-paths">By path</span></SectionTitle>
        <div className="space-y-2">
          {PATHS.map((p) => {
            const list = sessions.filter((s) => s.path === p.id);
            const best = list.length ? Math.max(...list.map((s) => s.overall)) : 0;
            return (
              <div key={p.id} className="grid grid-cols-[1fr_auto] items-center gap-3 py-1">
                <div><div className="text-[14px] text-ink">{p.name}</div><div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-ivory-300"><div className="h-full rounded-full" style={{ width: `${best}%`, background: p.ink }} /></div></div>
                <div className="w-20 text-right text-[13px] text-ink-mute tnum">{list.length ? `best ${best}` : 'not started'}</div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mt-8 px-5" aria-labelledby="pg-ach">
        <SectionTitle action={<span className="text-[13px] text-ink-mute tnum">{ach.filter((a) => a.got).length} of {ach.length}</span>}><span id="pg-ach">Milestones</span></SectionTitle>
        <div className="grid grid-cols-2 gap-2">
          {ach.map((a) => (
            <div key={a.id} className={cx('rounded-2xl p-3.5', a.got ? 'amber-card text-ivory' : 'border border-dashed border-line text-ink-mute')}>
              <Award size={18} className={a.got ? 'text-ivory/70' : 'text-ink-faint'} aria-hidden />
              <div className={cx('mt-2 text-[14px] font-medium', a.got ? 'text-ivory' : 'text-ink-soft')}>{a.name}</div>
              <div className={cx('text-[12px] leading-snug', a.got ? 'text-ivory/70' : 'text-ink-mute')}>{a.desc}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-8" aria-labelledby="pg-rec">
        <div className="px-5"><SectionTitle><span id="pg-rec">Suggested next</span></SectionTitle></div>
        <div className="snap-row flex gap-3 px-5 pb-2">{recommendations(state, 4).map((s) => <ScenarioTile key={s.id} sc={s} />)}</div>
      </section>

      <section className="mt-8 px-5" aria-labelledby="pg-hist">
        <SectionTitle action={<span className="text-[13px] text-ink-mute tnum">{uniq} scenarios</span>}><span id="pg-hist">Completed sessions</span></SectionTitle>
        <ul className="divide-y divide-line/70">
          {[...sessions].reverse().map((s) => (
            <li key={s.id} className="flex items-center gap-3 py-3">
              <button className="flex flex-1 items-center gap-3 text-left" onClick={() => open({ kind: 'history', id: s.id })}>
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full font-display text-[18px] tnum" style={{ background: pathById(s.path).tone, color: pathById(s.path).ink }}>{s.overall}</span>
                <span className="flex-1"><span className="block text-[15px] text-ink">{s.title}</span><span className="block text-[13px] text-ink-mute">{new Date(s.ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} · {s.difficulty}{s.sample ? ' · sample' : ''}</span></span>
              </button>
              <button aria-label={`Delete session ${s.title}`} onClick={() => dispatch({ type: 'delete', id: s.id })} className="grid h-10 w-10 place-items-center rounded-full text-ink-faint hover:bg-ivory-200 hover:text-clay-500"><Trash2 size={16} /></button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
