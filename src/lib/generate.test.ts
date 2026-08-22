import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defaultPrincipalReference, generatePlan, EmptySermonError, isSampleSermon } from "./generate";
import { parseSermon } from "./parse";
import type { ParsedSermon } from "../types";

const repoRoot = fileURLToPath(new URL("../..", import.meta.url));
const SAMPLE = readFileSync(`${repoRoot}/sample-sermon.md`, "utf-8");
const { sermon: parsedSample } = parseSermon(SAMPLE);

const EMPTY: ParsedSermon = { title: null, themes: [], references: [], body: "", warnings: [] };

const GENERIC: ParsedSermon = {
  title: "Humble Faith",
  themes: ["Humility", "Faith"],
  references: ["James 4:6-10", "Philippians 2:1-11"],
  body: "God opposes the proud but gives grace to the humble.".repeat(2),
  warnings: [],
};

describe("plan shape (acceptance: exactly seven days)", () => {
  it("creates exactly seven days for the sample", () => {
    const plan = generatePlan(parsedSample, "Matthew 22:37-40", "Test thesis.");
    expect(plan.days).toHaveLength(7);
    expect(plan.days.map((d) => d.id)).toEqual(["day1", "day2", "day3", "day4", "day5", "day6", "day7"]);
  });

  it("follows the seven archetypes in order", () => {
    const plan = generatePlan(GENERIC, "James 4:6-10", "");
    const titles = plan.days.map((d) => d.title);
    expect(titles).toEqual([
      "Read in context",
      "Receive grace",
      "Examine motives without shame",
      "Practise neighbour-love concretely",
      "Attend to relationships and responsibility",
      "Practise in community",
      "Sabbath review and rule of life",
    ]);
  });

  it("gives every day complete, non-empty fields", () => {
    for (const source of [parsedSample, GENERIC]) {
      const plan = generatePlan(source, source.references[0] ?? null, "Thesis.");
      expect(plan.days).toHaveLength(7);
      for (const day of plan.days) {
        expect(day.title.trim()).not.toBe("");
        expect(day.purpose.trim()).not.toBe("");
        expect(day.scripture.trim()).not.toBe("");
        expect(day.scriptureNote.trim()).not.toBe("");
        expect(day.timeEstimate).toMatch(/\d+/);
        expect(day.steps.length).toBeGreaterThanOrEqual(3);
        expect(day.steps.every((s) => s.trim().length > 0)).toBe(true);
        expect(day.prompts.length).toBeGreaterThanOrEqual(2);
        expect(day.prayer.trim()).not.toBe("");
        expect(day.completed).toBe(false);
      }
    }
  });
});

describe("theological guardrails baked into content", () => {
  const plan = generatePlan(parsedSample, "Matthew 22:37-40", "");

  it("keeps Jesus, the Spirit, and grace present across prayers", () => {
    const prayers = plan.days.map((d) => d.prayer).join(" ");
    expect(prayers).toMatch(/Jesus/i);
    expect(prayers).toMatch(/Spirit/i);
    expect(prayers.toLowerCase()).toContain("grace");
  });

  it("marks supporting passages as supporting", () => {
    const notes = plan.days.map((d) => d.scriptureNote).join(" ");
    const matches = notes.match(/Supporting passage/gi) ?? [];
    expect(matches.length).toBeGreaterThanOrEqual(4);
    expect(plan.days[0].scriptureNote).toMatch(/Principal passage/i);
  });

  it("shapes the sample around the specified passages", () => {
    const scripture = plan.days.map((d) => d.scripture).join(" ");
    for (const ref of ["Matthew 22", "1 Corinthians 13", "Romans 5", "Luke 10:25-37", "Hebrews 10"]) {
      expect(scripture).toContain(ref);
    }
  });

  it("demands immediate context reading every day", () => {
    for (const day of plan.days) {
      const haystack = `${day.scripture} ${day.scriptureNote} ${day.steps.join(" ")}`.toLowerCase();
      expect(haystack.includes("context") || haystack.includes("in its own context") || haystack.includes("surrounding")).toBe(true);
    }
  });

  it("never forces forgiveness or reconciliation", () => {
    const all = JSON.stringify(plan.days).toLowerCase();
    expect(all).not.toMatch(/you must forgive/);
    expect(all).toContain("without forcing reconciliation");
  });

  it("distinguishes facts, feelings, interpretations, responsibility, identity", () => {
    const prompts = plan.days.map((d) => d.prompts.join(" ")).join(" ").toLowerCase();
    for (const label of ["facts:", "feelings:", "interpretations:", "responsibility:", "identity:"]) {
      expect(prompts).toContain(label);
    }
  });

  it("avoids gamification language", () => {
    const all = JSON.stringify(plan.days).toLowerCase().replace(/no streaks, no scores|without scores/g, "");
    expect(all).not.toContain("streak");
    expect(all).not.toContain("points");
    expect(all).not.toContain("badge");
    expect(JSON.stringify(plan.days).toLowerCase()).toContain("no streaks, no scores");
  });
});

describe("generic template plans", () => {
  it("interpolates the chosen principal reference", () => {
    const plan = generatePlan(GENERIC, "James 4:6-10", "Live humbly under grace.");
    expect(plan.principalRef).toBe("James 4:6-10");
    expect(plan.days[0].scripture).toContain("James 4:6-10");
    expect(plan.days[6].steps.join(" ")).toContain("James 4:6-10");
    expect(plan.curated).toBe(false);
  });

  it("keeps an edited thesis verbatim and supplies a default otherwise", () => {
    expect(generatePlan(GENERIC, null, "Edited thesis.").thesis).toBe("Edited thesis.");
    expect(generatePlan(GENERIC, null, "").thesis).toContain("Humble Faith");
  });

  it("works when no references were found at all", () => {
    const bare: ParsedSermon = { title: "Only Words", themes: [], references: [], body: "x y z w v u t s r q.", warnings: [] };
    const plan = generatePlan(bare, null, "");
    expect(plan.days).toHaveLength(7);
  });
});

describe("principal-reference honoring (regression: QA defect 1)", () => {
  it("defaults the bundled sample to its intended Matthew 22 spine", () => {
    expect(parsedSample.references[0]).toBe("Matthew 7:15-23");
    expect(defaultPrincipalReference(parsedSample)).toBe("Matthew 22:37-40");
  });

  it("uses the generic plan when a non-spine reference is deliberately selected", () => {
    const plan = generatePlan(parsedSample, "Matthew 7:15-23", "");
    expect(plan.curated).toBe(false);
    expect(plan.principalRef).toBe("Matthew 7:15-23");
    expect(plan.days[0].scripture).toContain("Matthew 7:15-23");
    expect(plan.days[6].steps.join(" ")).toContain("Matthew 7:15-23");
    expect(plan.days[0].scriptureNote).toMatch(/Principal passage/i);
  });

  it("keeps the curated plan only for the Matthew 22 spine", () => {
    expect(generatePlan(parsedSample, "Matthew 22:37-40", "").curated).toBe(true);
    expect(generatePlan(parsedSample, "Matthew 22:34–40".replace("–", "-"), "").curated).toBe(true);
  });

  it("treats any other sample selection — even another found reference — generically", () => {
    const plan = generatePlan(parsedSample, "1 Corinthians 13:1-3", "");
    expect(plan.curated).toBe(false);
    expect(plan.days[0].scripture).toContain("1 Corinthians 13:1-3");
  });
});

describe("empty sermon rejection", () => {
  it("throws EmptySermonError instead of a broken plan", () => {
    expect(() => generatePlan(EMPTY, null, "")).toThrow(EmptySermonError);
  });

  it("detects the bundled sample by title", () => {
    expect(isSampleSermon(parsedSample)).toBe(true);
    expect(isSampleSermon(GENERIC)).toBe(false);
  });

  it("does not treat an unrelated sermon with the sample title as bundled content", () => {
    const imposter: ParsedSermon = {
      ...parsedSample,
      body: "A different sermon body using Matthew 22:37-40.",
    };
    expect(isSampleSermon(imposter)).toBe(false);
    expect(generatePlan(imposter, "Matthew 22:37-40", "").curated).toBe(false);
  });
});
