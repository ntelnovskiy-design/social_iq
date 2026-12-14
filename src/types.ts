export type SkillKey = 'assertiveness' | 'clarity' | 'empathy' | 'regulation' | 'effectiveness';
export type PathId = 'boundaries' | 'career' | 'confidence' | 'relationships' | 'charisma' | 'eq';
export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
export type Tier = 'free' | 'premium' | 'elite';
export type Stance = 'assertive' | 'passive' | 'aggressive' | 'empathetic';
export type Scores = Record<SkillKey, number>;

export interface AvatarSpec {
  bg: string;
  skin: string;
  hair: string;
  style: 'short' | 'long' | 'bun' | 'curly' | 'crop' | 'wave' | 'bald';
  top: string;
  glasses?: boolean;
  /** Optional real headshot (data: URI or bundled file). Replaces the illustrated portrait when set. */
  photo?: string;
}

export interface Character {
  id: string;
  name: string;
  role: string;
  style: string;
  styleNote: string;
  avatar: AvatarSpec;
  /** Extra resistance lines used at higher difficulty levels. */
  pushback: string[];
  voice?: { pitch: number; rate: number };
}

/** One exchange: how the character answers, depending on how the user came across. */
export type Beat = Record<Stance, string>;

export interface AltResponse {
  tone: string;
  text: string;
  why: string;
}

export interface Scenario {
  id: string;
  path: PathId;
  title: string;
  skill: string;
  situation: string;
  objective: string;
  characterId: string;
  minutes: number;
  tier: Tier;
  difficulty: Difficulty;
  focus: SkillKey[];
  opener: string;
  beats: Beat[];
  closers: { resolved: string; partial: string; stalled: string };
  hints: string[];
  alternatives: AltResponse[];
  /** Phrases the simulated voice transcript can offer. */
  voiceDrafts: string[];
  custom?: boolean;
}

export interface ChatMsg {
  id: string;
  from: 'character' | 'user' | 'system';
  text: string;
  analysis?: TurnAnalysis;
}

export interface TurnAnalysis {
  stance: Stance;
  scores: Scores;
  flags: string[];
  nudge?: string;
}

export interface SessionRecord {
  id: string;
  scenarioId: string;
  title: string;
  path: PathId;
  date: string; // local YYYY-MM-DD
  ts: number;
  difficulty: Difficulty;
  minutes: number;
  scores: Scores;
  overall: number;
  outcome: 'resolved' | 'partial' | 'stalled';
  sample?: boolean;
  transcript?: ChatMsg[];
}

export interface Profile {
  name: string;
  goals: PathId[];
  challenges: string[];
  confidence: Record<string, number>;
  sessionLength: 5 | 10 | 15;
  mode: 'text' | 'voice';
  hints: boolean;
  difficulty: Difficulty;
  reminders: boolean;
  reminderTime: string;
  weeklyInsights: boolean;
  newScenarios: boolean;
}

export interface AppState {
  version: 1;
  onboarded: boolean;
  profile: Profile;
  tier: Tier;
  renewsOn?: string;
  cancelAtPeriodEnd?: boolean;
  sessions: SessionRecord[];
  privacy: { saveTranscripts: boolean; shareForResearch: boolean };
  usage: { date: string; count: number };
  customScenarios: Scenario[];
}
