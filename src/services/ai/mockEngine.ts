import type { ChatMsg, Difficulty, Scores, SkillKey, TurnAnalysis } from '../../types';
import { charById } from '../../data/characters';
import { analyzeText, firmUp } from './analyzer';
import { avg, clamp } from '../../lib/util';
import type { CharacterTurn, ConversationEngine, Mood, SessionFeedback } from './types';

const EXTRA_PUSHBACK: Record<Difficulty, number> = { Beginner: 0, Intermediate: 1, Advanced: 1, Expert: 2 };
const REQUIRED: Record<Difficulty, number> = { Beginner: 0.5, Intermediate: 0.6, Advanced: 0.67, Expert: 0.75 };
const BONUS: Record<Difficulty, number> = { Beginner: 0, Intermediate: 2, Advanced: 4, Expert: 6 };

/** The planned sequence of character steps for a difficulty level. */
export function stepsFor(d: Difficulty): string[] {
  const p = Array.from({ length: EXTRA_PUSHBACK[d] }, (_, i) => `p${i}`);
  return ['b0', ...p, 'b1', 'b2'];
}

const userTurns = (h: ChatMsg[]) => h.filter((m) => m.from === 'user' && m.analysis) as (ChatMsg & { analysis: TurnAnalysis })[];
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function outcomeOf(turns: TurnAnalysis[], d: Difficulty): 'resolved' | 'partial' | 'stalled' {
  if (!turns.length) return 'stalled';
  const good = turns.filter((t) => (t.stance === 'assertive' || t.stance === 'empathetic') && t.scores.effectiveness >= 58).length;
  const ratio = good / turns.length;
  if (ratio >= REQUIRED[d]) return 'resolved';
  if (ratio >= REQUIRED[d] - 0.35) return 'partial';
  return 'stalled';
}

function moodFor(a: TurnAnalysis, step: string): Mood {
  if (a.stance === 'aggressive') return 'defensive';
  if (step.startsWith('p')) return 'guarded';
  if (a.stance === 'empathetic') return 'receptive';
  if (a.stance === 'assertive') return a.scores.effectiveness >= 66 ? 'receptive' : 'neutral';
  return 'neutral';
}

export const mockEngine: ConversationEngine = {
  simulated: true,
  analyzeTurn: (text) => analyzeText(text),

  async respond(ctx, analysis): Promise<CharacterTurn> {
    const steps = stepsFor(ctx.difficulty);
    const turns = userTurns(ctx.history);
    const i = Math.min(turns.length - 1, steps.length - 1);
    const step = steps[i];
    const ch = charById(ctx.scenario.characterId);
    let text: string;
    if (step.startsWith('p')) {
      const line = ch.pushback[Number(step.slice(1)) % ch.pushback.length];
      text = analysis.stance === 'aggressive' ? `${line} And honestly, the tone isn’t helping.` : line;
    } else {
      text = ctx.scenario.beats[Number(step.slice(1))][analysis.stance];
    }
    // Simulated thinking time, proportional to reply length.
    await wait(700 + Math.min(1600, text.length * 14));
    const done = i >= steps.length - 1;
    return { text, mood: moodFor(analysis, step), done, outcome: done ? outcomeOf(turns.map((t) => t.analysis), ctx.difficulty) : undefined };
  },

  feedback(ctx): SessionFeedback {
    const turns = userTurns(ctx.history);
    const keys: SkillKey[] = ['assertiveness', 'clarity', 'empathy', 'regulation', 'effectiveness'];
    const scores = Object.fromEntries(keys.map((k) => [k, Math.round(clamp(avg(turns.map((t) => t.analysis.scores[k])) + BONUS[ctx.difficulty], 15, 98))])) as Scores;
    const outcome = outcomeOf(turns.map((t) => t.analysis), ctx.difficulty);
    const focus = ctx.scenario.focus;
    const overall = Math.round(avg(keys.map((k) => scores[k] * (focus.includes(k) ? 1.4 : 1))) / avg(keys.map((k) => (focus.includes(k) ? 1.4 : 1))) + (outcome === 'resolved' ? 3 : outcome === 'stalled' ? -4 : 0));

    const all = turns.flatMap((t) => t.analysis.flags);
    const has = (f: string) => all.filter((x) => x === f).length;
    const wentWell: string[] = [];
    const improve: string[] = [];
    if (has('iStatement')) wentWell.push('You spoke from your own perspective with “I” statements, which keeps the focus on facts and needs rather than blame.');
    if (has('acknowledged')) wentWell.push('You acknowledged the other person’s view before making your point. That lowers defensiveness.');
    if (has('concrete')) wentWell.push('You made a specific request or proposal, so the other person knew exactly what you were asking for.');
    if (has('clearNo')) wentWell.push('Your “no” was clear. You didn’t leave a door open you didn’t mean to.');
    if (has('question')) wentWell.push('You asked questions, which signals curiosity and gives the other person room to engage.');
    if (!has('heated') && turns.length) wentWell.push('Your tone stayed steady throughout, with no absolutes or escalation.');

    if (has('apology') + has('overApology') >= 2 || has('overApology')) improve.push('You apologised several times. Unnecessary apologies can signal that your request is a burden. Keep one, or none.');
    if (has('hedging')) improve.push('Softeners such as “just”, “maybe” and “I guess” diluted your message. Try the same sentence without them.');
    if (has('heated')) improve.push('Some phrasing (absolutes like “always” or “never”, or “you” statements) is likely to trigger defensiveness. Describe the situation instead.');
    if (has('tooShort')) improve.push('Very short replies left the other person to fill the gap. Add what you want to happen next.');
    if (has('rambling')) improve.push('Some messages were long. Lead with your main point in the first sentence.');
    if (!has('acknowledged') && focus.includes('empathy')) improve.push('Try reflecting the other person’s view before giving yours: “It sounds like…”');
    if (!has('concrete')) improve.push('Close with a concrete next step: a time, an action or a specific ask.');
    if (!has('iStatement') && focus.includes('assertiveness')) improve.push('State your position directly with an “I” statement: “I’d like…”, “I need…”, “I can’t…”.');

    const best = [...turns].sort((a, b) => b.analysis.scores.effectiveness - a.analysis.scores.effectiveness)[0];
    const softest = [...turns].filter((t) => t.analysis.flags.some((f) => ['apology', 'overApology', 'hedging'].includes(f))).sort((a, b) => a.analysis.scores.assertiveness - b.analysis.scores.assertiveness)[0];
    const improved = softest ? firmUp(softest.text) : null;
    const ch = charById(ctx.scenario.characterId);
    const headline =
      outcome === 'resolved' ? `You reached a good outcome with ${ch.name.split(' ')[0]}.` : outcome === 'partial' ? 'Solid progress, with a clearer finish still available.' : 'A useful rehearsal. This one is worth another round.';

    return {
      scores, overall: clamp(overall, 15, 98), outcome, headline,
      wentWell: wentWell.slice(0, 3).length ? wentWell.slice(0, 3) : ['You stayed in the conversation to the end, which is the hardest part of a difficult talk.'],
      improve: improve.slice(0, 3).length ? improve.slice(0, 3) : ['Try the scenario at the next difficulty level. The character will push back harder.'],
      bestLine: best && best.analysis.scores.effectiveness >= 60 ? best.text : undefined,
      rewrite: softest && improved ? { original: softest.text, improved } : undefined,
    };
  },
};
