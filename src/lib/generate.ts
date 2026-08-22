import type { DayPlan, FormationPlan, ParsedSermon } from "../types";
import { SAMPLE_CURATED_DAYS } from "./sample-plan";
import { SAMPLE_SERMON_RAW } from "./sampleSermon";
import { parseSermon } from "./parse";

export const SAMPLE_SERMON_TITLE = "We Are Known for our Love";

/**
 * The curated sample plan is built around the Matthew 22 spine; it is only
 * used when the user keeps that spine as the principal reference.
 */
export const SAMPLE_SPINE_REFERENCES = ["Matthew 22:37-40", "Matthew 22:34-40"];
const BUNDLED_SAMPLE = parseSermon(SAMPLE_SERMON_RAW).sermon;

export class EmptySermonError extends Error {
  constructor() {
    super("Cannot generate a plan from an empty sermon. Import a sermon with a title, body, or references first.");
    this.name = "EmptySermonError";
  }
}

/**
 * Generate a deterministic, editable seven-day formation plan.
 * For the bundled sample sermon with its Matthew 22 spine kept, a curated
 * plan is returned; every other selection — including other references
 * inside the sample — receives the generic template plan honouring the
 * chosen principal reference.
 */
export function generatePlan(sermon: ParsedSermon, principalRef: string | null, thesis: string): FormationPlan {
  if (!sermon.title && !sermon.body.trim() && sermon.references.length === 0) {
    throw new EmptySermonError();
  }
  const ref = principalRef ?? sermon.references[0] ?? "the sermon's passage";
  const curated = isSampleSermon(sermon) && isSampleSpineSelection(ref);
  const days = curated ? cloneDays(SAMPLE_CURATED_DAYS) : buildGenericDays(sermon, ref);
  return { thesis: thesis || defaultThesisFor(sermon, ref), principalRef: ref, days, curated };
}

export function isSampleSermon(sermon: ParsedSermon): boolean {
  return (
    normalizeTitle(sermon.title ?? "") === normalizeTitle(SAMPLE_SERMON_TITLE) &&
    normalizeBody(sermon.body) === normalizeBody(BUNDLED_SAMPLE.body)
  );
}

/** Choose the intended initial spine without overriding a later user choice. */
export function defaultPrincipalReference(sermon: ParsedSermon): string | null {
  if (isSampleSermon(sermon)) {
    const matthew22 = sermon.references.find((ref) => isSampleSpineSelection(ref));
    if (matthew22) return matthew22;
  }
  return sermon.references[0] ?? null;
}

function isSampleSpineSelection(principalRef: string | null): boolean {
  if (!principalRef) return false;
  const norm = principalRef.replace(/[–—]/g, "-").toLowerCase().replace(/\s+/g, " ").trim();
  return SAMPLE_SPINE_REFERENCES.some((r) => r.toLowerCase() === norm);
}

function normalizeTitle(title: string): string {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function normalizeBody(body: string): string {
  return body.replace(/\s+/g, " ").trim();
}

function defaultThesisFor(sermon: ParsedSermon, ref: string): string {
  if (sermon.title) return `${sermon.title} — received and practised through ${ref}.`;
  return `A week shaped by ${ref}.`;
}

function cloneDays(days: DayPlan[]): DayPlan[] {
  return days.map((d) => ({ ...d }));
}

const ARCHETYPES = [
  { title: "Read in context", minutes: 20 },
  { title: "Receive grace", minutes: 15 },
  { title: "Examine motives without shame", minutes: 15 },
  { title: "Practise neighbour-love concretely", minutes: 20 },
  { title: "Attend to relationships and responsibility", minutes: 20 },
  { title: "Practise in community", minutes: 25 },
  { title: "Sabbath review and rule of life", minutes: 30 },
] as const;

function buildGenericDays(sermon: ParsedSermon, ref: string): DayPlan[] {
  const themes = sermon.themes.length ? sermon.themes.join(", ") : "the sermon's themes";
  const contextOf = (r: string) => `${r} — read the surrounding passage in its immediate context`;
  const builders: Array<(a: (typeof ARCHETYPES)[number]) => Omit<DayPlan, "id" | "completed">> = [
    (a) => ({
      title: a.title,
      purpose: "Let Scripture, not the sermon alone or your impressions, set the agenda for the week.",
      scripture: contextOf(ref),
      scriptureNote: "Principal passage.",
      timeEstimate: `${a.minutes} minutes`,
      steps: [
        'Pray briefly before reading: "Lord, teach me through your Word."',
        `Read widely around ${ref} so you hear it as its first hearers did.`,
        "Re-read the passage slowly, twice.",
        "Write one sentence stating only what the text says, before any application.",
      ],
      prompts: [
        "What does the passage itself emphasise that the sermon may not have covered?",
        "What would you miss if you had only heard the verses quoted?",
      ],
      prayer:
        "Lord Jesus, speak through your Word this week. Guard me from hearing it carelessly or using it carelessly. Amen.",
    }),
    (a) => ({
      title: a.title,
      purpose: `Begin from grace: God's welcome in Christ precedes any response. Themes like ${themes} are received before they are practised.`,
      scripture: "Romans 5:1-5 in its context (Romans 5:1-11)",
      scriptureNote: "Suggested supporting passage — read it in its own context.",
      timeEstimate: `${a.minutes} minutes`,
      steps: [
        "Read Romans 5:1-11 slowly, twice.",
        "List FACTS: what the passage says God has done for us in Christ.",
        "List FEELINGS: what you actually feel today, honestly.",
        "Hold both lists before God; sit quietly for two minutes.",
      ],
      prompts: [
        "Facts: what has God done before any response of yours?",
        "Feelings are data, not verdicts. What do you feel, and can you name it to God without grading yourself?",
        "Identity: how does God describe believers here, apart from performance?",
      ],
      prayer:
        "Father, thank you that your love arrives before my obedience and holds when obedience fails. Let your Spirit carry this into the week. Amen.",
    }),
    (a) => ({
      title: a.title,
      purpose: "Examine motives held by grace: honest about practice, refusing shame, resting in Christ.",
      scripture: "Psalm 139:23-24 in its context, with the sermon's own words nearby",
      scriptureNote: "Suggested supporting passage — read it in its own context.",
      timeEstimate: `${a.minutes} minutes`,
      steps: [
        "Ask the Holy Spirit to search you — to illuminate, not accuse.",
        "Review recent practices connected to the sermon plainly and without adjectives.",
        "Walk the five lenses below in writing.",
        "Bring one finding to Christ directly and stop there.",
      ],
      prompts: [
        "Facts: what did I actually do?",
        "Interpretations: what story am I telling myself about why?",
        "Feelings: what did I feel before, during, after?",
        "Responsibility: what is mine to own?",
        "Identity: what remains true of me in Christ regardless of what I find?",
      ],
      prayer:
        "Search me, Holy Spirit; speak gently and truly. I welcome conviction that leads to Christ and refuse shame that isolates. Amen.",
    }),
    (a) => ({
      title: a.title,
      purpose: "Love becomes visible in one concrete act toward one actual person this week.",
      scripture: "Luke 10:25-37 in its context",
      scriptureNote: "Suggested supporting passage — read it in its own context.",
      timeEstimate: `${a.minutes} minutes plus the act`,
      steps: [
        "Read Luke 10:25-37 in its context in Luke 10.",
        "Name one actual neighbour: near you, overlooked, or across some line.",
        "Choose one act within your real power: presence, practical help, provision, advocacy.",
        "Do it or schedule it now with a specific day and hour.",
      ],
      prompts: [
        "Whom might you currently be walking past?",
        "Affection is optional; love acts anyway. What fits your actual life this week?",
      ],
      prayer:
        "Lord Jesus, you crossed every distance to reach me. Send me across one road to someone today. Amen.",
    }),
    (a) => ({
      title: a.title,
      purpose: "Attend honestly to one relationship — responsibility without control, repair without coercion.",
      scripture: "Romans 12:9-18 in its context",
      scriptureNote: "Suggested supporting passage — note 'as far as it depends on you'.",
      timeEstimate: `${a.minutes} minutes`,
      steps: [
        "Read Romans 12:9-18 slowly.",
        "Choose one relationship; separate your part from what belongs to the other person.",
        "Take one step available now: honest word, apology, boundary held kindly, patience, or intercession.",
        "If reconciliation is unsafe or beyond this week, involve pastoral support rather than forcing it.",
      ],
      prompts: [
        "Facts versus interpretations: what happened, and what am I assuming about motives?",
        "What is 'as far as it depends on you' here — and what is not?",
      ],
      prayer:
        "Father, give me courage for my part, humility about my share, and freedom from carrying what was never mine. Amen.",
    }),
    (a) => ({
      title: a.title,
      purpose: "Love is stirred among God's people, not manufactured alone. Step toward community.",
      scripture: "Hebrews 10:19-25 in its context",
      scriptureNote: "Suggested supporting passage — read it in its own context.",
      timeEstimate: `${a.minutes} minutes plus gathering`,
      steps: [
        `Read Hebrews 10:19-25 in context, noting how drawing near to God rests on Jesus' work.`,
        "Take one concrete step into community this week: attend, join, return.",
        "Encourage one named believer today with something true and specific.",
      ],
      prompts: [
        "Who stirs your love for God? Thank God for them by name.",
        "Whose love could you stir this week?",
      ],
      prayer:
        "Lord Jesus, thank you that access to the Father is yours before it is mine. Use me among your people. Amen.",
    }),
    (a) => ({
      title: a.title,
      purpose: "Rest. Review gently without scores. Commit to one small, sustainable rule of life.",
      scripture: contextOf(ref),
      scriptureNote: "Return to the principal passage to close the week.",
      timeEstimate: `${a.minutes} minutes across the day`,
      steps: [
        "Rest deliberately for a protected stretch.",
        `Re-read ${ref} once more.`,
        "Review with three questions: Where did I sense God's kindness? Where was love easy or hard? What will I carry forward?",
        "Write a one-line rule of life small enough to survive a bad week.",
        "Optionally share it with one trusted person.",
      ],
      prompts: [
        "No streaks, no scores: completion is not maturity, and Christ is your standing. How does that free the review?",
        "Is your rule small enough for a tired, sad, busy week? Shrink it until yes.",
      ],
      prayer:
        "Father, Son, and Holy Spirit, thank you for a week held in grace. Keep what you have sown, and let small faithfulness grow at your pace. Amen.",
    }),
  ];

  return ARCHETYPES.map((archetype, i) => ({
    id: `day${i + 1}`,
    ...builders[i](archetype),
    completed: false,
  }));
}
