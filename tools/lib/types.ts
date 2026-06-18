export type RawLine = Record<string, unknown>;

export interface UsageTokens {
  input: number;
  output: number;
  cacheRead: number;
  cacheCreation: number;
}

export interface Aggregate {
  sessionIds: Set<string>;
  events: number;
  byType: Record<string, number>;
  toolUses: Record<string, number>;
  fileExts: Record<string, number>;
  models: Record<string, number>;
  hours: number[]; // length 24, local-time histogram of assistant events
  tokens: UsageTokens;
  toolErrors: number;
  userMessages: number; // genuine free-text user prompts (non-meta)
  userCorrections: number; // subset of userMessages matching correction heuristic
  projects: Record<string, number>; // project dir -> session count
  byDate: Record<string, number>; // YYYY-MM-DD -> event count
}
