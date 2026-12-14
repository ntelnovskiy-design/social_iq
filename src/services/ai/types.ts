import type { ChatMsg, Difficulty, Scenario, TurnAnalysis, Scores } from '../../types';

/**
 * Integration seam for real AI. The prototype ships with `mockEngine`, a scripted,
 * rule-based simulation that needs no network or keys. A production build would
 * implement these interfaces against an LLM endpoint on your own backend.
 */
export interface ConversationContext {
  scenario: Scenario;
  difficulty: Difficulty;
  history: ChatMsg[];
}

export type Mood = 'receptive' | 'neutral' | 'guarded' | 'defensive';

export interface CharacterTurn {
  text: string;
  mood: Mood;
  done: boolean;
  outcome?: 'resolved' | 'partial' | 'stalled';
}

export interface ConversationEngine {
  readonly simulated: boolean;
  analyzeTurn(text: string, ctx: ConversationContext): TurnAnalysis;
  respond(ctx: ConversationContext, analysis: TurnAnalysis): Promise<CharacterTurn>;
  feedback(ctx: ConversationContext): SessionFeedback;
}

export interface SessionFeedback {
  scores: Scores;
  overall: number;
  outcome: 'resolved' | 'partial' | 'stalled';
  wentWell: string[];
  improve: string[];
  bestLine?: string;
  rewrite?: { original: string; improved: string };
  headline: string;
}

export interface CoachAnalysis {
  context: string;
  readings: { title: string; text: string; likelihood: 'Plausible' | 'Possible' | 'Less likely' }[];
  observations: string[];
  responses: { tone: string; text: string }[];
  scenario: Scenario;
}

export interface CoachService {
  readonly simulated: boolean;
  analyze(input: string): Promise<CoachAnalysis>;
}
