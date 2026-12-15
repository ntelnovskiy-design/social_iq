import type { Beat, PathId, Scenario } from '../../types';

/** Conversation shapes a generated scenario can take. Each has its own adaptive script. */
export type ConversationKind = 'ask' | 'boundary' | 'share' | 'pitch';

const BEATS: Record<ConversationKind, Beat[]> = {
  ask: [
    { assertive: 'Okay, that’s clear. What makes you feel ready for that now?', passive: 'Sure… was there something specific you needed?', aggressive: 'Hang on. I don’t love being put on the spot like this.', empathetic: 'I appreciate you raising it. What would that look like for you?' },
    { assertive: 'That’s a fair case. I can’t promise it today, but I can take it forward. What would you need from me?', passive: 'Right. Let’s maybe revisit it later in the year.', aggressive: 'I think you’re overplaying this a little.', empathetic: 'That helps me understand. Honestly, I hadn’t realised you wanted this.' },
    { assertive: 'Okay. Let’s put a date on it and I’ll come back to you by then.', passive: 'Good chat. Let’s keep it in mind.', aggressive: 'Let’s park this for now.', empathetic: 'Thanks for being open with me. Let’s make a plan together.' },
  ],
  boundary: [
    { assertive: 'Oh. I didn’t realise it was a problem.', passive: 'So… you can still do it this time, though?', aggressive: 'Wow. That came out of nowhere.', empathetic: 'Yeah, I suppose I have been leaning on you a lot.' },
    { assertive: 'Fair enough. What would work for you instead?', passive: 'Great, so same as usual then.', aggressive: 'Fine. I’ll stop asking, then.', empathetic: 'That makes sense. I’d rather know than have you resent it.' },
    { assertive: 'Okay. Thanks for telling me straight.', passive: 'Cool, talk soon.', aggressive: 'Noted.', empathetic: 'Thanks. I’m glad you said something.' },
  ],
  share: [
    { assertive: 'Okay. I’m listening. What’s been going on?', passive: 'Oh. Is everything alright?', aggressive: 'Is this going to be a criticism?', empathetic: 'Of course. I’ve felt like something was on your mind.' },
    { assertive: 'I didn’t know you felt that way. What would help?', passive: 'Hm. Okay.', aggressive: 'I feel like I’m being blamed here.', empathetic: 'Thank you for telling me. I want that too, honestly.' },
    { assertive: 'Let’s try it. Starting this week.', passive: 'Sure. If you want.', aggressive: 'Fine. Whatever you think.', empathetic: 'I’m really glad we talked about this.' },
  ],
  pitch: [
    { assertive: 'Okay, you’ve got two minutes. What are you offering, exactly?', passive: 'Sorry, what is it you do again?', aggressive: 'I get a lot of pitches. Why should I care?', empathetic: 'Sure. Honestly, that’s been a headache for us lately.' },
    { assertive: 'Interesting. What would it cost, and how fast could you start?', passive: 'Send me something and I’ll take a look.', aggressive: 'Sounds expensive for what it is.', empathetic: 'That would actually help the team. What have you done for others like us?' },
    { assertive: 'Let’s do a small pilot. Send me a proposal by Friday.', passive: 'I’ll keep you in mind.', aggressive: 'I’ll think about it.', empathetic: 'I like this. Let’s set up a proper call next week.' },
  ],
};

const HINTS: Record<ConversationKind, string[]> = {
  ask: ['Say what you want in the first two sentences.', 'Back it with one or two specific results, not adjectives.', 'Leave with a date: when will you hear back?'],
  boundary: ['Lead with the boundary, kindly. Reasons are optional.', 'If they push, repeat it calmly instead of adding new reasons.', 'Offer an alternative only if you mean it.'],
  share: ['Start with your feeling and one specific moment.', 'Ask how it was for them, then listen.', 'End with one small, concrete thing you’ll both try.'],
  pitch: ['Open with their problem, not your product.', 'Give one result you’ve achieved for someone similar.', 'Ask for a small, specific next step.'],
};

export function buildScenario(o: {
  id: string; path: PathId; title: string; situation: string; objective: string; characterId: string; opener: string; kind: ConversationKind; skill?: string;
}): Scenario {
  return {
    id: o.id, custom: true, path: o.path, title: o.title, skill: o.skill ?? 'Your goal', situation: o.situation, objective: o.objective,
    characterId: o.characterId, minutes: 6, tier: 'free', difficulty: 'Intermediate', focus: o.kind === 'share' ? ['empathy', 'clarity', 'effectiveness'] : ['assertiveness', 'clarity', 'effectiveness'],
    opener: o.opener, beats: BEATS[o.kind],
    closers: {
      resolved: 'You said what you needed and left with a clear next step. You’re ready to have this one for real.',
      partial: 'Some of it landed. Try once more with a more specific ask before the real conversation.',
      stalled: 'This one needs another rehearsal. Use the suggested phrasings as a starting point.',
    },
    hints: HINTS[o.kind],
    alternatives: [
      { tone: 'Direct', text: 'I want to be upfront about what I’m asking for, and why now.', why: 'Signals confidence and frames the conversation.' },
      { tone: 'Collaborative', text: 'Here’s what I’m hoping for. What would make that work from your side?', why: 'Invites them to help solve it.' },
      { tone: 'Specific', text: 'Could we agree on a next step and a date before we finish?', why: 'Turns a good talk into progress.' },
    ],
    voiceDrafts: ['I wanted to talk about something that matters to me, and I’ll be direct about what I’m asking for.', 'Um, it’s probably nothing, but maybe, if you have time…', 'Could we agree on a next step and a date before we finish?'],
  };
}
