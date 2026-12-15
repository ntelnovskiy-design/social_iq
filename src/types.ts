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
  goalId?: string;
  stepId?: string;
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

// ───────── Goals (v2) ─────────

export type GoalStatus = 'active' | 'paused' | 'done' | 'archived';
export type StepStatus = 'planned' | 'rehearsed' | 'scheduled' | 'done';

export interface Woop {
  wish: string;
  outcome: string;
  obstacle: string;
  plan: string; // "If …, then I will …"
}

export interface ConversationStep {
  id: string;
  counterpart: { name?: string; role: string; style: string };
  objective: string;
  title: string;
  /** Either a library scenario id, or a scenario generated for this step. */
  scenarioId: string;
  scenario?: Scenario;
  dueDate?: string; // local YYYY-MM-DD for the real conversation
  status: StepStatus;
  sessionIds: string[];
  realOutcome?: { result: 'well' | 'partly' | 'not-yet'; note?: string; date: string };
}

export interface Sticker {
  id: string;
  kind: 'generated' | 'milestone' | 'note';
  art?: string; // key into the sticker art set
  palette?: number;
  label: string;
  prompt?: string;
  stepId?: string;
  x: number; // % of board width
  y: number; // % of board height
  rot: number;
  scale: number;
}

export interface Goal {
  id: string;
  title: string;
  why?: string;
  deadline?: string;
  path: PathId;
  woop: Woop;
  steps: ConversationStep[];
  stickers: Sticker[];
  status: GoalStatus;
  createdAt: number;
  completedAt?: number;
}

/** Communication preferences from a short Big Five–inspired questionnaire. 0–100. Not a type, not a diagnosis. */
export interface WorkStyle {
  directness: number; // diplomatic ↔ direct
  sociability: number; // reserved ↔ outgoing
  planning: number; // improvise ↔ plan ahead
  processing: number; // need time to process ↔ respond quickly
  answeredAt: number;
}

export interface AppState {
  version: 2;
  goals: Goal[];
  workStyle?: WorkStyle;
  stickerUsage: { month: string; count: number };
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
