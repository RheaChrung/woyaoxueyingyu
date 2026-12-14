export type TrackId = "crypto" | "finance" | "ai";
export type NodeType = "lesson" | "practice" | "chest" | "unit_test";
export type ExerciseKind =
  | "choose_meaning"
  | "match_pairs"
  | "fill_blank"
  | "spell"
  | "scenario";
export type DebtorStage =
  | "checked_in"
  | "day_nudge"
  | "night_debt"
  | "miss_1"
  | "miss_2"
  | "miss_3"
  | "miss_5"
  | "miss_7"
  | "miss_long"
  | "returned";

export interface Term {
  id: string;
  en: string;
  zh: string;
  track: TrackId;
  tags: string[];
  tip?: string;
}

export interface PathNode {
  id: string;
  index: number;
  type: NodeType;
  unitId: string;
  lessonId?: string;
  locked?: boolean;
}

export interface Unit {
  id: string;
  sectionId: string;
  title: string;
  subtitle: string;
  nodeIds: string[];
}

export interface Section {
  id: string;
  title: string;
  order: number;
}

export interface ExercisePlanItem {
  kind: ExerciseKind;
  termId?: string;
  termIds?: string[];
  context?: string;
}

export interface Lesson {
  id: string;
  title: string;
  termIds: string[];
  exercisePlan: ExercisePlanItem[];
}

export type ChestReward = { kind: "xp" | "heart" | "avatar"; amount: number };

export interface Progress {
  trackId: TrackId;
  completedNodeIds: string[];
  nodeStars?: Record<string, number>;
  reviewStars?: number;
  daily?: { date: string; lessons: number; perfect: number; chestClaimed: boolean; chestReward?: ChestReward };
  unlockedAvatarIds?: number[];
  xp: number;
  spentXp?: number;
  hearts: number;
  streakCount: number;
  checkInDates?: string[];
  repairedDates?: string[];
  lastActiveDate: string | null;
  wrongTermIds: string[];
  seenTermIds?: string[];
  /** YYYY-MM-DD of the last time hearts changed (lost / refilled); drives next-day refill */
  heartsDate?: string | null;
}

export interface TrackMeta {
  id: TrackId;
  name: string;
  blurb: string;
  available: boolean;
}

export const APP_NAME = "我要学英语";
export const MAX_HEARTS = 5;
export const STORAGE_KEY = "wyxyy.progress.v1";
