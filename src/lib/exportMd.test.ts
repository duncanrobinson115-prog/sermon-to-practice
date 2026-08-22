import { describe, expect, it } from "vitest";
import * as yaml from "js-yaml";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { buildExportMarkdown, exportFilename } from "./exportMd";
import { generatePlan } from "./generate";
import { parseSermon } from "./parse";
import type { AppState } from "../types";

const repoRoot = fileURLToPath(new URL("../..", import.meta.url));
const SAMPLE = readFileSync(`${repoRoot}/sample-sermon.md`, "utf-8");
const { sermon } = parseSermon(SAMPLE);

const EXPORT_DATE = new Date(2026, 7, 22); // 22 August 2026

function stateFor(principalRef: string | null): AppState {
  return {
    version: 1,
    screen: "plan",
    sermonRaw: SAMPLE,
    principalRef,
    thesis: "Known for love that flows from the gospel.",
    plan: generatePlan(sermon, principalRef ?? sermon.references[0] ?? null, "Known for love that flows from the gospel."),
  };
}

describe("export filename", () => {
  it("uses DDMMYYYY export date and the sermon title", () => {
    expect(exportFilename("We Are Known for our Love", EXPORT_DATE)).toBe(
      "(22082026) We Are Known for our Love - Formation Plan.md"
    );
  });

  it("zero-pads single-digit days and months", () => {
    expect(exportFilename("T", new Date(2026, 0, 5))).toMatch(/^\(05012026\) T - Formation Plan\.md$/);
  });

  it("removes filesystem-unsafe characters", () => {
    expect(exportFilename('A/B: C*D?E"F<G>H|I', EXPORT_DATE)).toBe("(22082026) AB CDEFGHI - Formation Plan.md");
  });

  it("falls back to Untitled Sermon", () => {
    expect(exportFilename("   ", EXPORT_DATE)).toContain("Untitled Sermon");
  });
});

describe("exported frontmatter is valid YAML (acceptance criterion)", () => {
  const markdown = buildExportMarkdown(sermon, stateFor("Matthew 22:37-40"), EXPORT_DATE);
  const fmMatch = markdown.match(/^---\n([\s\S]*?)\n---\n/);
  const raw = fmMatch?.[1];

  it("has a frontmatter block at all", () => {
    expect(raw).toBeTruthy();
  });

  it("parses with a real YAML parser and carries required properties", () => {
    const doc = yaml.load(raw!) as Record<string, unknown>;
    expect(doc.title).toBe("We Are Known for our Love");
    // YAML 1.1 timestamps load as Date; either form must equal the export date.
    const date = doc.date instanceof Date ? doc.date.toISOString().slice(0, 10) : doc.date;
    expect(date).toBe("2026-08-22");
    expect(doc.type).toBe("formation-plan");
    expect(doc.source_sermon).toBe("We Are Known for our Love");
    expect(Array.isArray(doc.scripture)).toBe(true);
    expect(doc.scripture).toContain("Matthew 22:37-40");
    expect(Array.isArray(doc.themes)).toBe(true);
    expect(doc.themes).toEqual(["Love", "Gospel", "Holiness", "Holy Spirit", "Jesus Christ"]);
    expect(Array.isArray(doc.tags)).toBe(true);
    expect(doc.tags).toContain("formation-plan");
  });

  it("still parses when values contain YAML-hostile characters", () => {
    const hostile = structuredClone(sermon);
    hostile.title = 'Sayings: #1 "Best" of {all}';
    const md = buildExportMarkdown(hostile, stateFor(null), EXPORT_DATE);
    const block = md.match(/^---\n([\s\S]*?)\n---\n/)![1];
    const doc = yaml.load(block) as Record<string, unknown>;
    expect(doc.title).toBe('Sayings: #1 "Best" of {all}');
  });

  it("puts the principal reference first in scripture properties", () => {
    const doc = yaml.load(raw!) as { scripture: string[] };
    expect(doc.scripture[0]).toBe("Matthew 22:37-40");
  });
});

describe("exported body content", () => {
  const markdown = buildExportMarkdown(sermon, stateFor("Matthew 22:37-40"), EXPORT_DATE);

  it("includes all seven days", () => {
    for (let n = 1; n <= 7; n++) {
      expect(markdown).toContain(`## Day ${n} —`);
    }
  });

  it("includes the pastoral guardrail and thesis", () => {
    expect(markdown).toContain("this tool is in alpha");
    expect(markdown).toContain("discern, edit, or reject what is generated");
    expect(markdown).toContain("Known for love that flows from the gospel.");
  });

  it("includes numbered instructions, prompts, prayers, and completion checkboxes", () => {
    expect(markdown).toMatch(/\n1\. /);
    expect(markdown).toContain("**Reflection prompts:**");
    expect(markdown).toContain("**Closing prayer:**");
    expect((markdown.match(/- \*\*Completed:\*\* \[[ x]\]/g) ?? []).length).toBe(7);
  });

  it("marks supporting passages honestly", () => {
    expect(markdown).toContain("Supporting passage");
    expect(markdown).toContain("Principal passage");
  });

  it("includes an edited scripture note verbatim (regression: QA defect 2)", () => {
    const st = stateFor("Matthew 22:37-40");
    st.plan!.days[3].scriptureNote = "User's own note: read Luke 10:25-42, not just 25-37.";
    const md = buildExportMarkdown(sermon, st, EXPORT_DATE);
    expect(md).toContain("User's own note: read Luke 10:25-42, not just 25-37.");
  });

  it("throws instead of exporting without a plan", () => {
    const noPlan = stateFor(null);
    noPlan.plan = null;
    expect(() => buildExportMarkdown(sermon, noPlan, EXPORT_DATE)).toThrow(/generate a plan first/i);
  });
});

describe("full pipeline integration", () => {
  it("sample → parse → generate → export stays consistent", () => {
    const outcome = parseSermon(SAMPLE);
    const st = stateFor(outcome.sermon.references[1] ?? null);
    const md = buildExportMarkdown(outcome.sermon, st, EXPORT_DATE);
    const doc = yaml.load(md.match(/^---\n([\s\S]*?)\n---\n/)![1]) as Record<string, unknown>;
    expect(st.plan?.days).toHaveLength(7);
    expect(md.split("## Day ").length - 1).toBe(7);
    expect(String(doc.scripture)).toContain("Matthew 7:15-23");
  });
});
