import type { Scenario } from '../../types';
import { uid } from '../../lib/util';
import type { CoachAnalysis, CoachService } from './types';

type Ctx = 'work' | 'partner' | 'family' | 'friend' | 'general';
const CTX_RX: [Ctx, RegExp][] = [
  ['work', /\b(boss|manager|meeting|colleague|coworker|co-worker|client|team|email|slack|salary|raise|promotion|office|review|deadline|project)\b/i],
  ['partner', /\b(partner|boyfriend|girlfriend|wife|husband|date|dating|spouse|fianc[eé]e?)\b/i],
  ['family', /\b(mom|mum|mother|dad|father|sister|brother|parents?|aunt|uncle|in-laws?|family)\b/i],
  ['friend', /\b(friend|roommate|flatmate|mate|buddy|neighbou?r|group chat)\b/i],
];
const CTX_LABEL: Record<Ctx, string> = { work: 'Work', partner: 'Relationship', family: 'Family', friend: 'Friendship', general: 'Everyday' };
const CTX_CHAR: Record<Ctx, string> = { work: 'marcus', partner: 'sofia', family: 'helen', friend: 'leo', general: 'dana' };
const CTX_PATH: Record<Ctx, Scenario['path']> = { work: 'career', partner: 'relationships', family: 'boundaries', friend: 'boundaries', general: 'eq' };
const WHO: Record<Ctx, string> = { work: 'they', partner: 'your partner', family: 'they', friend: 'your friend', general: 'they' };

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const mockCoach: CoachService = {
  simulated: true,
  async analyze(input) {
    await wait(1400);
    const t = input.trim();
    const ctx: Ctx = CTX_RX.find(([, re]) => re.test(t))?.[0] ?? 'general';
    const who = WHO[ctx];
    const sig = {
      delay: /\b(left (me )?on read|didn'?t (reply|respond|answer)|ignored|hours later|no reply|ghost)/i.test(t),
      terse: /\b(fine|whatever|ok\.|k\.|sure\.|noted)\b/i.test(t),
      absolutes: /\b(always|never|every time)\b/i.test(t),
      humour: /\b(lol|haha|jk|just kidding|joke)\b/i.test(t),
      criticism: /\b(criticis|blame|said i|told me i|complain|wrong|mistake|missed)/i.test(t),
      request: /\b(asked me|wants me|favou?r|help (them|him|her)|cover)\b/i.test(t),
      public: /\b(in front of|meeting|everyone|group|reply-?all|public)/i.test(t),
    };

    const readings: CoachAnalysis['readings'] = [];
    if (sig.terse) readings.push({ title: 'They may be holding back', text: `Short replies like “fine” can mean ${who} feel hurt or overwhelmed, and aren’t ready to say more yet.`, likelihood: 'Plausible' });
    if (sig.delay) readings.push({ title: 'It may be about bandwidth, not you', text: `Slow or missing replies often reflect a busy or stressful stretch rather than a judgement about you.`, likelihood: 'Plausible' });
    if (sig.criticism) readings.push({ title: 'Pressure from elsewhere', text: `Sharp feedback sometimes reflects pressure ${who} are under. That doesn’t make it fair, but it may explain the tone.`, likelihood: 'Possible' });
    if (sig.public) readings.push({ title: 'They may not have considered the setting', text: `People often don’t notice how a public comment lands. A private conversation could clear it up quickly.`, likelihood: 'Possible' });
    if (sig.humour) readings.push({ title: 'A joke carrying something real', text: `Humour is sometimes a way to raise a real frustration with less risk. It might be worth asking about directly.`, likelihood: 'Possible' });
    if (sig.request) readings.push({ title: 'They may not realise what it costs you', text: `Requests often come from habit. ${who === 'they' ? 'They' : 'They'} may simply not know your capacity has changed.`, likelihood: 'Plausible' });
    readings.push({ title: 'A misunderstanding', text: 'You may each have different assumptions about what was meant or expected. Checking those assumptions is often the quickest route forward.', likelihood: readings.length ? 'Possible' : 'Plausible' });
    readings.push({ title: 'It is intentional, but changeable', text: `It’s possible the behaviour is deliberate. Even then, a calm, specific conversation is usually the most effective response.`, likelihood: 'Less likely' });

    const observations: string[] = [];
    if (sig.absolutes) observations.push('Your description includes words like “always” or “never”. Worth checking: is it every time, or the recent times that stand out?');
    if (sig.public) observations.push('The setting matters here. Consider raising it one-to-one, where neither of you needs to save face.');
    if (sig.request) observations.push('You seem to be weighing a request against your own limits. A kind, clear no is an option.');
    if (sig.terse || sig.delay) observations.push('There’s little information in a short or missing reply. Asking an open question will tell you more than guessing.');
    observations.push('Focusing on one specific moment, rather than a pattern, makes the conversation easier for the other person to hear.');
    observations.push('Decide what outcome you want before you speak: to be understood, to change something, or to set a limit.');

    const R: Record<Ctx, CoachAnalysis['responses']> = {
      work: [
        { tone: 'Warm', text: 'Have you got ten minutes this week? I’d like to talk about how this went and make sure we’re on the same page.' },
        { tone: 'Direct', text: 'I want to raise something. When this happened, it affected my work. Going forward, I’d like us to agree on how to handle it.' },
        { tone: 'Diplomatic', text: 'I might be reading this wrong, so I wanted to check: how did you see it? I’d like to find an approach that works for both of us.' },
        { tone: 'Light', text: 'Quick one, nothing dramatic. Can we sync on this before it turns into a thing?' },
      ],
      partner: [
        { tone: 'Warm', text: 'I’ve been thinking about the other day. I felt a bit distant from you, and I’d love to talk when you’re ready.' },
        { tone: 'Direct', text: 'When that happened, I felt hurt. What I need is for us to talk about it rather than let it sit.' },
        { tone: 'Diplomatic', text: 'I might be filling in gaps. How was it for you? I’d like to understand before I assume anything.' },
        { tone: 'Light', text: 'Can we have a reset? Tea, sofa, no phones, and I’ll go first.' },
      ],
      family: [
        { tone: 'Warm', text: 'I know this comes from caring about me, and I appreciate that. I’d like us to talk about it differently.' },
        { tone: 'Direct', text: 'I’ve made my decision. I’d like us to stop revisiting it.' },
        { tone: 'Diplomatic', text: 'Can I tell you how it feels on my side? Then I’d love to hear yours.' },
        { tone: 'Light', text: 'New family rule: one piece of advice per visit. You’ve used today’s.' },
      ],
      friend: [
        { tone: 'Warm', text: 'You matter to me, so I want to be honest: I can’t this time. Can we plan something else soon?' },
        { tone: 'Direct', text: 'I’m going to say no to this one. It’s not about you. I just don’t have the capacity.' },
        { tone: 'Diplomatic', text: 'I noticed things felt a bit off. Did I read that right? I’d rather ask than guess.' },
        { tone: 'Light', text: 'I’m officially off duty this week, but I owe you a coffee and a full catch-up.' },
      ],
      general: [
        { tone: 'Warm', text: 'I wanted to check in about earlier. I may have misread it, and I’d like to understand.' },
        { tone: 'Direct', text: 'When that happened, it didn’t sit right with me. Next time, I’d prefer we handle it differently.' },
        { tone: 'Diplomatic', text: 'How did you see that conversation? I think we might have had different expectations.' },
        { tone: 'Light', text: 'Can we rewind that one? I think we got our wires crossed.' },
      ],
    };

    const char = CTX_CHAR[ctx];
    const summary = t.length > 46 ? t.slice(0, 44).replace(/\s+\S*$/, '') + '…' : t;
    const scenario: Scenario = {
      id: `custom-${uid()}`, custom: true, path: CTX_PATH[ctx], title: `Rehearse: ${summary}`, skill: 'Your real situation',
      situation: t.length > 360 ? t.slice(0, 358) + '…' : t,
      objective: 'Say what you need clearly, acknowledge their view, and leave with a concrete next step.',
      characterId: char, minutes: 6, tier: 'elite', difficulty: 'Intermediate', focus: ['assertiveness', 'empathy', 'effectiveness'],
      opener: ctx === 'work' ? 'You wanted to talk? I’ve only got a few minutes.' : ctx === 'partner' ? 'Hey. You said you wanted to talk about something?' : ctx === 'family' ? 'Oh, hello, love. What’s on your mind?' : 'Hey! What’s up?',
      beats: [
        { assertive: 'Okay… I didn’t realise it came across like that.', passive: 'Oh. Okay. Was that it?', aggressive: 'Wow. I wasn’t expecting to be ambushed.', empathetic: 'Yeah, honestly, it’s been a weird stretch for me too.' },
        { assertive: 'That’s fair. What would you want to happen instead?', passive: 'Right. Well, let me know.', aggressive: 'I think you’re overreacting a bit.', empathetic: 'I appreciate you asking. I think I’ve just been stretched thin.' },
        { assertive: 'Okay. Let’s try that. Thanks for raising it.', passive: 'Cool. See you later.', aggressive: 'Fine. Noted.', empathetic: 'Thanks for coming to me with it. That means something.' },
      ],
      closers: { resolved: 'You named what mattered and agreed a way forward. You’re ready for the real conversation.', partial: 'Some of it landed. Try once more with one specific request.', stalled: 'This one needs another rehearsal. Try the suggested responses as a starting point.' },
      hints: ['Open by naming why you wanted to talk, in one sentence.', 'Acknowledge their view before restating yours.', 'Leave with a specific agreement.'],
      alternatives: R[ctx].slice(0, 3).map((r) => ({ tone: r.tone, text: r.text, why: 'Suggested by the coach for your situation.' })),
      voiceDrafts: R[ctx].map((r) => r.text),
    };
    return { context: CTX_LABEL[ctx], readings: readings.slice(0, 3), observations: observations.slice(0, 3), responses: R[ctx], scenario };
  },
};
