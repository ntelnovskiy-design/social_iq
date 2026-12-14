import type { PathId, SkillKey } from '../types';

export interface PathInfo {
  id: PathId;
  name: string;
  short: string;
  blurb: string;
  topics: string[];
  tone: string; // background tint
  ink: string; // accent ink
}

export const PATHS: PathInfo[] = [
  { id: 'boundaries', name: 'Personal Boundaries', short: 'Boundaries', blurb: 'Say no without guilt and ask for what you need.', topics: ['Saying no without guilt', 'Responding to disrespect', 'Passive-aggressive behaviour', 'Expressing needs confidently'], tone: '#3B2213', ink: '#FFB46B' },
  { id: 'career', name: 'Career & Negotiation', short: 'Career', blurb: 'Negotiate, push back and lead with composure.', topics: ['Negotiating a salary', 'Difficult managers', 'Receiving criticism', 'Workplace conflict', 'Leadership communication'], tone: '#33240F', ink: '#FFD166' },
  { id: 'confidence', name: 'Social Confidence', short: 'Confidence', blurb: 'Walk into rooms and start conversations with ease.', topics: ['Meeting new people', 'Making friends', 'Networking', 'Awkward moments'], tone: '#1F2A1A', ink: '#8FD694' },
  { id: 'relationships', name: 'Relationships', short: 'Relationships', blurb: 'Talk about feelings and expectations without a fight.', topics: ['Expressing feelings', 'Resolving conflict', 'Communicating expectations', 'Noticing unhelpful patterns'], tone: '#3A1C17', ink: '#FF8F7A' },
  { id: 'charisma', name: 'Charisma & Etiquette', short: 'Charisma', blurb: 'Make an impression people remember for the right reasons.', topics: ['First impressions', 'Small talk', 'Storytelling', 'Speaking elegantly', 'Formal events'], tone: '#382810', ink: '#FFC94D' },
  { id: 'eq', name: 'Emotional Intelligence', short: 'Emotional IQ', blurb: 'Respond instead of react, and read the room.', topics: ['Managing reactions', 'Other perspectives', 'Responding, not reacting', 'Recognising patterns'], tone: '#1B2826', ink: '#7FD1C7' },
];

export const pathById = (id: PathId) => PATHS.find((p) => p.id === id)!;

export const SKILLS: { key: SkillKey; label: string; short: string; desc: string }[] = [
  { key: 'assertiveness', label: 'Assertiveness', short: 'Assert', desc: 'Stating your position plainly, without apology or attack.' },
  { key: 'clarity', label: 'Clarity', short: 'Clarity', desc: 'Being specific and concise so the other person knows what you mean.' },
  { key: 'empathy', label: 'Empathy', short: 'Empathy', desc: 'Showing you understand the other person’s view, even when you disagree.' },
  { key: 'regulation', label: 'Emotional regulation', short: 'Composure', desc: 'Staying steady in tone when the conversation gets tense.' },
  { key: 'effectiveness', label: 'Communication effectiveness', short: 'Impact', desc: 'Moving the conversation toward an outcome you want.' },
];

export const CHALLENGES = [
  'I over-apologise or over-explain',
  'I go quiet when there is conflict',
  'I agree to things I don’t want to do',
  'I get defensive when criticised',
  'Small talk feels forced',
  'I struggle to ask for more money',
  'I replay conversations for days',
  'I come across more harshly than I mean to',
];

export const CONFIDENCE_ITEMS = [
  { id: 'no', label: 'Saying no to someone I like' },
  { id: 'feedback', label: 'Hearing criticism of my work' },
  { id: 'strangers', label: 'Talking to people I don’t know' },
  { id: 'feelings', label: 'Telling someone how I feel' },
];
