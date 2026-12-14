import { ArrowRight, Dices, Library, MessageSquareQuote, Mic, Play } from 'lucide-react';
import { useNav } from '../state/nav';
import { sessionsLeftToday, useStore } from '../state/store';
import { dailyChallenge, recommendations } from '../lib/recommend';
import { SCENARIOS } from '../data/scenarios';
import { charById } from '../data/characters';
import { pathById } from '../data/paths';
import { Avatar } from '../components/Avatar';
import { Button, SectionTitle, SimBadge } from '../components/ui';
import { ScenarioRow } from '../components/ScenarioCards';
import { canAccess } from '../state/store';

export function Practice() {
  const { state } = useStore();
  const { open } = useNav();
  const last = [...state.sessions].sort((a, b) => b.ts - a.ts)[0];
  const lastSc = last && SCENARIOS.find((s) => s.id === last.scenarioId);
  const pool = SCENARIOS.filter((s) => canAccess(s.tier, state.tier));
  const rec = recommendations(state, 1)[0];
  const daily = dailyChallenge(state);
  const left = sessionsLeftToday(state);

  return (
    <div className="pb-8">
      <div className="px-5 pt-6">
        <h1 className="font-display text-[40px] leading-none text-ink">Practice Studio</h1>
        <p className="mt-2 text-[15px] text-ink-mute">Rehearse with characters who react to how you speak.</p>
        <div className="mt-3 flex items-center justify-between gap-2"><SimBadge>Prototype: characters are simulated, not a live AI</SimBadge>
          <button onClick={() => open({ kind: 'library' })} className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3 text-[14px] font-medium text-plum ring-1 ring-plum/40"><Library size={15} aria-hidden /> Library</button>
        </div>
      </div>

      <section className="mt-6 px-4">
        <div className="rounded-[30px] amber-card p-5 text-ivory shadow-lift">
          <div className="flex -space-x-3">{['marcus', 'priya', 'sofia', 'theo', 'eleanor'].map((c) => <Avatar key={c} spec={charById(c).avatar} size={46} ring />)}</div>
          <h2 className="mt-5 font-display text-[30px] leading-[1.05]">Up next: {rec.title}</h2>
          <p className="mt-2 text-[14px] text-ivory/75">{rec.skill} with {charById(rec.characterId).name}. Chosen for your goals and the skill you’re building.</p>
          <Button className="mt-5 w-full !bg-ivory !text-ink !shadow-none" onClick={() => open({ kind: 'scenario', id: rec.id })}><Play size={16} fill="currentColor" /> Set up session</Button>
          {state.tier === 'free' && <p className="mt-2 text-center text-[12px] text-ivory/60 tnum">{left} of 3 free simulations left today, plus your daily challenge</p>}
        </div>
      </section>

      <section className="mt-4 grid grid-cols-2 gap-3 px-4">
        <button onClick={() => open({ kind: 'scenario', id: daily.id })} className="rounded-[24px] bg-lavender-100 p-4 text-left">
          <Play size={20} className="text-plum" aria-hidden />
          <div className="mt-6 text-[15px] font-medium text-ink">Daily challenge</div>
          <div className="text-[13px] text-ink-mute">{daily.title}</div>
        </button>
        <button onClick={() => { const s = pool[Math.floor(Math.random() * pool.length)]; open({ kind: 'scenario', id: s.id }); }} className="rounded-[24px] bg-sage-100 p-4 text-left">
          <Dices size={20} className="text-sage-700" aria-hidden />
          <div className="mt-6 text-[15px] font-medium text-ink">Surprise me</div>
          <div className="text-[13px] text-ink-mute">A random scenario you can access</div>
        </button>
        <button onClick={() => open({ kind: 'coach' })} className="rounded-[24px] bg-ivory-50 p-4 text-left shadow-soft">
          <MessageSquareQuote size={20} className="text-plum" aria-hidden />
          <div className="mt-6 text-[15px] font-medium text-ink">AI Coach</div>
          <div className="text-[13px] text-ink-mute">Analyse a real situation</div>
        </button>
        <button onClick={() => (state.tier === 'free' ? open({ kind: 'paywall', reason: 'Voice practice is included with Premium and Elite.' }) : open({ kind: 'scenario', id: rec.id }))} className="rounded-[24px] bg-ivory-50 p-4 text-left shadow-soft">
          <Mic size={20} className="text-plum" aria-hidden />
          <div className="mt-6 text-[15px] font-medium text-ink">Voice session</div>
          <div className="text-[13px] text-ink-mute">{state.tier === 'free' ? 'Premium' : 'Speak your replies'}</div>
        </button>
      </section>

      {lastSc && (
        <section className="mt-8 px-5">
          <SectionTitle>Pick up where you left off</SectionTitle>
          <button onClick={() => open({ kind: 'scenario', id: lastSc.id })} className="flex w-full items-center gap-4 rounded-[22px] bg-ivory-50 p-4 text-left shadow-soft">
            <Avatar spec={charById(lastSc.characterId).avatar} size={52} />
            <span className="flex-1"><span className="block text-[12px] font-medium" style={{ color: pathById(lastSc.path).ink }}>Last score {last.overall} · {last.difficulty}</span><span className="block text-[16px] font-medium text-ink">{lastSc.title}</span><span className="block text-[13px] text-ink-mute">Try again to beat your score</span></span>
            <ArrowRight size={18} className="text-ink-faint" aria-hidden />
          </button>
        </section>
      )}

      {state.customScenarios.length > 0 && (
        <section className="mt-8 px-5">
          <SectionTitle>Your situations</SectionTitle>
          <div className="divide-y divide-line/70">{state.customScenarios.map((s) => <ScenarioRow key={s.id} sc={s} />)}</div>
        </section>
      )}

      <section className="mt-8 px-5">
        <SectionTitle>How a session works</SectionTitle>
        <ol className="space-y-3">
          {['Read the situation and your objective', 'Talk with the character, by text or voice', 'They adapt to your tone: firm, soft or heated', 'Get scores, coaching and better phrasings', 'Retry, or raise the difficulty'].map((t, i) => (
            <li key={t} className="flex items-center gap-3 text-[15px] text-ink"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-plum-50 text-[13px] font-medium text-plum">{i + 1}</span>{t}</li>
          ))}
        </ol>
      </section>
    </div>
  );
}
