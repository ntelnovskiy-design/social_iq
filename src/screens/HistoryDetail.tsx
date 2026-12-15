import { Header, Bar, Button } from '../components/ui';
import { useNav } from '../state/nav';
import { useStore, extraScenarios } from '../state/store';
import { SKILLS } from '../data/paths';
import { charById } from '../data/characters';
import { scenarioById } from '../data/scenarios';

export function HistoryDetail({ id }: { id: string }) {
  const { state, dispatch } = useStore();
  const { back, open } = useNav();
  const s = state.sessions.find((x) => x.id === id);
  if (!s) return <div className="h-full bg-ivory"><Header onBack={back} /><p className="p-6 text-ink-mute">This session was deleted.</p></div>;
  const sc = scenarioById(s.scenarioId, extraScenarios(state));
  const ch = sc ? charById(sc.characterId) : null;
  return (
    <div className="h-full overflow-y-auto bg-ivory pb-10">
      <Header onBack={back} title={new Date(s.ts).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })} />
      <div className="px-5">
        <h1 className="font-display text-[34px] leading-tight text-ink">{s.title}</h1>
        <p className="text-[14px] text-ink-mute">{s.difficulty} · {s.minutes} min · overall {s.overall}{s.sample ? ' · sample data' : ''}</p>
        <div className="mt-5 space-y-3">{SKILLS.map((k) => <div key={k.key}><div className="mb-1 flex justify-between text-[14px]"><span className="text-ink">{k.label}</span><span className="tnum text-ink-mute">{s.scores[k.key]}</span></div><Bar value={s.scores[k.key]} /></div>)}</div>
        <h2 className="mt-7 font-display text-[24px] text-ink">Transcript</h2>
        {s.transcript?.length ? (
          <div className="mt-2 space-y-2 text-[14px] leading-relaxed">{s.transcript.map((m) => <p key={m.id} className={m.from === 'system' ? 'italic text-ink-mute' : 'text-ink'}><span className="font-medium text-plum">{m.from === 'user' ? 'You' : m.from === 'character' ? ch?.name.split(' ')[0] : 'Scene'}: </span>{m.text}</p>)}</div>
        ) : <p className="mt-2 text-[14px] text-ink-mute">No transcript saved for this session.</p>}
        <div className="mt-8 space-y-2">
          {sc && <Button size="lg" className="w-full" onClick={() => open({ kind: 'scenario', id: sc.id })}>Practise again</Button>}
          <Button variant="ghost" className="w-full !text-clay-500" onClick={() => { dispatch({ type: 'delete', id: s.id }); back(); }}>Delete this session</Button>
        </div>
      </div>
    </div>
  );
}
