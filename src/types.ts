export interface ParsedSermon {
  title: string | null;
  themes: string[];
  references: string[];
  /** Markdown body after frontmatter and H1 have been removed. */
  body: string;
  warnings: string[];
}

export interface DayPlan {
  id: string;
  title: string;
  purpose: string;
  scripture: string;
  scriptureNote: string;
  timeEstimate: string;
  steps: string[];
  prompts: string[];
  prayer: string;
  completed: boolean;
}

export interface FormationPlan {
  thesis: string;
  principalRef: string;
  days: DayPlan[];
  curated: boolean;
}

export type Screen = "import" | "review" | "plan";

export interface AppState {
  version: 1;
  screen: Screen;
  sermonRaw: string | null;
  principalRef: string | null;
  thesis: string | null;
  plan: FormationPlan | null;
}

export const GUARDRAIL =
  "A note before you begin: this plan is a devotional aid, not counselling or spiritual direction. " +
  "If the week surfaces destabilising material — persistent despair, trauma memories, thoughts of harm — please bring it to a pastor, doctor, or qualified clinician. " +
  "You do not process heavy things alone here, and slowing down is wisdom, not weakness.";
