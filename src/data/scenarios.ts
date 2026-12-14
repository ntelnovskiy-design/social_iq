import type { Scenario } from '../types';

/**
 * The curated scenario library. Each scenario is a scripted branching simulation:
 * the character's reply at every beat depends on how the user came across
 * (assertive, passive, aggressive or empathetic). A real LLM can replace this
 * script later through the ConversationEngine interface in services/ai.
 */
export const SCENARIOS: Scenario[] = [
  // ───────────── Personal Boundaries ─────────────
  {
    id: 'weekend-favor', path: 'boundaries', title: 'The weekend favour', skill: 'Saying no without guilt',
    situation: 'Leo, a close friend, texts on Thursday: he’s moving flats on Saturday and is counting on you. You promised yourself a quiet weekend after a brutal month.',
    objective: 'Decline clearly and kindly, without over-explaining or offering a yes you don’t mean.',
    characterId: 'leo', minutes: 5, tier: 'free', difficulty: 'Beginner', focus: ['assertiveness', 'clarity'],
    opener: 'Okay, big ask. I’m moving Saturday and the van’s booked for 9. You’re in, right? You’re the only one with actual arms.',
    beats: [
      { assertive: 'Oof. Okay. Are you sure? It’s really just a few hours, and I’m kind of desperate here.', passive: 'So… is that a yes? I can put you down for 9?', aggressive: 'Whoa, okay. I just asked. No need to bite my head off.', empathetic: 'Ha, thanks. So does that mean you can make it, or…?' },
      { assertive: 'Fair enough. I guess I’ll ask my cousin. Could you at least come by for the housewarming?', passive: 'Great, so 9 then? I’ll text you the address.', aggressive: 'Right. Good to know where I stand, I suppose.', empathetic: 'Yeah, it’s been a mad month for everyone. Could you do even an hour?' },
      { assertive: 'Deal. Honestly, thanks for being straight with me. Beats a flaky maybe.', passive: 'Cool, see you Saturday then! Bring gloves.', aggressive: 'Fine. Whatever. I’ll sort it out myself.', empathetic: 'Yeah, okay. I get it. Housewarming, then. No excuses.' },
    ],
    closers: { resolved: 'Leo sends a thumbs up and the new address for the housewarming. The friendship feels intact, and your Saturday is yours.', partial: 'Leo accepts, but you left a door open for a half-yes. You may get another text Friday night.', stalled: 'Leo thinks you’re coming. You’ll either show up resentful or cancel at the last minute.' },
    hints: ['Lead with the answer. Your reason can be one short sentence, or none at all.', 'When someone pushes, you can repeat your no calmly. You don’t need a new reason.', 'Offering an alternative is generous, but only if you actually want to.'],
    alternatives: [
      { tone: 'Warm', text: 'I love that you asked, but I can’t do Saturday. I really need the weekend to recharge. Can I bring dinner to the new place next week?', why: 'A clear no, one honest reason, and a genuine alternative.' },
      { tone: 'Direct', text: 'I’m going to pass on this one. I hope the move goes smoothly.', why: 'Short and complete. No reason is owed.' },
      { tone: 'Light', text: 'My arms are officially off duty this weekend. But I’m first in line for the housewarming.', why: 'Humour keeps it friendly while the boundary stays firm.' },
    ],
    voiceDrafts: ['I can’t help on Saturday, I need this weekend to rest. I’d love to come to the housewarming though.', 'Sorry, I just don’t think I can maybe make it this time…', 'I’m going to say no to this one, but I hope the move goes well.'],
  },
  {
    id: 'five-oclock', path: 'boundaries', title: 'The five o’clock comment', skill: 'Passive-aggressive behaviour',
    situation: 'As you pack up at 5:00, Dana says loudly enough for others to hear: “Must be nice to leave on time every day.” You start at 7:30.',
    objective: 'Name the comment calmly and keep your dignity, without sarcasm or a long justification.',
    characterId: 'dana', minutes: 5, tier: 'premium', difficulty: 'Intermediate', focus: ['regulation', 'assertiveness'],
    opener: 'Off already? Must be nice to leave on time every day. Some of us have actual deadlines.',
    beats: [
      { assertive: 'I mean… I was kidding. Mostly. It just feels like I’m always the one here late.', passive: 'Ha, yeah. Well, enjoy your evening, I guess.', aggressive: 'Okay, wow. Touchy.', empathetic: 'Honestly? Yeah. I’m drowning in the Q3 report and nobody seems to notice.' },
      { assertive: 'Fine. I didn’t know you started that early. Fair enough.', passive: 'Mm-hm. Must be nice.', aggressive: 'See, this is exactly what I mean. Everyone’s so defensive here.', empathetic: 'That would… actually help. I didn’t think anyone would offer.' },
      { assertive: 'Noted. I’ll keep the jokes to myself.', passive: 'Anyway. See you tomorrow, I guess.', aggressive: 'Whatever. Have a great evening.', empathetic: 'Thanks. Sorry for the comment. Long week.' },
    ],
    closers: { resolved: 'Dana drops the subject, and the comment won’t become a running joke. You left on your terms.', partial: 'The moment passed without escalation, but the comment may come back.', stalled: 'The jab landed unanswered or turned into a spat. It’s likely to happen again.' },
    hints: ['Treat the comment as a statement, not a joke. Repeat back what you heard, neutrally.', 'One fact is enough: your hours. You don’t owe an itinerary.', 'If you sense real stress underneath, you can acknowledge it without taking the blame.'],
    alternatives: [
      { tone: 'Direct', text: 'That sounded like more than a joke. I start at 7:30, so 5:00 is my end of day. If something’s bothering you, I’m happy to talk.', why: 'Names the subtext, states one fact, and leaves a door open.' },
      { tone: 'Calm', text: 'I’m in at 7:30, so this is my normal finish. See you tomorrow.', why: 'Neutral and brief. Nothing to push against.' },
      { tone: 'Curious', text: 'You sound swamped. Is the Q3 report piling up?', why: 'Responds to the likely stress, not the jab, without accepting the blame.' },
    ],
    voiceDrafts: ['I start at seven thirty, so this is my normal finish. If something’s bothering you, I’m happy to talk.', 'Sorry, I can stay a bit if you need me to…', 'That sounded like more than a joke. What’s going on?'],
  },
  {
    id: 'sunday-dinner', path: 'boundaries', title: 'Sunday dinner, again', skill: 'Expressing needs confidently',
    situation: 'At family dinner, your mother brings up your career change for the third week running, in front of your siblings.',
    objective: 'Express how the comments land and what you need, while keeping warmth in the relationship.',
    characterId: 'helen', minutes: 7, tier: 'premium', difficulty: 'Intermediate', focus: ['assertiveness', 'empathy'],
    opener: 'I just think you had such a stable job before. Have you thought about whether this is really sensible, at your age?',
    beats: [
      { assertive: 'I’m only saying it because I worry. You know that.', passive: 'Well, I’ll just say one more thing, and then I’ll drop it…', aggressive: 'Don’t take that tone with me. I’m your mother.', empathetic: 'Of course I worry. That’s my job. I just don’t want you to struggle.' },
      { assertive: 'All right. I didn’t realise it came across like that.', passive: 'Good, because your cousin Ana says the market is terrible right now.', aggressive: 'Fine. I won’t say anything, ever. Happy?', empathetic: 'I suppose I could ask about it differently. What would help?' },
      { assertive: 'Okay. Tell me about it properly sometime, then. Just us.', passive: 'Anyway, pass the potatoes.', aggressive: 'I don’t know why I bother.', empathetic: 'I’d like that. I am proud of you, you know. I just don’t say it well.' },
    ],
    closers: { resolved: 'Your mother agrees to ask rather than advise, and you’ve set up a one-to-one talk. Dinner moves on warmly.', partial: 'She heard you, partly. Expect a softer version of the same comment next week.', stalled: 'The pattern stays as it was. Next Sunday will probably go the same way.' },
    hints: ['Try: “When… I feel… What I’d like is…” It keeps the focus on you.', 'Acknowledge the care behind the comment without agreeing with the content.', 'Make a specific request, such as a different time or place to talk about it.'],
    alternatives: [
      { tone: 'Warm', text: 'I know this comes from love. When it comes up at dinner every week, I feel judged. Could we talk about it just the two of us, and let Sundays be Sundays?', why: 'Acknowledges intent, names the impact, asks for something specific.' },
      { tone: 'Direct', text: 'I’ve made my decision, and I’m happy with it. I’d like us to stop discussing it at family dinners.', why: 'Clear position and a clear request, with no defensiveness.' },
      { tone: 'Inviting', text: 'Can I tell you what I’m actually doing? I think it would worry you less if you knew more.', why: 'Shifts from defending to sharing, which often lowers the temperature.' },
    ],
    voiceDrafts: ['I know you care. When it comes up every Sunday, I feel judged. Can we talk about it just the two of us?', 'Mum, please, can we just not…', 'I’ve made my decision and I’m happy with it.'],
  },

  // ───────────── Career & Negotiation ─────────────
  {
    id: 'unfair-meeting', path: 'career', title: 'Criticised in the meeting', skill: 'Receiving criticism',
    situation: 'In the weekly team meeting, your manager Marcus says your launch deck “missed the mark” and “wasn’t thought through.” The figures he’s questioning came from his own brief.',
    objective: 'Respond confidently and professionally, correct the record without blame, and agree a next step.',
    characterId: 'marcus', minutes: 6, tier: 'free', difficulty: 'Intermediate', focus: ['regulation', 'assertiveness', 'clarity'],
    opener: 'Honestly, the launch deck missed the mark. The pricing slide wasn’t thought through, and the client noticed. What happened there?',
    beats: [
      { assertive: 'Hm. The brief said that? I’d have to check. Either way, it needs fixing before Thursday.', passive: 'Okay. Well, let’s make sure it doesn’t happen again.', aggressive: 'I don’t think this is the time to get defensive. Let’s keep it professional.', empathetic: 'Yes, it was awkward. So what’s your read on how it happened?' },
      { assertive: 'Fine. Send me the revised version by Wednesday and we’ll review it together.', passive: 'Good. I’ll need it redone. Can you have it by tomorrow?', aggressive: 'We can take this offline. I’m not doing this in front of everyone.', empathetic: 'That’s fair. Next time, flag it if the brief looks off. Wednesday works?' },
      { assertive: 'Good. And, look, I should have checked the brief before calling it out. Let’s move on.', passive: 'Great. Next item.', aggressive: 'Let’s move on. We’ll talk after.', empathetic: 'Appreciate you handling that well. Moving on.' },
    ],
    closers: { resolved: 'You corrected the record without making Marcus lose face, and left with an agreed next step. The room noticed how calmly you handled it.', partial: 'The meeting moved on, but the record wasn’t fully set straight. A short follow-up note would help.', stalled: 'The criticism stands unanswered, or the exchange became a public clash. Either way, it’s worth a private follow-up.' },
    hints: ['Pause and breathe before answering. A two-second pause reads as composure.', 'State the fact once, without blame: “The pricing came from the brief we agreed on.”', 'Close the loop with a concrete next step and a date.'],
    alternatives: [
      { tone: 'Composed', text: 'I hear the concern. The pricing came from the brief we agreed on, so let’s revisit those assumptions together. I can have a revised version by Wednesday.', why: 'Acknowledges, corrects the record once, and moves to action.' },
      { tone: 'Direct', text: 'I’d like to clarify one thing. Those figures were in the brief. I’m happy to own the fix. Can we take ten minutes after this to align?', why: 'Firm and professional, and it moves the detail out of the group setting.' },
      { tone: 'Collaborative', text: 'Agreed, it didn’t land with the client. I think we were working from different assumptions. Let’s compare notes and fix it before Thursday.', why: 'Frames it as a shared problem without conceding fault.' },
    ],
    voiceDrafts: ['I hear the concern. The pricing came from the brief we agreed on. I can have a revised version by Wednesday.', 'Sorry, I just thought, maybe I misunderstood the brief…', 'I’d like to clarify one thing: those figures were in the brief.'],
  },
  {
    id: 'salary-offer', path: 'career', title: 'Negotiating your offer', skill: 'Negotiating a salary',
    situation: 'Priya has offered you a Senior Product Manager role at $118,000. Your research puts the range at $128–142k, and you’re aiming for $135k.',
    objective: 'Counter with a specific number, anchor it in evidence, and stay warm while you hold your position.',
    characterId: 'priya', minutes: 8, tier: 'premium', difficulty: 'Advanced', focus: ['assertiveness', 'clarity', 'effectiveness'],
    opener: 'So, we’re really excited to have you. The offer is $118,000 base with our standard package. How does that sound?',
    beats: [
      { assertive: 'I appreciate you being direct. $135k is above where we’d planned. What’s that number based on?', passive: 'Great! So shall I send over the paperwork?', aggressive: 'I’d gently push back on the framing. We’ve been very fair here.', empathetic: 'Thank you. I’m glad you’re excited too. Is there anything about the offer you’d like to discuss?' },
      { assertive: 'That’s helpful context. I can probably get to $128k, and possibly a signing bonus. Would that work?', passive: 'Okay. I think $118k is really competitive for this level, honestly.', aggressive: 'If that’s the tone, I’m not sure we’re aligned on this.', empathetic: 'I appreciate that. Let me see what I can do. What number did you have in mind?' },
      { assertive: 'Okay. $132k plus a $5k signing bonus. That’s the top of what I can do. Shall we write it up?', passive: 'Great, I’ll get the offer letter over today.', aggressive: 'Let me take that back to the team. I’ll be in touch.', empathetic: 'Let’s say $130k, and I’ll ask about an early review at six months.' },
    ],
    closers: { resolved: 'You moved the offer meaningfully, with the relationship intact. Get the final terms in writing.', partial: 'You improved the offer slightly. Next time, anchor with a specific figure earlier.', stalled: 'You accepted the first number, or the talk stalled. Most first offers leave room. It’s worth practising this one again.' },
    hints: ['Thank her, then give a specific number. A range invites the low end.', 'Anchor in market data and the scope of the role, not personal need.', 'Silence after your number is fine. Let her respond first.'],
    alternatives: [
      { tone: 'Confident', text: 'Thank you, I’m excited about the role. Based on the scope and market data for senior PMs, I was expecting closer to $135,000. Is there flexibility there?', why: 'Gratitude, a specific anchor, evidence, and an open question.' },
      { tone: 'Collaborative', text: 'I’d love to make this work. If base is fixed, could we look at a signing bonus or an earlier salary review to bridge the gap?', why: 'Widens the levers when base pay is constrained.' },
      { tone: 'Direct', text: 'I’m ready to accept at $135,000.', why: 'Clean and confident. Signals you’ll sign today at that figure.' },
    ],
    voiceDrafts: ['Thank you, I’m excited. Based on the scope and market data, I was expecting closer to one hundred thirty-five thousand. Is there flexibility?', 'That sounds great, I mean, I guess it’s fine…', 'I’m ready to accept at one hundred thirty-five thousand.'],
  },
  {
    id: 'hard-feedback', path: 'career', title: 'Giving hard feedback', skill: 'Leadership communication',
    situation: 'Rafael, a strong engineer on your team, has missed three sprint commitments in a row. You need to address it in your one-to-one.',
    objective: 'Give specific feedback on behaviour and impact, listen to his side, and agree a plan.',
    characterId: 'rafael', minutes: 8, tier: 'premium', difficulty: 'Advanced', focus: ['clarity', 'empathy', 'effectiveness'],
    opener: 'Hey. So, you wanted to talk about the sprint? I know it’s been a bit messy.',
    beats: [
      { assertive: 'Yeah… I know. The integration work kept growing and I didn’t want to raise a flag too early.', passive: 'Oh, okay. So we’re good then?', aggressive: 'Wow. Okay. So this is a performance thing now?', empathetic: 'Honestly, I’ve been stuck on the API migration and I didn’t want to look like I couldn’t handle it.' },
      { assertive: 'That makes sense. I guess I could post blockers in stand-up earlier.', passive: 'Cool. I’ll try harder next sprint.', aggressive: 'The requirements kept changing, though. That’s not on me.', empathetic: 'That would help, actually. Maybe pairing with Lina on the migration?' },
      { assertive: 'Okay. Blockers by Wednesday, and we check in Friday. I can do that.', passive: 'Sure. Is that everything?', aggressive: 'Fine. Can I go now?', empathetic: 'Thanks for not making this a bigger thing. I’ll sort it.' },
    ],
    closers: { resolved: 'Rafael leaves with clear expectations, a plan, and his motivation intact. That’s good leadership communication.', partial: 'The message landed partly, but the plan is vague. Put a specific next step in writing.', stalled: 'Rafael is either unclear on the problem or feels attacked. Expect the pattern to continue.' },
    hints: ['Describe behaviour and impact: “Three commitments slipped, which delayed QA.”', 'Ask an open question and actually listen: “What’s getting in the way?”', 'End with an agreed action, an owner and a date.'],
    alternatives: [
      { tone: 'Clear', text: 'Three sprint commitments have slipped, which pushed QA back each time. I want to understand what’s going on. What’s getting in the way?', why: 'Behaviour, impact, curiosity. No labels or judgement of character.' },
      { tone: 'Supportive', text: 'You’re one of our strongest engineers, which is why I want to raise this. The last three sprints slipped. How can I help unblock you?', why: 'Grounds the feedback in respect and offers support.' },
      { tone: 'Action-led', text: 'Let’s agree that blockers go up in stand-up by Wednesday, and we check in each Friday. Does that feel workable?', why: 'Turns feedback into a concrete, shared plan.' },
    ],
    voiceDrafts: ['Three sprint commitments have slipped, which pushed QA back. What’s getting in the way?', 'It’s not a big deal, I just, maybe, wanted to mention it…', 'You’re one of our strongest engineers, which is why I want to raise this.'],
  },
  {
    id: 'scope-creep', path: 'career', title: 'Holding the line on scope', skill: 'Handling workplace conflict',
    situation: 'Nadia, a key client, calls demanding three new features before Friday’s launch, outside the signed scope.',
    objective: 'Protect the timeline and the relationship by offering options, not a flat refusal or a capitulation.',
    characterId: 'nadia', minutes: 10, tier: 'elite', difficulty: 'Expert', focus: ['regulation', 'effectiveness', 'assertiveness'],
    opener: 'Look, I need the export tool, the dashboard filters and SSO live by Friday. Leadership is asking. Can you make it happen or not?',
    beats: [
      { assertive: 'I don’t need a lesson in scope. I need a solution. What can you actually do by Friday?', passive: 'Perfect. I’ll tell leadership it’s happening.', aggressive: 'Excuse me? Do you know how much we’re paying you?', empathetic: 'Yes, it’s a lot of pressure. Leadership saw a competitor demo and panicked.' },
      { assertive: 'Okay. The export by Friday, the rest in two weeks. Put that in writing.', passive: 'Great, so all three. Thanks for being flexible.', aggressive: 'I’ll be escalating this to your director.', empathetic: 'Filters and export Friday, SSO later. I can sell that upstairs.' },
      { assertive: 'Fine. Send the change order today and I’ll sign it.', passive: 'Great. Friday, then.', aggressive: 'We’ll see.', empathetic: 'Thank you. Genuinely. This makes my week easier.' },
    ],
    closers: { resolved: 'You protected the launch with a clear option and a change order. Nadia leaves feeling helped, not refused.', partial: 'You avoided a blow-up but the commitment is fuzzy. Confirm the specifics in writing today.', stalled: 'You either promised the impossible or the call escalated. Both will cost you on Friday.' },
    hints: ['Acknowledge the pressure before the facts. It lowers the heat.', 'Offer two or three options with trade-offs. People accept choices more easily than refusals.', 'Confirm the agreement in writing.'],
    alternatives: [
      { tone: 'Steady', text: 'I understand leadership is pushing. All three by Friday would put the launch at risk. I can deliver export by Friday and the rest in two weeks under a change order. Which matters most to them?', why: 'Acknowledges pressure, names the risk and offers a path forward.' },
      { tone: 'Options-led', text: 'Here are two options: we launch Friday as planned and add these in sprint two, or we move launch a week and include export and filters.', why: 'Choices restore a sense of control.' },
      { tone: 'Firm', text: 'I want to help you look good on Friday, and that means not promising what we can’t deliver.', why: 'Aligns your no with her goal.' },
    ],
    voiceDrafts: ['I understand leadership is pushing. I can deliver export by Friday and the rest in two weeks. Which matters most?', 'Okay, sure, we’ll try to get it all done…', 'Here are two options we can work with.'],
  },

  // ───────────── Social Confidence ─────────────
  {
    id: 'networking-open', path: 'confidence', title: 'The first hello', skill: 'Networking',
    situation: 'At an industry mixer you’re standing by the drinks table next to Theo, who’s also alone and scrolling his phone.',
    objective: 'Open a conversation naturally, find one shared thread, and exit gracefully.',
    characterId: 'theo', minutes: 5, tier: 'free', difficulty: 'Beginner', focus: ['empathy', 'clarity'],
    opener: '(Theo glances up from his phone and gives a polite half-smile.) Oh, hi.',
    beats: [
      { assertive: 'Ha, yeah. I’m Theo. I do product design at a health-tech start-up. First one of these for me.', passive: 'Mm. Yeah.', aggressive: 'Uh… okay.', empathetic: 'Ha, honestly, a bit. I don’t really know anyone. I’m Theo, by the way.' },
      { assertive: 'Oh, nice. Do you work with designers much?', passive: 'Cool. (He glances back at his phone.)', aggressive: 'Right. Well, good luck with that.', empathetic: 'Ha, yes! That’s exactly it. The onboarding flow is a whole saga. What do you work on?' },
      { assertive: 'Definitely. Here, I’ll add you on LinkedIn. Good to meet you.', passive: 'Yeah. Nice to meet you.', aggressive: 'Sure.', empathetic: 'That would be great. Honestly, this made the evening.' },
    ],
    closers: { resolved: 'You opened easily, found common ground and left a door open. Theo will remember you.', partial: 'A pleasant exchange that didn’t go far. One more curious question would have opened it up.', stalled: 'The conversation didn’t take off. Openings get easier with practice.' },
    hints: ['Open with the shared situation: the event, the food, the venue.', 'Ask one open question about them, then follow their answer.', 'Exit warmly: “Lovely to meet you. Let’s stay in touch.”'],
    alternatives: [
      { tone: 'Easy', text: 'Hi, I’m Sam. I don’t know a soul here either. What brought you tonight?', why: 'Names the shared situation and invites a story.' },
      { tone: 'Curious', text: 'That’s a great conference lanyard. Were you at the design track today?', why: 'Uses an observation as a natural bridge.' },
      { tone: 'Graceful exit', text: 'It’s been really good chatting. I’ll let you mingle. Let’s connect on LinkedIn?', why: 'Leaves on a high note with a concrete next step.' },
    ],
    voiceDrafts: ['Hi, I’m Sam. I don’t know a soul here either. What brought you tonight?', 'Um, sorry, hi, I don’t mean to bother you…', 'Are you enjoying it so far?'],
  },
  {
    id: 'make-friend', path: 'confidence', title: 'From acquaintance to friend', skill: 'Making friends',
    situation: 'You’ve chatted with Maya after Saturday spin class for a month. You’d like to see her outside the gym.',
    objective: 'Suggest a specific plan, handle a vague answer, and make it easy to say yes.',
    characterId: 'maya', minutes: 5, tier: 'premium', difficulty: 'Intermediate', focus: ['assertiveness', 'clarity'],
    opener: 'That class was brutal. My legs are jelly. Same time next week?',
    beats: [
      { assertive: 'Oh, that’d be fun! My weeks are chaos lately, though.', passive: 'Ha, yeah. Okay, see you next week!', aggressive: 'Um… sure, I guess?', empathetic: 'Ha, exactly! And yes, I’d love that. When were you thinking?' },
      { assertive: 'Sunday morning actually works. That new place on Elm?', passive: 'Totally. We should, at some point!', aggressive: 'Okay. Maybe.', empathetic: 'Sunday works! I’ve wanted to try Elm Street Bakery.' },
      { assertive: 'Done. Sunday at 10. I’ll text you.', passive: 'Yeah. Okay, bye!', aggressive: 'Sure. See you.', empathetic: 'Love it. This is the most adult plan I’ve made all month.' },
    ],
    closers: { resolved: 'Sunday at 10, Elm Street. Specific plans turn acquaintances into friends.', partial: 'There’s interest, but no plan. Next time, offer a day and a place.', stalled: 'The invitation didn’t quite happen. A specific, low-stakes ask makes it easier.' },
    hints: ['Be specific: a day, a time and a place make yes easy.', 'If she says she’s busy, offer one concrete alternative.', 'Lightness helps. This is a coffee, not a proposal.'],
    alternatives: [
      { tone: 'Specific', text: 'Want to grab coffee after class on Sunday? There’s a new bakery on Elm I’ve been meaning to try.', why: 'Day, place and a reason. Easy to say yes to.' },
      { tone: 'Flexible', text: 'Totally get it. Would a quick coffee after Saturday’s class be easier?', why: 'Removes friction when someone is busy.' },
      { tone: 'Warm', text: 'I really enjoy our chats. It’d be nice to hang out somewhere that isn’t a bike.', why: 'Names the feeling simply. Openness invites openness.' },
    ],
    voiceDrafts: ['Want to grab coffee after class on Sunday? There’s a new bakery on Elm.', 'We should hang out sometime maybe, if you want, no pressure…', 'I really enjoy our chats.'],
  },
  {
    id: 'forgot-name', path: 'confidence', title: 'You forgot their name', skill: 'Awkward conversations',
    situation: 'Theo greets you warmly at a friend’s birthday. You met at a conference last month and you can’t remember his name.',
    objective: 'Recover gracefully, own the moment lightly, and keep the conversation going.',
    characterId: 'theo', minutes: 4, tier: 'premium', difficulty: 'Beginner', focus: ['regulation', 'empathy'],
    opener: 'Hey! Good to see you again! How did the rest of the conference go?',
    beats: [
      { assertive: 'Ha, no worries at all. It’s Theo. It was a blur of lanyards.', passive: 'So… did you end up at the closing talk?', aggressive: 'Oh. Right. Okay then.', empathetic: 'Ha, it’s Theo. And yes, total blur. Your talk about onboarding stuck with me, though.' },
      { assertive: 'How do you know Ines?', passive: 'Ah. Cool.', aggressive: 'Yeah. Anyway.', empathetic: 'Ha, yes, small world. How do you know Ines?' },
      { assertive: 'Great to reconnect. Let’s actually keep in touch this time.', passive: 'Nice. Well, I’ll grab a drink.', aggressive: 'Sure. See you around.', empathetic: 'Brilliant. I’ll introduce you to my partner. She’s in design too.' },
    ],
    closers: { resolved: 'A tiny moment of honesty made the reconnection warmer. Nobody minds a forgotten name owned with grace.', partial: 'You got through it, but the dodge was noticeable. Owning it lightly is usually easier.', stalled: 'The moment stayed awkward. Next time, a light admission resets it.' },
    hints: ['Own it lightly and early: “I’m so sorry, your name has escaped me.”', 'Follow with something you remember. It shows they mattered.', 'Then turn the attention to them with a question.'],
    alternatives: [
      { tone: 'Light', text: 'Great to see you! I’m embarrassed, your name has completely escaped me, but I remember your talk on onboarding.', why: 'Owns it and shows you remember something more meaningful.' },
      { tone: 'Smooth', text: 'Hi again! Remind me of your name? I want to get it right this time.', why: 'Frames the ask as respect.' },
      { tone: 'Warm', text: 'It’s so nice you came over. Remind me, how do you know Ines?', why: 'Keeps the conversation flowing while you listen for clues.' },
    ],
    voiceDrafts: ['Great to see you! I’m embarrassed, your name has escaped me, but I remember your talk.', 'Hey… you! Yeah, um, great, good to see you…', 'Remind me of your name? I want to get it right.'],
  },

  // ───────────── Relationships ─────────────
  {
    id: 'dishes', path: 'relationships', title: 'The dishes conversation', skill: 'Communicating expectations',
    situation: 'For the third week, Jamie’s dishes have piled up in the sink. You’ve been quietly washing them and you’re getting resentful.',
    objective: 'Raise it directly but warmly and agree on something specific, not a vague promise.',
    characterId: 'jamie', minutes: 5, tier: 'free', difficulty: 'Beginner', focus: ['clarity', 'assertiveness'],
    opener: 'Hey! What’s up? You look like you’ve got something on your mind.',
    beats: [
      { assertive: 'Oh. Yeah. My bad. I’ve been slammed this month.', passive: 'Oh, the sink? Yeah, I’ll get to it.', aggressive: 'Okay, “always” is a bit much. I did them on Tuesday.', empathetic: 'Ugh, yeah. You’ve been doing them, haven’t you? Sorry.' },
      { assertive: 'Same day works. Maybe a rota for the bins too?', passive: 'Totally. I’ll be better.', aggressive: 'Fine. Should I fill out a form, too?', empathetic: 'That’s fair. Before bed, then. Remind me if I forget the first week?' },
      { assertive: 'Deal. Thanks for saying something instead of stewing.', passive: 'Yep. Cool.', aggressive: 'Whatever. Noted.', empathetic: 'Deal. And I’ll make dinner Friday as an apology.' },
    ],
    closers: { resolved: 'You named the problem, avoided blame and agreed on something specific. Resentment has somewhere to go.', partial: 'Jamie agreed, but vaguely. A concrete “same day” makes follow-through likelier.', stalled: 'Either the point didn’t land or it turned into an argument. The sink will be full again by Sunday.' },
    hints: ['Describe the pattern, not the person: “Dishes have been staying in the sink.”', 'Say how it affects you in one line.', 'Ask for something you could check, such as “washed the same day.”'],
    alternatives: [
      { tone: 'Warm', text: 'Can I bring up something small? Dishes have been piling up and I’ve been doing them. Could we agree to wash our own the same day?', why: 'Names the pattern, the impact and a specific request.' },
      { tone: 'Direct', text: 'I need us to sort out the dishes. I’d like each of us to wash our own before bed.', why: 'Clear and short with a checkable agreement.' },
      { tone: 'Collaborative', text: 'Want to make a quick rota? Dishes, bins, bathroom. I’d rather fix it now than get grumpy.', why: 'Makes it a shared system rather than a complaint.' },
    ],
    voiceDrafts: ['Dishes have been piling up and I’ve been doing them. Could we agree to wash our own the same day?', 'It’s nothing really, just, maybe the dishes, if you get a chance…', 'I need us to sort out the dishes.'],
  },
  {
    id: 'feeling-unseen', path: 'relationships', title: 'Feeling unseen', skill: 'Expressing feelings',
    situation: 'Sofia scrolled her phone through most of your anniversary dinner. You felt hurt but said nothing. It’s the next morning.',
    objective: 'Share how you felt without accusing, and invite her perspective.',
    characterId: 'sofia', minutes: 7, tier: 'premium', difficulty: 'Intermediate', focus: ['empathy', 'regulation'],
    opener: 'Morning. You were quiet on the way home last night. Everything okay?',
    beats: [
      { assertive: 'Oh. I… didn’t realise. Work was blowing up and I didn’t want to deal with it later.', passive: 'Okay. If you say so.', aggressive: 'Wow. So I’m a terrible partner now?', empathetic: 'Yeah, I noticed you went quiet. I think I knew why, and I felt bad.' },
      { assertive: 'You’re right. That wasn’t fair to you. It was our night.', passive: 'Okay… well, let me know if something’s up.', aggressive: 'You could have said something at the time instead of sulking.', empathetic: 'I’m sorry. I think I’ve been using my phone to escape work stress.' },
      { assertive: 'Let’s redo it. Friday, phones in the coat pocket.', passive: 'Okay. Coffee?', aggressive: 'Fine. I’m going for a run.', empathetic: 'Thank you for telling me. Can we have a phone-free dinner this week?' },
    ],
    closers: { resolved: 'You shared the hurt without blame and Sofia met you there. The conversation brought you closer.', partial: 'Something was said, but the feeling wasn’t quite heard. Try naming it more plainly.', stalled: 'Either the feeling stayed hidden or it came out as an accusation. Both leave distance.' },
    hints: ['Start with your feeling: “I felt a bit lonely at dinner.”', 'Describe one specific moment, not a pattern of failings.', 'Ask: “How was it for you?” Then listen.'],
    alternatives: [
      { tone: 'Gentle', text: 'I felt a bit lonely at dinner last night when you were on your phone. It mattered to me. How was the evening for you?', why: 'Feeling, specific moment, curiosity. No blame.' },
      { tone: 'Honest', text: 'I want to be honest because I care about us. Last night I felt unseen, and I’d like to understand what was going on.', why: 'Frames the conversation as caring for the relationship.' },
      { tone: 'Forward', text: 'Could we have a phone-free dinner this week? Last night left me wanting more time with you.', why: 'Focuses on what you want, not what went wrong.' },
    ],
    voiceDrafts: ['I felt a bit lonely at dinner when you were on your phone. How was the evening for you?', 'It’s nothing, I’m fine, really…', 'I want to be honest because I care about us.'],
  },
  {
    id: 'fine-not-fine', path: 'relationships', title: 'When “fine” isn’t fine', skill: 'Noticing unhelpful patterns',
    situation: 'After a tense discussion about holiday plans, Sofia says “It’s fine” and goes quiet. This pattern often ends with days of distance.',
    objective: 'Notice the pattern without labelling her, slow things down, and create space to talk later.',
    characterId: 'sofia', minutes: 8, tier: 'premium', difficulty: 'Advanced', focus: ['empathy', 'regulation', 'effectiveness'],
    opener: 'It’s fine. Book whatever you want. I don’t care.',
    beats: [
      { assertive: '…I just don’t want to fight about it again.', passive: '(She nods and looks at her phone.)', aggressive: 'Right, so now I’m difficult. Great.', empathetic: 'I do care. I just feel like my opinion doesn’t count when we plan things.' },
      { assertive: 'Maybe. I don’t know. I just need some space right now.', passive: 'Mm.', aggressive: 'I’m not doing this right now.', empathetic: 'That… actually helps. I think I go quiet because I don’t want to seem demanding.' },
      { assertive: 'Okay. Tonight after dinner. I’ll try to say what I want.', passive: 'Sure.', aggressive: 'Whatever.', empathetic: 'Thanks for not pushing. Tonight, then. I’ll make tea.' },
    ],
    closers: { resolved: 'You noticed a pattern without blame, gave space and agreed a time to come back. That’s what breaks cycles.', partial: 'You avoided a fight, but the pattern may repeat. Naming it gently and setting a time helps.', stalled: 'The silence turned into distance or an argument. It may help to come back to it once you’re both calmer.' },
    hints: ['Describe what you notice, not what she is: “We both seem to shut down when plans come up.”', 'Offer space with a time to return: “Can we talk tonight?”', 'Avoid fixing it in the moment. Slowing down is the skill.'],
    alternatives: [
      { tone: 'Gentle', text: 'I don’t think it’s really fine, and that’s okay. I’d like to hear what you want. Can we come back to it tonight?', why: 'Names what you notice and gives space plus a time.' },
      { tone: 'Reflective', text: 'I notice we both shut down when we plan trips. I want to do it differently with you.', why: 'Describes a shared pattern with no labels.' },
      { tone: 'Reassuring', text: 'Your opinion matters to me here. Tell me one thing you’d love about this trip.', why: 'Lowers the stakes and invites a small step.' },
    ],
    voiceDrafts: ['I don’t think it’s really fine, and that’s okay. Can we come back to it tonight?', 'Okay… if you’re sure it’s fine…', 'I notice we both shut down when we plan trips.'],
  },

  // ───────────── Charisma & Etiquette ─────────────
  {
    id: 'small-talk', path: 'charisma', title: 'Small talk that goes somewhere', skill: 'Mastering small talk',
    situation: 'At a friend’s wedding reception, you’re seated beside Theo. You know no one at the table.',
    objective: 'Move past weather-and-work small talk into something genuinely interesting.',
    characterId: 'theo', minutes: 5, tier: 'free', difficulty: 'Beginner', focus: ['empathy', 'effectiveness'],
    opener: 'Lovely ceremony, wasn’t it? I’m Theo. I work with the groom.',
    beats: [
      { assertive: 'Ha, true. Product design. Mostly health apps.', passive: 'Yes. Very nice.', aggressive: 'Oh. Right.', empathetic: 'Right? The vows got me. Did you know them long?' },
      { assertive: 'Oh, definitely the people. Honestly, it’s nice to talk about something that isn’t work.', passive: 'Mm. Yes.', aggressive: 'Sure.', empathetic: 'Ha, good question. Probably the time we built a sauna out of a shipping container. Long story.' },
      { assertive: 'We should grab a drink at the bar later. I want to hear more.', passive: 'Ah, they’re serving dinner.', aggressive: '(He turns to the guest on his other side.)', empathetic: 'This is the best conversation I’ve had at a wedding. Thank you.' },
    ],
    closers: { resolved: 'You turned table small talk into a real conversation. That’s how people end up remembering you.', partial: 'Pleasant but polite. One curious follow-up would have opened it.', stalled: 'The conversation stayed on the surface. Ask about a story, not a fact.' },
    hints: ['Ask “how” and “what’s the story” questions, not yes/no ones.', 'Follow their energy. When their tone lifts, ask more.', 'Share a small, specific detail about yourself to keep it balanced.'],
    alternatives: [
      { tone: 'Curious', text: 'I’m Sam. I knew the bride from university. What’s the story of how you two met?', why: 'Invites a story and gives them something easy to tell.' },
      { tone: 'Playful', text: 'Best wedding tradition or worst? I’m torn on the bouquet toss.', why: 'Light, opinion-based questions are easy and fun to answer.' },
      { tone: 'Deepening', text: 'What do you enjoy most about your work, when it’s going well?', why: 'Moves past job titles into what people care about.' },
    ],
    voiceDrafts: ['Lovely to meet you. I knew the bride from university. What’s the story of how you two met?', 'Yes. Nice weather for it.', 'What do you enjoy most about your work when it’s going well?'],
  },
  {
    id: 'first-ninety', path: 'charisma', title: 'The first ninety seconds', skill: 'Memorable first impressions',
    situation: 'At a foundation gala, the host Eleanor Vance stops to greet you. She chairs the board you hope to join.',
    objective: 'Make a gracious, memorable impression: attentive, warm and brief, not self-promotional.',
    characterId: 'eleanor', minutes: 6, tier: 'premium', difficulty: 'Intermediate', focus: ['empathy', 'clarity'],
    opener: 'Good evening. I don’t believe we’ve met. Eleanor Vance. Thank you for coming tonight.',
    beats: [
      { assertive: 'How kind. And what drew you to the foundation?', passive: 'Mm. Do enjoy the evening.', aggressive: 'I see. Well. Excuse me a moment.', empathetic: 'You’re very kind to notice. The florist is a dear friend. What drew you to us?' },
      { assertive: 'That’s a thoughtful answer. We need people who understand the classroom side.', passive: 'Lovely.', aggressive: 'I see.', empathetic: 'How wonderful. My late husband taught for thirty years, you know.' },
      { assertive: 'Do find me after the speeches. I’d like to introduce you to our director.', passive: 'Well, enjoy the evening.', aggressive: 'Good evening.', empathetic: 'I hope we’ll see more of you. Do come to the spring lunch.' },
    ],
    closers: { resolved: 'You were attentive, gracious and brief. Eleanor has invited you in, the best possible outcome of ninety seconds.', partial: 'Polite, but unmemorable. One specific, warm detail would have lifted it.', stalled: 'The moment passed without connection. Curiosity about her usually beats talking about yourself.' },
    hints: ['Use her name once and thank her for something specific.', 'Make your “why” about the cause, not your CV.', 'Keep it brief. Leaving her wanting more is a gift.'],
    alternatives: [
      { tone: 'Gracious', text: 'Ms Vance, thank you for having me. The room is beautiful. I’ve admired the literacy programme for years.', why: 'Name, gratitude, a specific compliment and genuine interest.' },
      { tone: 'Purposeful', text: 'I taught for six years before moving into policy, so your classroom grants mean a great deal to me.', why: 'A brief personal link to the cause, not a pitch.' },
      { tone: 'Elegant exit', text: 'I mustn’t keep you, you have a room to greet. I hope we can continue this later.', why: 'Respects her time and leaves a door open.' },
    ],
    voiceDrafts: ['Ms Vance, thank you for having me. I’ve admired the literacy programme for years.', 'Hi, yes, hello, I’m, um, I work in policy, I applied for the board…', 'I mustn’t keep you. I hope we can continue this later.'],
  },
  {
    id: 'tell-me', path: 'charisma', title: '“So, tell me about yourself”', skill: 'Storytelling',
    situation: 'At a dinner party, Eleanor turns to you: “So, tell me about yourself.” The table goes quiet to listen.',
    objective: 'Tell a short, vivid story with a point, not a CV, and hand the conversation back.',
    characterId: 'eleanor', minutes: 7, tier: 'premium', difficulty: 'Advanced', focus: ['clarity', 'effectiveness'],
    opener: 'We’ve heard from everyone else. So, tell me about yourself.',
    beats: [
      { assertive: 'How unexpected. And what made you choose that over something safer?', passive: 'I see. And…?', aggressive: 'Goodness. Well.', empathetic: 'What a lovely way to put it. What did that teach you?' },
      { assertive: 'That’s rather wonderful. Do you still keep in touch with them?', passive: 'Mm, interesting.', aggressive: 'I see.', empathetic: 'I think everyone at this table has felt that at some point.' },
      { assertive: 'You tell a story beautifully. I’ll remember that one.', passive: 'Well, shall we have dessert?', aggressive: 'Shall we have dessert?', empathetic: 'Thank you. That was the best answer of the evening.' },
    ],
    closers: { resolved: 'A real story with a point, told briefly, then handed back. The table will remember you.', partial: 'Informative, but more résumé than story. A single moment and a feeling would bring it to life.', stalled: 'The answer didn’t land. Try one specific moment rather than a summary.' },
    hints: ['Start in a moment: “Three years ago I was standing in…”', 'Include one detail people can picture and one feeling.', 'Land the point in one line, then ask them a question.'],
    alternatives: [
      { tone: 'Vivid', text: 'Three years ago I quit a bank job to teach chess in a prison. I thought I’d teach strategy. I mostly learned patience. What about you? What’s surprised you lately?', why: 'A moment, a twist, a lesson, and a hand-back.' },
      { tone: 'Concise', text: 'I build software for hospitals. The best part is the night-shift nurses. They’re the toughest critics I’ve had.', why: 'Short and specific, with a human detail.' },
      { tone: 'Playful', text: 'The short version: I’ve moved countries four times and still can’t pack a suitcase properly.', why: 'Self-deprecating, light and memorable.' },
    ],
    voiceDrafts: ['Three years ago I quit a bank job to teach chess in a prison. I mostly learned patience. What’s surprised you lately?', 'Well, I went to university and then I worked in finance and then, um…', 'The short version: I’ve moved countries four times.'],
  },

  // ───────────── Emotional Intelligence ─────────────
  {
    id: 'reply-all', path: 'eq', title: 'The reply-all moment', skill: 'Responding, not reacting',
    situation: 'Dana corrects an error in your report on a reply-all to twenty people. Your face is hot. She stops by your desk.',
    objective: 'Notice your reaction, choose a measured response, and address the channel, not the person.',
    characterId: 'dana', minutes: 5, tier: 'premium', difficulty: 'Intermediate', focus: ['regulation', 'clarity'],
    opener: 'Hey, saw my email? Just wanted to make sure the numbers were right before the board pack.',
    beats: [
      { assertive: 'Oh. I guess I didn’t think about the reply-all part.', passive: 'Cool. Just looking out for the team!', aggressive: 'Okay, I was trying to help. You don’t have to make it a thing.', empathetic: 'Yeah, I can see that might have stung. I didn’t mean it that way.' },
      { assertive: 'Fair. Next time I’ll message you first.', passive: 'Anyway, glad it’s fixed.', aggressive: 'Fine. I won’t bother next time.', empathetic: 'Of course. And the report was solid otherwise.' },
      { assertive: 'Okay. Sorry if it felt public.', passive: 'See you at stand-up.', aggressive: 'Whatever.', empathetic: 'Thanks for being cool about it.' },
    ],
    closers: { resolved: 'You thanked her for the catch and set a clear preference for next time, calmly and without score-keeping.', partial: 'You stayed calm, but your preference wasn’t stated. It may happen again.', stalled: 'The reaction took over, or the issue went unsaid. Try the pause-then-respond approach again.' },
    hints: ['Notice the heat and give it a beat. You don’t have to answer instantly.', 'Thank the substance: catching the error was useful.', 'Then state your preference for next time, once.'],
    alternatives: [
      { tone: 'Measured', text: 'Thanks for catching that, the numbers matter. Next time, could you message me first? I’d rather fix it before it goes to the whole list.', why: 'Separates the help from the channel and makes a clear request.' },
      { tone: 'Brief', text: 'Good catch. Let’s keep corrections one-to-one going forward.', why: 'Short, steady and forward-looking.' },
      { tone: 'Curious', text: 'I appreciate the eye for detail. Was there a reason it went to everyone?', why: 'Gives her the benefit of the doubt and opens a conversation.' },
    ],
    voiceDrafts: ['Thanks for catching that. Next time, could you message me first?', 'Oh, sorry, yeah, totally my fault, sorry…', 'Good catch. Let’s keep corrections one-to-one going forward.'],
  },
  {
    id: 'passed-over', path: 'eq', title: 'Seeing it their way', skill: 'Understanding perspectives',
    situation: 'Rafael just learned a teammate got the tech-lead role he wanted. He’s visibly upset in your one-to-one.',
    objective: 'Understand his perspective before explaining yours, and keep the door open for his growth.',
    characterId: 'rafael', minutes: 7, tier: 'premium', difficulty: 'Advanced', focus: ['empathy', 'regulation'],
    opener: 'I’ll be honest, I don’t get it. I’ve been here longer than Lina. What did I do wrong?',
    beats: [
      { assertive: 'So you’re saying it’s about communication? I don’t even know what that means.', passive: 'So… that’s it then?', aggressive: 'Great. So I’m not good enough. Got it.', empathetic: 'Yeah. It just felt like everyone knew but me.' },
      { assertive: 'Okay. Can you give me an example?', passive: 'Right. Okay.', aggressive: 'Sounds like the decision was made months ago.', empathetic: 'I guess I never thought of stakeholder updates as my job.' },
      { assertive: 'Okay. Let’s set some goals. I want this next time.', passive: 'Fine.', aggressive: 'I need to think about whether I see a future here.', empathetic: 'Thanks for listening. I’m still gutted, but I feel less blindsided.' },
    ],
    closers: { resolved: 'Rafael felt heard first and then understood the path forward. That keeps good people.', partial: 'He has the facts, but may not feel heard. Lead with understanding next time.', stalled: 'He left feeling judged or dismissed. A follow-up conversation is worth it.' },
    hints: ['Reflect before explaining: “It sounds like this came as a shock.”', 'Ask what he understands before you share your view.', 'Point to a concrete next step for his growth.'],
    alternatives: [
      { tone: 'Empathic', text: 'It sounds like this caught you off guard, and that it really matters to you. Can you tell me more about how you’re seeing it?', why: 'Reflects the feeling and invites his perspective before yours.' },
      { tone: 'Honest', text: 'You didn’t do anything wrong. Lina’s been leading stakeholder updates, which was a big factor. I want to help you build that.', why: 'Clear reasons without diminishing him.' },
      { tone: 'Forward', text: 'Let’s map what tech lead looks like and set two goals for the next quarter.', why: 'Turns disappointment into a path.' },
    ],
    voiceDrafts: ['It sounds like this caught you off guard. Can you tell me more about how you’re seeing it?', 'Well, it wasn’t really my call, I just…', 'You didn’t do anything wrong. I want to help you build toward it.'],
  },
  {
    id: 'heated-call', path: 'eq', title: 'Steady when it’s heated', skill: 'Managing emotional reactions',
    situation: 'Nadia calls, furious: a bug in last night’s release broke her campaign page during a live promotion.',
    objective: 'Stay steady, acknowledge the impact, avoid defensiveness and commit to a clear next step.',
    characterId: 'nadia', minutes: 8, tier: 'elite', difficulty: 'Expert', focus: ['regulation', 'empathy', 'effectiveness'],
    opener: 'Our campaign page has been down for an hour. During a live promotion. Do you understand what this is costing us?',
    beats: [
      { assertive: 'Fine. How long until it’s fixed? I need a time.', passive: 'Sorry doesn’t fix my page.', aggressive: 'Don’t you dare tell me to calm down.', empathetic: 'Yes. It’s bad. My CEO is asking me every ten minutes.' },
      { assertive: 'Okay. Thirty minutes. I’ll hold you to that.', passive: 'So you don’t know? Great.', aggressive: 'I’m escalating this.', empathetic: 'Okay. Thank you. A clear update helps.' },
      { assertive: 'Send me the incident summary when it’s done.', passive: 'Just fix it.', aggressive: 'We’ll be reviewing the contract.', empathetic: 'Thanks for not making excuses. I appreciate that.' },
    ],
    closers: { resolved: 'You stayed steady under pressure, owned the impact and gave clear timelines. That’s what rebuilds trust.', partial: 'You kept it from escalating, but the commitment needed more specifics.', stalled: 'The call escalated or ended without a plan. Practise the acknowledge–own–act sequence.' },
    hints: ['Lower your pace and volume. Calm is contagious.', 'Acknowledge the impact before any explanation.', 'Give a specific time for the next update.'],
    alternatives: [
      { tone: 'Steady', text: 'You’re right, this is serious, and I’m sorry it happened during your promotion. We’ve identified the issue and expect a fix within thirty minutes. I’ll update you every fifteen.', why: 'Acknowledge, own, act, with specific times.' },
      { tone: 'Grounded', text: 'I understand. Let me tell you exactly what we’re doing right now.', why: 'Moves from emotion to action without dismissing it.' },
      { tone: 'Ownership', text: 'This is on us. Once it’s fixed, I’ll send a full incident summary and what we’re changing.', why: 'Clear ownership without excuses.' },
    ],
    voiceDrafts: ['You’re right, this is serious. We expect a fix within thirty minutes and I’ll update you every fifteen.', 'It’s not really our fault, the deploy…', 'I understand. Let me tell you exactly what we’re doing right now.'],
  },
];

export const scenarioById = (id: string, custom: Scenario[] = []) =>
  SCENARIOS.find((s) => s.id === id) ?? custom.find((s) => s.id === id);

export const DIFFICULTIES = ['Beginner', 'Intermediate', 'Advanced', 'Expert'] as const;
