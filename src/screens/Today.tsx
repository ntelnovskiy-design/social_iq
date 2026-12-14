import { ArrowRight, BarChart3, Bell, Check, MessageSquareQuote, Play, Star, Target, Zap } from 'lucide-react';
import { Logo, Portrait } from '../components/Portrait';
import { activeGoals, useStore, streak, weekDays, skillProfile, socialIQ, firstSkills } from '../state/store';
import { useNav } from '../state/nav';
import { dailyChallenge, recommendations, weeklyPlan, weakestSkill } from '../lib/recommend';
import { charById, COACH, nextUpImage } from '../data/characters';
import { PATHS, SKILLS, pathById } from '../data/paths';
import { SCENARIOS } from '../data/scenarios';
import { Bar, Button, SectionTitle } from '../components/ui';
import { ScenarioTile } from '../components/ScenarioCards';
import { cx, localDate } from '../lib/util';
import { goalProgress, nextStep } from '../services/goals/planner';
import { useStartGoal } from './Goals';

export function Today() {
  const { state } = useStore();
  const { open, go } = useNav();
  const p = state.profile;
  const h = new Date().getHours();
  const greet = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
  const ch = dailyChallenge(state);
  const char = charById(ch.characterId);
  const doneToday = state.sessions.some((s) => s.scenarioId === ch.id && s.date === localDate());
  const st = streak(state.sessions);
  const week = weekDays(state.sessions);
  const weekMin = week.reduce((a, b) => a + b.minutes, 0);
  const plan = weeklyPlan(state);
  const prof = skillProfile(state);
  const first = firstSkills(state);
  const weak = weakestSkill(state);
  const strongest = SKILLS.map((s) => s.key).sort((a, b) => (first ? prof[b] - first[b] - (prof[a] - first[a]) : prof[b] - prof[a]))[0];
  const recs = recommendations(state, 5);
  const goal = activeGoals(state)[0];
  const gp = goal && goalProgress(goal);
  const gnx = goal && nextStep(goal);
  const startGoal = useStartGoal();
  const goals = (p.goals.length ? p.goals : PATHS.slice(0, 2).map((x) => x.id)).map(pathById);

  return (
    <div className="pb-8">
      {/* Hero */}
      <section className="relative" aria-labelledby="hero-title">
        <Portrait ch={COACH} className="absolute right-0 top-0 h-[400px] w-[78%]" />
        <div className="relative z-10 flex items-center gap-2 px-5 pt-5">
          <Logo />
          <span className="flex-1 font-display text-[20px] text-ink">Social IQ</span>
          <button onClick={() => go('profile')} aria-label="Notification settings" className="grid h-11 w-11 place-items-center rounded-full text-ink hover:bg-white/10"><Bell size={20} /></button>
          <button onClick={() => go('profile')} aria-label="Profile" className="amber-card grid h-11 w-11 place-items-center rounded-full font-display text-[18px] text-ivory ring-2 ring-ivory">{(p.name || '?')[0].toUpperCase()}</button>
        </div>
        <div className="relative z-10 px-5 pt-[236px]">
          <div className="text-[14px] font-medium text-plum">{greet}, {p.name}</div>
          <h1 id="hero-title" className="mt-2 max-w-[300px] font-display text-[44px] leading-[0.98] text-ink">Master every conversation.</h1>
          <div className="mt-6 grid grid-cols-3 gap-2">
            {[{ I: Zap, v: st, l: 'day streak' }, { I: BarChart3, v: state.sessions.length, l: 'sessions' }, { I: Star, v: socialIQ(prof), l: 'Social IQ' }].map(({ I, v, l }) => (
              <button key={l} onClick={() => go('progress')} className="flex items-center gap-2 text-left">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-plum/15 text-plum ring-1 ring-plum/30"><I size={18} fill={I === BarChart3 ? "none" : "currentColor"} aria-hidden /></span>
                <span className="leading-tight"><span className="block font-display text-[19px] text-ink tnum">{v}</span><span className="block text-[12px] text-ink-mute">{l}</span></span>
              </button>
            ))}
          </div>
          {goal ? (
            <button onClick={() => open({ kind: 'goal', id: goal.id })} className="amber-card mt-6 block w-full rounded-[26px] p-5 text-left text-ivory shadow-lift">
              <span className="flex items-center justify-between text-[13px] font-medium text-ivory/75"><span>Your goal · {gp!.done} of {gp!.total} conversations</span><Target size={16} aria-hidden /></span>
              <span className="mt-1 block text-[20px] font-semibold leading-tight">{goal.title}</span>
              <span className="mt-3 block h-1.5 overflow-hidden rounded-full bg-ivory/20"><span className="block h-full rounded-full bg-ivory" style={{ width: `${gp!.pct}%` }} /></span>
              {gnx ? (
                <span className="mt-4 flex items-center gap-3 rounded-2xl bg-ivory px-4 py-3 text-ink">
                  <span className="flex-1"><span className="block text-[12px] text-ink-mute">{gnx.status === 'planned' ? 'Rehearse next' : gnx.status === 'rehearsed' ? 'Ready for the real one' : 'How did it go?'}</span><span className="block text-[15px] font-semibold leading-tight">{gnx.title}</span></span>
                  <ArrowRight size={18} aria-hidden />
                </span>
              ) : <span className="mt-3 block text-[14px] text-ivory/80">Every conversation is done. Close the loop on this goal.</span>}
            </button>
          ) : (
            <Button size="lg" className="mt-6 w-full" onClick={startGoal}><Target size={18} /> Set your first goal</Button>
          )}
          <button onClick={() => open({ kind: 'scenario', id: ch.id })} className="glass mt-3 flex w-full items-center gap-4 rounded-[24px] border border-white/10 p-2 pr-4 text-left">
            <img src={nextUpImage} alt="" className="h-[64px] w-[84px] shrink-0 rounded-[18px] object-cover" />
            <span className="min-w-0 flex-1"><span className="block text-[12px] text-ink-mute">Today’s 5-minute challenge{doneToday ? ' · done' : ''}</span><span className="block truncate text-[16px] font-semibold leading-tight text-ink">{ch.title}</span><span className="block text-[12px] text-ink-mute">with {char.name.split(' ')[0]} · {ch.minutes} min</span></span>
            <Play size={18} className="text-plum" fill="currentColor" aria-hidden />
          </button>
        </div>
      </section>

      {/* Week */}
      <section className="mt-8 px-5" aria-labelledby="wk-title">
        <SectionTitle action={<span className="text-[13px] text-ink-mute tnum">{weekMin} min this week</span>}><span id="wk-title">This week</span></SectionTitle>
        <div className="grid grid-cols-7 gap-1.5">
          {week.map((d) => (
            <div key={d.key} className="flex flex-col items-center gap-1.5">
              <div className={cx('grid h-11 w-full place-items-center rounded-2xl text-[13px] tnum transition', d.count ? 'bg-sage-700 text-white' : d.isToday ? 'border-2 border-dashed border-plum-300 text-plum' : d.future ? 'bg-ivory-200/50 text-ink-faint' : 'bg-ivory-200 text-ink-faint')} aria-label={`${d.long}: ${d.count} sessions, ${d.minutes} minutes`}>
                {d.count ? <Check size={16} /> : d.isToday ? '·' : ''}
              </div>
              <span className={cx('text-[12px]', d.isToday ? 'font-medium text-plum' : 'text-ink-mute')}>{d.label}</span>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[14px] text-ink-mute">{st >= 2 ? `${st} days in a row. Consistency matters more than length.` : 'Five minutes a day builds the skill faster than an hour once a week.'}</p>
      </section>

      {/* Weekly plan */}
      <section className="mt-8 px-5" aria-labelledby="plan-title">
        <SectionTitle action={<span className="text-[13px] text-ink-mute tnum">{plan.filter((x) => x.done).length} of {plan.length} done</span>}><span id="plan-title">Your training plan</span></SectionTitle>
        <ol className="relative space-y-1">
          {plan.map((x, i) => (
            <li key={x.sc.id + i}>
              <button onClick={() => open({ kind: 'scenario', id: x.sc.id })} className={cx('flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition hover:bg-ivory-200/60', x.isToday && 'bg-ivory-50 shadow-soft')}>
                <span className={cx('w-9 text-[13px] tnum', x.isToday ? 'font-medium text-plum' : 'text-ink-mute')}>{x.day}</span>
                <span className={cx('grid h-7 w-7 shrink-0 place-items-center rounded-full border text-[12px]', x.done ? 'border-sage-700 bg-sage-700 text-white' : 'border-line text-ink-faint')}>{x.done ? <Check size={14} /> : i + 1}</span>
                <span className="flex-1"><span className="block text-[15px] font-medium text-ink">{x.sc.title}</span><span className="block text-[13px] text-ink-mute">{x.sc.skill} · {x.sc.difficulty}</span></span>
              </button>
            </li>
          ))}
        </ol>
      </section>

      {/* Skill profile */}
      <section className="mt-8 px-4">
        <button onClick={() => go('progress')} className="w-full rounded-[28px] bg-ivory-50 p-5 text-left shadow-soft">
          <div className="flex items-end justify-between">
            <div>
              <div className="text-[13px] text-ink-mute">Social IQ skill profile</div>
              <div className="mt-1 flex items-baseline gap-2"><span className="font-display text-[52px] text-plum leading-none text-ink tnum">{socialIQ(prof)}</span>{first && <span className="text-[14px] text-sage-700 tnum">+{Math.max(0, socialIQ(prof) - socialIQ(first))} since you started</span>}</div>
            </div>
            <ArrowRight size={18} className="mb-2 text-ink-faint" aria-hidden />
          </div>
          <div className="mt-4 space-y-3">
            {SKILLS.map((s) => (
              <div key={s.key} className="grid grid-cols-[96px_1fr_28px] items-center gap-3">
                <span className={cx('text-[13px]', s.key === weak ? 'font-medium text-clay-500' : 'text-ink-soft')}>{s.short}</span>
                <Bar value={prof[s.key]} color={s.key === weak ? '#FF7A59' : '#FFA51F'} />
                <span className="text-right text-[13px] text-ink-mute tnum">{prof[s.key]}</span>
              </div>
            ))}
          </div>
          <p className="mt-4 border-t border-line pt-3 text-[14px] leading-relaxed text-ink-soft">
            <span className="font-medium text-ink">This week’s insight: </span>
            {first ? `${SKILLS.find((s) => s.key === strongest)!.label} has grown the most since you began. ` : ''}
            {SKILLS.find((s) => s.key === weak)!.label} is your next edge. Today’s plan leans into it.
          </p>
          <p className="mt-2 text-[12px] text-ink-faint">Educational feedback from simulated sessions, not a psychological assessment.</p>
        </button>
      </section>

      {/* Continue learning */}
      <section className="mt-8 px-5" aria-labelledby="cl-title">
        <SectionTitle action={<button className="text-[14px] text-plum" onClick={() => open({ kind: 'library' })}>All paths</button>}><span id="cl-title">Continue learning</span></SectionTitle>
        <div className="space-y-2">
          {goals.map((g) => {
            const list = SCENARIOS.filter((s) => s.path === g.id);
            const done = new Set(state.sessions.filter((s) => s.path === g.id).map((s) => s.scenarioId)).size;
            return (
              <button key={g.id} onClick={() => open({ kind: 'path', id: g.id })} className="flex w-full items-center gap-4 rounded-2xl p-3 text-left transition hover:bg-ivory-200/60">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl font-display text-[22px]" style={{ background: g.tone, color: g.ink }}>{g.name[0]}</span>
                <span className="flex-1">
                  <span className="flex justify-between text-[15px] font-medium text-ink"><span>{g.name}</span><span className="text-[13px] font-normal text-ink-mute tnum">{done}/{list.length}</span></span>
                  <span className="mt-2 block"><Bar value={(done / list.length) * 100} color={g.ink} height={5} /></span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Recommended */}
      <section className="mt-8" aria-labelledby="rec-title">
        <div className="px-5"><SectionTitle><span id="rec-title">Recommended for you</span></SectionTitle></div>
        <div className="snap-row flex gap-3 px-5 pb-2" style={{ scrollPaddingLeft: 20 }}>
          {recs.map((sc) => <ScenarioTile key={sc.id} sc={sc} />)}
        </div>
      </section>

      {/* Coach */}
      <section className="mt-8 px-4">
        <button onClick={() => open({ kind: 'coach' })} className="flex w-full items-center gap-4 rounded-[28px] bg-sage-100 p-5 text-left transition hover:bg-sage-300/50">
          <MessageSquareQuote size={28} className="shrink-0 text-sage-700" aria-hidden />
          <span className="flex-1"><span className="block font-display text-[24px] leading-tight text-ink">A real conversation coming up?</span><span className="mt-1 block text-[14px] text-ink-soft">Describe it or paste a message thread. Get readings, replies and a rehearsal.</span></span>
          <ArrowRight size={18} className="text-sage-700" aria-hidden />
        </button>
      </section>
    </div>
  );
}
