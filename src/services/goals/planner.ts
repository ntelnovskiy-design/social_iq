import type { ConversationStep, Goal, PathId, WorkStyle } from '../../types';
import { uid } from '../../lib/util';
import { buildScenario, type ConversationKind } from '../ai/scenarioFactory';
import { charById } from '../../data/characters';

/**
 * Simulated goal planner. Production: an LLM call that turns the goal, WOOP and
 * working style into a conversation map. Here, templates per learning path.
 */
type Template = { title: string; objective: string; role: string; library?: string; gen?: { characterId: string; opener: string; kind: ConversationKind } };

const TEMPLATES: Record<PathId | 'venture', Template[]> = {
  career: [
    { title: 'Align on what the next level requires', objective: 'Get your manager to name the specific criteria and evidence for the next level.', role: 'Your manager', gen: { characterId: 'marcus', kind: 'ask', opener: 'Sure, what did you want to talk about? I’ve got fifteen minutes.' } },
    { title: 'Ask for a stretch project', objective: 'Ask for one visible piece of work that proves you’re operating at the next level.', role: 'Your manager', gen: { characterId: 'marcus', kind: 'ask', opener: 'You said you had an idea about the Q3 roadmap?' } },
    { title: 'Handle critical feedback well', objective: 'Respond to criticism calmly, correct the record and agree a fix.', role: 'Your manager', library: 'unfair-meeting' },
    { title: 'Make the case and negotiate', objective: 'Present your evidence and negotiate the title and pay.', role: 'Decision maker', library: 'salary-offer' },
  ],
  boundaries: [
    { title: 'Say no to the recurring request', objective: 'Decline clearly and kindly without over-explaining.', role: 'Friend or colleague', library: 'weekend-favor' },
    { title: 'Reset expectations at work', objective: 'Agree what is and isn’t reasonable outside your hours.', role: 'Your manager', gen: { characterId: 'marcus', kind: 'boundary', opener: 'You wanted a word? If it’s about the weekend messages, go ahead.' } },
    { title: 'Name a pointed comment', objective: 'Address a passive-aggressive remark without sarcasm.', role: 'Colleague', library: 'five-oclock' },
    { title: 'Tell family what you need', objective: 'Express a need warmly and make one specific request.', role: 'Family member', library: 'sunday-dinner' },
  ],
  confidence: [
    { title: 'Open a conversation at an event', objective: 'Start naturally, find one shared thread and exit gracefully.', role: 'New contact', library: 'networking-open' },
    { title: 'Move past small talk', objective: 'Turn polite chat into a real conversation.', role: 'New contact', library: 'small-talk' },
    { title: 'Suggest a specific plan', objective: 'Turn an acquaintance into a friend with a concrete invitation.', role: 'Acquaintance', library: 'make-friend' },
  ],
  relationships: [
    { title: 'Share an unmet need', objective: 'Describe how you felt without blame and invite their view.', role: 'Partner', library: 'feeling-unseen' },
    { title: 'Agree on a shared ritual', objective: 'Propose one small weekly habit you’ll both try.', role: 'Partner', gen: { characterId: 'sofia', kind: 'share', opener: 'Okay, you’ve got my attention. What did you want to talk about?' } },
    { title: 'Repair when things go quiet', objective: 'Notice the pattern without labels and agree a time to talk.', role: 'Partner', library: 'fine-not-fine' },
  ],
  charisma: [
    { title: 'Make the first ninety seconds count', objective: 'Be attentive, warm and brief with someone important.', role: 'Host or senior guest', library: 'first-ninety' },
    { title: 'Keep small talk going', objective: 'Ask story questions and follow the other person’s energy.', role: 'New contact', library: 'small-talk' },
    { title: 'Tell your story well', objective: 'Share a short, vivid story with a point, then hand it back.', role: 'Dinner companion', library: 'tell-me' },
  ],
  eq: [
    { title: 'Respond, don’t react', objective: 'Pause, thank the substance and state your preference once.', role: 'Colleague', library: 'reply-all' },
    { title: 'Understand their side first', objective: 'Reflect their view before explaining yours.', role: 'Team member', library: 'passed-over' },
    { title: 'Stay steady under pressure', objective: 'Acknowledge, own and act when someone is angry.', role: 'Client', library: 'heated-call' },
  ],
  venture: [
    { title: 'Pitch your first client', objective: 'Lead with their problem and ask for a small next step.', role: 'Prospective client', gen: { characterId: 'nadia', kind: 'pitch', opener: 'I’ve got a few minutes between meetings. What did you want to show me?' } },
    { title: 'Handle a price objection', objective: 'Hold your price by linking it to outcomes, or trade scope.', role: 'Prospective client', gen: { characterId: 'nadia', kind: 'pitch', opener: 'I liked the proposal, but honestly the price is higher than we expected.' } },
    { title: 'Ask for a referral', objective: 'Ask a happy client for one specific introduction.', role: 'Existing client', gen: { characterId: 'priya', kind: 'ask', opener: 'Good to catch up! The project went really well, by the way.' } },
    { title: 'Hold the line on scope', objective: 'Protect the timeline with options instead of a flat no.', role: 'Client', library: 'scope-creep' },
  ],
};

const PATH_RX: [PathId | 'venture', RegExp][] = [
  ['venture', /\b(client|customers?|business|startup|freelanc|sales|investor|fundrais|side project)/i],
  ['career', /\b(promot|raise|salary|job|career|manager|boss|senior|lead|title|interview|work)/i],
  ['boundaries', /\b(boundar|say no|weekend|burn ?out|overwork|people[- ]pleas|time for myself|family pressure)/i],
  ['relationships', /\b(partner|relationship|marriage|wife|husband|girlfriend|boyfriend|closer|dating)/i],
  ['confidence', /\b(friends?|network|confiden|new city|social|meet people|shy)/i],
  ['charisma', /\b(charism|impression|speak|story|presence|etiquette|gala|public)/i],
  ['eq', /\b(calm|anger|react|patien|emotion|stress|listen)/i],
];

export function detectPath(text: string): PathId | 'venture' {
  return PATH_RX.find(([, re]) => re.test(text))?.[0] ?? 'career';
}

export function planGoal(input: { title: string; path: PathId | 'venture'; obstacle?: string; counterpart?: string }): { path: PathId; steps: ConversationStep[] } {
  const key = input.path;
  const path: PathId = key === 'venture' ? 'career' : key;
  const steps = TEMPLATES[key].map((t): ConversationStep => {
    const id = uid();
    const ch = t.gen ? charById(t.gen.characterId) : undefined;
    const scenario = t.gen
      ? buildScenario({
          id: `goal-${id}`, path, title: t.title, kind: t.gen.kind, characterId: t.gen.characterId, opener: t.gen.opener,
          objective: t.objective,
          situation: `You’re working toward “${input.title}”. ${input.counterpart ? `You’re talking with ${input.counterpart}. ` : ''}${input.obstacle ? `What usually gets in the way: ${input.obstacle.replace(/\.$/, '')}.` : ''}`.trim(),
        })
      : undefined;
    return {
      id, title: t.title, objective: t.objective, status: 'planned', sessionIds: [],
      counterpart: { name: input.counterpart || undefined, role: t.role, style: ch?.style ?? '' },
      scenarioId: scenario ? scenario.id : t.library!, scenario,
    };
  });
  return { path, steps };
}

export function goalProgress(g: Goal) {
  const done = g.steps.filter((s) => s.status === 'done').length;
  return { done, total: g.steps.length, pct: g.steps.length ? Math.round((done / g.steps.length) * 100) : 0 };
}

export function nextStep(g: Goal) {
  return g.steps.find((s) => s.status !== 'done');
}

export const STEP_LABEL: Record<ConversationStep['status'], string> = { planned: 'To rehearse', rehearsed: 'Rehearsed', scheduled: 'Scheduled', done: 'Done for real' };

/** A short coaching tip shaped by the user's working style. */
export function styleTip(ws: WorkStyle | undefined, kind: 'open' | 'push' = 'open') {
  if (!ws) return undefined;
  if (kind === 'push') return ws.processing < 45 ? 'You like time to think. It’s fine to say “Let me come back to you on that by Friday.”' : 'You respond quickly. Before answering pushback, take one breath and restate their point first.';
  if (ws.directness < 45) return 'You lean diplomatic. Open with acknowledgement, then make sure one clear ask is said out loud.';
  if (ws.directness > 65) return 'You lean direct. Lead with your ask, then add one line that shows you see their side.';
  return 'Balance works for you: one line of context, one clear ask, one question.';
}
