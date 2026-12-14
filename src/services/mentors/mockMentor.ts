import type { Goal } from '../../types';
import type { Mentor } from '../../data/mentors';
import { nextStep } from '../goals/planner';

/**
 * Simulated mentor replies. Production: an LLM with a per-mentor persona prompt, the goal's
 * WOOP plan as context, a rule to never quote invented lines, and to end on a concrete action.
 */
export const MENTOR_TURN_LIMIT = 8;

const THEMES: { re: RegExp; key: string }[] = [
  { re: /\b(scared|afraid|fear|nervous|anxious|terrified|worried)\b/i, key: 'fear' },
  { re: /\b(time|busy|later|procrastinat|postpon|tomorrow|someday|put(ting)? off)\b/i, key: 'time' },
  { re: /\b(no|reject|turn(ed)? down|refuse|say no)\b/i, key: 'rejection' },
  { re: /\b(angry|unfair|annoy|frustrat|upset)\b/i, key: 'anger' },
  { re: /\b(don'?t know|unsure|confus|stuck|lost|where to start)\b/i, key: 'stuck' },
  { re: /\b(money|salary|raise|price|pay|rate)\b/i, key: 'money' },
];

const LINES: Record<string, Record<string, string>> = {
  fear: {
    warm: 'Nerves usually mean it matters to you. That’s not a sign to wait.',
    blunt: 'Fear doesn’t go away before you act. It goes away after.',
    calm: 'The fear is a judgement about what might happen. The conversation itself is just words in a room.',
    precise: 'Name the worst realistic outcome. Then name what you’d do next if it happened. Usually it’s survivable.',
    gentle: 'It’s fine to be nervous. You can even say so: “This is a bit hard for me to bring up.”',
  },
  time: {
    warm: 'Waiting for the perfect moment is the most common way goals stall.',
    blunt: 'There’s no better week coming. There’s this one.',
    calm: 'The time you spend postponing is already spent. Only today is in your hands.',
    precise: 'Put a date on it. Unscheduled conversations don’t happen.',
    gentle: 'Pick a moment that’s kind to both of you, and then commit to it.',
  },
  rejection: {
    warm: 'A no is information, not a verdict on you.',
    blunt: 'I’ve been told no hundreds of times. Every one taught me what to ask next.',
    calm: 'Their answer is theirs. Asking well is yours.',
    precise: 'If they say no, ask what would make it a yes. That turns a dead end into a path.',
    gentle: 'You can make it easy for them to say no and still keep the door open: “If not now, when could we revisit it?”',
  },
  anger: {
    warm: 'It makes sense to feel that. Let’s turn it into a clear ask so it works for you.',
    blunt: 'Being angry is fine. Leading with it usually costs you.',
    calm: 'What they did is outside your control. How you respond is not.',
    precise: 'Separate the facts from the story. Bring the facts and one request.',
    gentle: 'Try opening with what you want to protect: the relationship, the work. Then say what bothered you.',
  },
  stuck: {
    warm: 'Let’s shrink it. What’s the smallest version of the next step?',
    blunt: 'You don’t need a plan for everything. You need the first sentence.',
    calm: 'Start with what is in front of you. The rest can wait.',
    precise: 'Work backwards: what has to be true the day before you reach your goal?',
    gentle: 'Who could you talk to first that feels safe? Start there.',
  },
  money: {
    warm: 'Asking for money you’ve earned is not greedy. It’s part of the job.',
    blunt: 'Say the number first and stop talking.',
    calm: 'Your worth doesn’t change with their reply. Ask plainly.',
    precise: 'Anchor with a specific number and one reason, then ask what flexibility they have.',
    gentle: 'You can be warm and still be clear about the number.',
  },
  default: {
    warm: 'That’s useful to say out loud.',
    blunt: 'Okay. So what’s actually stopping you?',
    calm: 'Look at it plainly, without adding to it.',
    precise: 'Good. Let’s be specific about what you want from them.',
    gentle: 'I hear you. There’s usually a kind way to say the hard thing.',
  },
};

export function mentorReply(m: Mentor, text: string, goal: Goal | undefined, turn: number): string {
  const theme = THEMES.find((t) => t.re.test(text))?.key ?? 'default';
  let line = LINES[theme][m.voice] ?? LINES[theme].warm;
  if (m.ideas?.length) {
    const idea = m.ideas[turn % m.ideas.length];
    line = `In my writings I put it something like this: ${idea.text.charAt(0).toLowerCase() + idea.text.slice(1)} (${idea.source}, paraphrased.) ${line}`;
  }
  const nx = goal && nextStep(goal);
  const action = nx
    ? nx.status === 'planned' ? `Your next action: rehearse “${nx.title}” once, today.`
      : nx.status === 'rehearsed' ? `Your next action: put a date on “${nx.title}”.`
        : `Your next action: have “${nx.title}” and log how it went.`
    : 'Your next action: write down the first sentence you’ll say, and when you’ll say it.';
  return `${line} ${action}`;
}
