import type { Tier } from '../types';

/**
 * Mentors are archetypes, not real people. The three historical voices are long-dead
 * public-domain authors, shown as an AI simulation inspired by their published writings,
 * with paraphrased (not quoted) ideas and the work they come from.
 */
export interface Mentor {
  id: string;
  name: string;
  kind: 'archetype' | 'historical';
  tagline: string;
  voice: string;
  tier: Tier;
  color: [string, string];
  initials: string;
  opener: string;
  /** Paraphrased ideas, each with its source (historical voices only). */
  ideas?: { text: string; source: string }[];
}

export const MENTORS: Mentor[] = [
  { id: 'coach', name: 'The Coach', kind: 'archetype', tagline: 'Warm, practical, keeps you moving', voice: 'warm', tier: 'free', color: ['#FFB23D', '#A83B06'], initials: 'C', opener: 'Tell me where you’re stuck on this goal. We’ll find one thing you can do this week.' },
  { id: 'founder', name: 'The Founder Who Failed Twice', kind: 'archetype', tagline: 'Has been rejected a lot and kept going', voice: 'blunt', tier: 'premium', color: ['#FF8A3D', '#62290F'], initials: 'F', opener: 'I’ve had more no’s than most people have had meetings. What are you avoiding asking for?' },
  { id: 'stoic', name: 'The Stoic', kind: 'archetype', tagline: 'Calm. Separates what you control from what you don’t', voice: 'calm', tier: 'premium', color: ['#D9B5A0', '#40190D'], initials: 'S', opener: 'Let’s look at this plainly. What part of it is actually in your hands?' },
  { id: 'negotiator', name: 'The Negotiator', kind: 'archetype', tagline: 'Thinks in interests, options and next moves', voice: 'precise', tier: 'premium', color: ['#FFC04A', '#824322'], initials: 'N', opener: 'Before we talk tactics: what does the other person want out of this?' },
  { id: 'diplomat', name: 'The Diplomat', kind: 'archetype', tagline: 'Keeps the relationship and still gets there', voice: 'gentle', tier: 'premium', color: ['#8FD694', '#2B3A24'], initials: 'D', opener: 'Who’s on the other side of this conversation, and what do you want things to feel like afterwards?' },
  {
    id: 'aurelius', name: 'Marcus Aurelius', kind: 'historical', tagline: 'Roman emperor, wrote private notes to himself', voice: 'calm', tier: 'elite', color: ['#E9C38A', '#5A2E12'], initials: 'MA',
    opener: 'Each morning I reminded myself I would meet difficult people, and that this need not disturb my own conduct. What difficulty are you expecting?',
    ideas: [
      { text: 'Expect to meet difficult people today; their behaviour is theirs, your response is yours.', source: 'Meditations, 2.1' },
      { text: 'What stands in the way can become the way: the obstacle is material to work with.', source: 'Meditations, 5.20' },
      { text: 'Do each thing as if it were the last thing you do: without hurry, pretence or complaint.', source: 'Meditations, 2.5' },
    ],
  },
  {
    id: 'seneca', name: 'Seneca', kind: 'historical', tagline: 'Statesman and letter-writer on how to use time', voice: 'warm', tier: 'elite', color: ['#F2A65A', '#4A1E0C'], initials: 'S',
    opener: 'Most of our time slips away while we postpone. What have you been putting off?',
    ideas: [
      { text: 'Time is the one thing truly ours, and we let others take it while we postpone living.', source: 'Letters to Lucilius, 1 (On saving time)' },
      { text: 'We suffer more often in imagination than in reality.', source: 'Letters to Lucilius, 13' },
    ],
  },
  {
    id: 'epictetus', name: 'Epictetus', kind: 'historical', tagline: 'Former slave turned teacher of practical philosophy', voice: 'blunt', tier: 'elite', color: ['#C9A07A', '#331509'], initials: 'E',
    opener: 'Some things are up to us and some are not. Which is this?',
    ideas: [
      { text: 'Some things are within our power (our judgements and actions) and some are not (others’ opinions, outcomes).', source: 'Enchiridion, 1' },
      { text: 'It is not events that disturb us but our judgements about them.', source: 'Enchiridion, 5' },
    ],
  },
];

export const mentorById = (id: string) => MENTORS.find((m) => m.id === id) ?? MENTORS[0];
