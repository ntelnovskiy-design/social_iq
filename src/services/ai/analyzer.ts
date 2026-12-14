import type { Scores, Stance, TurnAnalysis } from '../../types';
import { clamp } from '../../lib/util';

/**
 * Rule-based linguistic analysis used by the simulated coach. It looks for
 * observable features of a message (apologies, hedges, "I" statements,
 * acknowledgement, absolutes, specific requests). It is educational feedback,
 * not a psychological assessment.
 */
const RX = {
  apology: /\b(sorry|apologi[sz]e|my bad|forgive me)\b/gi,
  hedge: /\b(just|maybe|kind of|sort of|i guess|perhaps|possibly|if that'?s ok(ay)?|if it'?s ok(ay)?|i don'?t know|probably|a bit|a little|no pressure|i mean|um+|uh+)\b/gi,
  iStatement: /\b(i feel|i felt|i need|i want|i would like|i'?d like|i prefer|i'?m not able|i can'?t|i won'?t|i'?m going to|i will|i propose|i value|i was expecting|i'?d rather|what i need|i'?m ready)\b/i,
  acknowledge: /\b(i understand|i hear|i see (that|why)|makes sense|i appreciate|thank(s| you)|fair point|i get (it|that|why)|you'?re right|sounds like|it seems|i know (this|that|you)|i can see|good catch|i notice|that must)\b/i,
  concrete: /\b(can we|could we|let'?s|i propose|would you be open|next step|instead|by (monday|tuesday|wednesday|thursday|friday|tomorrow|tonight|end of)|same day|every|schedule|\$?\d[\d,.k]*)\b/i,
  no: /\b(no\b|i can'?t|i won'?t|not able|pass on|i'?ll pass|decline|not this time|that doesn'?t work)/i,
  absolutes: /\b(always|never|every single|ridiculous|stupid|whatever|shut up|unbelievable|pathetic|seriously\?|are you kidding)\b/i,
  blame: /\byou (always|never|need to|should have|made me|are being|ruined|don'?t even)\b/i,
  we: /\b(we|us|together|our)\b/i,
};

const count = (re: RegExp, s: string) => (s.match(re) || []).length;

export function analyzeText(raw: string): TurnAnalysis {
  const text = raw.trim();
  const words = text.split(/\s+/).filter(Boolean).length;
  const f = {
    apologies: count(RX.apology, text),
    hedges: count(RX.hedge, text),
    iStatement: RX.iStatement.test(text),
    acknowledge: RX.acknowledge.test(text),
    question: /\?/.test(text),
    concrete: RX.concrete.test(text),
    no: RX.no.test(text),
    absolutes: RX.absolutes.test(text),
    blame: RX.blame.test(text),
    caps: (text.match(/\b[A-Z]{3,}\b/g) || []).filter((w) => !['CEO', 'SSO', 'API', 'QA', 'OK'].includes(w)).length,
    bangs: count(/!/g, text),
    we: RX.we.test(text),
    short: words < 5,
    long: words > 70,
  };
  const flags: string[] = [];
  if (f.apologies >= 1) flags.push(f.apologies > 1 ? 'overApology' : 'apology');
  if (f.hedges >= 2) flags.push('hedging');
  if (f.iStatement) flags.push('iStatement');
  if (f.acknowledge) flags.push('acknowledged');
  if (f.question) flags.push('question');
  if (f.concrete) flags.push('concrete');
  if (f.no) flags.push('clearNo');
  if (f.absolutes || f.blame) flags.push('heated');
  if (f.caps || f.bangs > 1) flags.push('intensity');
  if (f.short) flags.push('tooShort');
  if (f.long) flags.push('rambling');

  const s: Scores = {
    assertiveness: 58 + (f.iStatement ? 14 : 0) + (f.no ? 10 : 0) + (f.concrete ? 8 : 0) - Math.min(20, f.apologies * 10) - Math.min(18, f.hedges * 5) - (f.short ? 10 : 0),
    clarity: 62 + (f.concrete ? 12 : 0) + (words >= 8 && words <= 50 ? 8 : 0) - (f.long ? 14 : 0) - Math.min(14, f.hedges * 4) - (f.short ? 12 : 0),
    empathy: 52 + (f.acknowledge ? 18 : 0) + (f.question ? 10 : 0) + (f.we ? 6 : 0) - (f.blame ? 16 : 0) - (f.absolutes ? 10 : 0),
    regulation: 74 + (f.acknowledge ? 6 : 0) - (f.caps ? 14 : 0) - (f.bangs > 1 ? 10 : 0) - (f.absolutes ? 14 : 0) - (f.blame ? 10 : 0) - (f.apologies > 1 ? 8 : 0),
    effectiveness: 0,
  };
  s.effectiveness = (s.assertiveness + s.clarity + s.empathy + s.regulation) / 4 + (f.concrete ? 8 : 0) + (f.iStatement && f.acknowledge ? 6 : 0);
  (Object.keys(s) as (keyof Scores)[]).forEach((k) => (s[k] = Math.round(clamp(s[k], 18, 98))));

  let stance: Stance;
  if (f.blame || f.absolutes || f.caps > 0 || f.bangs > 2) stance = 'aggressive';
  else if ((f.apologies + f.hedges >= 2 && !f.no && !f.iStatement) || (f.short && !f.no && !f.acknowledge)) stance = 'passive';
  else if (f.acknowledge || (f.question && !f.concrete)) stance = 'empathetic';
  else if (f.iStatement || f.no || f.concrete) stance = 'assertive';
  else stance = f.question ? 'empathetic' : 'passive';
  // Acknowledgement plus a clear position is the ideal: credit it as assertive-empathetic.
  if (stance === 'empathetic' && (f.iStatement || f.concrete || f.no)) stance = 'assertive';

  return { stance, scores: s, flags, nudge: nudgeFor(flags) };
}

function nudgeFor(flags: string[]): string | undefined {
  if (flags.includes('heated')) return 'That landed with some heat. Try describing the situation instead of the person.';
  if (flags.includes('overApology')) return 'You apologised more than once. One “sorry” is plenty, or none if you did nothing wrong.';
  if (flags.includes('hedging')) return 'Words like “just” and “maybe” soften your point. Try saying it plainly.';
  if (flags.includes('rambling')) return 'That was long. The core of your message might fit in two sentences.';
  if (flags.includes('tooShort')) return 'Very short replies can read as passive. Add what you want to happen next.';
  if (flags.includes('acknowledged') && flags.includes('iStatement')) return 'Nicely balanced: you acknowledged them and stated your view.';
  if (flags.includes('concrete')) return 'Good: a specific request makes it easy to respond.';
  if (flags.includes('acknowledged')) return 'Good acknowledgement. Now make sure your own position is clear too.';
  return undefined;
}

const SOFTENERS = [/\b(i'?m )?(so |really )?sorry,?\s*/gi, /\bjust\s+/gi, /\bmaybe\s+/gi, /\bkind of\s+/gi, /\bsort of\s+/gi, /\bi guess,?\s*/gi, /\bi mean,?\s*/gi, /\bum+,?\s*/gi, /\buh+,?\s*/gi, /\bif that'?s ok(ay)?,?\s*/gi, /\bno pressure,?\s*/gi, /\bi think\s+/gi, /\ba (bit|little)\s+/gi, /…|\.\.\./g];

/** A firmer version of the user's own words: hedges and apologies removed. */
export function firmUp(text: string): string | null {
  let out = text;
  SOFTENERS.forEach((re) => (out = out.replace(re, '')));
  out = out.replace(/\s{2,}/g, ' ').replace(/\s+([,.!?])/g, '$1').replace(/^[,\s]+/, '').trim();
  if (!out) return null;
  out = out.charAt(0).toUpperCase() + out.slice(1);
  if (!/[.!?]$/.test(out)) out += '.';
  const diff = text.length - out.length;
  return diff > 6 ? out : null;
}
