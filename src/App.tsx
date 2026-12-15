import { MessagesSquare, Sun, Target, TrendingUp, User } from 'lucide-react';
import { StoreProvider, useStore } from './state/store';
import { NavProvider, useNav, type Overlay, type Tab } from './state/nav';
import { Onboarding } from './screens/Onboarding';
import { Today } from './screens/Today';
import { Explore, PathDetail } from './screens/Explore';
import { Practice } from './screens/Practice';
import { Progress } from './screens/Progress';
import { Profile } from './screens/Profile';
import { Goals } from './screens/Goals';
import { GoalDetail } from './screens/GoalDetail';
import { GoalSetup } from './screens/GoalSetup';
import { Board } from './screens/Board';
import { MentorChat, Mentors } from './screens/Mentors';
import { WorkStyle } from './screens/WorkStyle';
import { ScenarioDetail } from './screens/ScenarioDetail';
import { Studio } from './screens/Studio';
import { Results } from './screens/Results';
import { Coach } from './screens/Coach';
import { HistoryDetail } from './screens/HistoryDetail';
import { PlanPicker } from './screens/Paywall';
import { Header } from './components/ui';
import { cx } from './lib/util';

const TABS: { id: Tab; label: string; Icon: typeof Sun }[] = [
  { id: 'today', label: 'Today', Icon: Sun },
  { id: 'goals', label: 'Goals', Icon: Target },
  { id: 'practice', label: 'Practice', Icon: MessagesSquare },
  { id: 'progress', label: 'Progress', Icon: TrendingUp },
  { id: 'profile', label: 'Profile', Icon: User },
];

function OverlayView({ o }: { o: Overlay }) {
  const { back } = useNav();
  switch (o.kind) {
    case 'scenario': return <ScenarioDetail key={o.id} id={o.id} goalId={o.goalId} stepId={o.stepId} />;
    case 'studio': return <Studio key={`${o.id}-${o.difficulty}`} id={o.id} difficulty={o.difficulty} mode={o.mode} goalId={o.goalId} stepId={o.stepId} />;
    case 'library': return <Explore overlay />;
    case 'goalSetup': return <GoalSetup initialTitle={o.title} />;
    case 'goal': return <GoalDetail key={o.id} id={o.id} />;
    case 'board': return <Board goalId={o.goalId} />;
    case 'mentors': return <Mentors goalId={o.goalId} />;
    case 'mentorChat': return <MentorChat key={o.mentorId} mentorId={o.mentorId} goalId={o.goalId} />;
    case 'workStyle': return <WorkStyle />;
    case 'results': return <Results session={o.session} feedback={o.feedback} />;
    case 'coach': return <Coach />;
    case 'path': return <PathDetail id={o.id} />;
    case 'history': return <HistoryDetail id={o.id} />;
    case 'paywall':
      return (
        <div className="h-full overflow-y-auto bg-ivory pb-8">
          <Header onBack={back} title="Plans" />
          <div className="px-5">
            <h1 className="font-display text-[38px] leading-[1.05] text-ink">Train for the conversations that matter.</h1>
            <p className="mb-5 mt-2 text-[15px] text-ink-mute">Simple monthly plans. Cancel anytime.</p>
            <PlanPicker reason={o.reason} onDone={back} />
          </div>
        </div>
      );
  }
}

function Shell() {
  const { state } = useStore();
  const { tab, go, stack } = useNav();
  if (!state.onboarded) return <Onboarding />;
  const top = stack[stack.length - 1];
  const Screen = { today: Today, goals: Goals, practice: Practice, progress: Progress, profile: Profile }[tab];
  return (
    <div className="relative flex h-full flex-col bg-ivory">
      <main key={tab} className="flex-1 animate-fade overflow-y-auto overscroll-contain" aria-hidden={!!top}>
        <Screen />
      </main>
      <nav className="flex border-t border-line/70 bg-ivory-100/85 px-1 pb-[max(6px,env(safe-area-inset-bottom))] pt-1.5 backdrop-blur" aria-label="Main">
        {TABS.map(({ id, label, Icon }) => (
          <button key={id} onClick={() => go(id)} aria-current={tab === id ? 'page' : undefined} className={cx('flex h-14 flex-1 flex-col items-center justify-center gap-1 rounded-2xl text-[12px] transition', tab === id ? 'text-plum' : 'text-ink-faint hover:text-ink-mute')}>
            <Icon size={22} strokeWidth={tab === id ? 2.2 : 1.7} aria-hidden />
            <span className={tab === id ? 'font-medium' : ''}>{label}</span>
          </button>
        ))}
      </nav>
      {top && (
        <div key={stack.length + top.kind} className="absolute inset-0 z-30 animate-rise">
          <OverlayView o={top} />
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <NavProvider>
        <div className="flex h-full justify-center app-glow min-[900px]:items-center min-[900px]:gap-16 min-[900px]:p-8">
          <aside className="hidden max-w-[380px] text-ink min-[900px]:block">
            <div className="text-[14px] font-semibold text-plum">Social IQ</div>
            <h1 className="mt-3 font-display text-[52px] leading-[1.02]">Master every conversation.</h1>
            <p className="mt-4 text-[16px] leading-relaxed text-ink-soft">An interactive prototype: set a goal, see the conversations it depends on, rehearse each one with characters who react to how you speak, then log the real thing.</p>
            <div className="mt-8 rounded-2xl border border-white/15 p-5 text-[14px] leading-relaxed text-ink-mute">
              <div className="mb-2 font-medium text-ink">What’s simulated in this prototype</div>
              <ul className="list-disc space-y-1 pl-5">
                <li>Character replies, goal plans, mentors and scores: rule-based engines, no live AI</li>
                <li>Stickers: picked from a curated set, not generated</li>
                <li>Voice input: sample transcripts; voice output uses your browser</li>
                <li>Checkout: no payment is taken</li>
                <li>Data: saved only in this browser</li>
              </ul>
            </div>
          </aside>
          <div className="relative h-full w-full max-w-[480px] overflow-hidden bg-ivory min-[900px]:h-[min(860px,100%)] min-[900px]:max-w-[400px] min-[900px]:rounded-[44px] min-[900px]:shadow-[0_40px_80px_-30px_rgba(0,0,0,.6)] min-[900px]:ring-[10px] min-[900px]:ring-[#0b0503]">
            <Shell />
          </div>
        </div>
      </NavProvider>
    </StoreProvider>
  );
}
