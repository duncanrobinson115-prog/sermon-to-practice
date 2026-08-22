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
  "A note before you begin: this tool is in alpha. It should never replace the time you spend reading, praying, and discerning whether a formation plan is appropriate for your community. " +
  "AI helped build this tool, but it cannot do your pastoral work for you. When engaging challenging topics, create appropriate space for people to process their feelings safely and honestly. " +
  "Be prayerful and faithful, and take the time, as the Spirit leads, to discern, edit, or reject what is generated.";
