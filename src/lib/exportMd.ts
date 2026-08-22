import { GUARDRAIL, type AppState, type DayPlan, type ParsedSermon } from "../types";
import { toYamlScalar, toYamlStringArray } from "./yaml-mini";

export function exportFilename(title: string, date: Date): string {
  const ddmmyyyy = [
    String(date.getDate()).padStart(2, "0"),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getFullYear()),
  ].join("");
  return `(${ddmmyyyy}) ${sanitizeFilename(title)} - Formation Plan.md`;
}

function sanitizeFilename(title: string): string {
  const cleaned = title.replace(/[/\\:*?"<>|]/g, "").replace(/\s+/g, " ").trim();
  return cleaned || "Untitled Sermon";
}

export function buildExportMarkdown(
  sermon: ParsedSermon,
  state: Pick<AppState, "plan" | "principalRef">,
  exportDate: Date
): string {
  const plan = state.plan;
  if (!plan) throw new Error("Nothing to export: generate a plan first.");

  const title = sermon.title ?? "Untitled Sermon";
  const scripture = uniqueRefs([state.principalRef ?? plan.principalRef, ...sermon.references].filter(Boolean) as string[]);
  const tags = ["formation-plan", ...sermon.themes.map(slugify)].filter(Boolean);

  const frontmatter = [
    "---",
    `title: ${toYamlScalar(title)}`,
    `date: ${isoDate(exportDate)}`,
    `type: ${toYamlScalar("formation-plan")}`,
    `source_sermon: ${toYamlScalar(title)}`,
    ...(scripture.length ? ["scripture:", ...toYamlStringArray(scripture)] : ["scripture: []"]),
    ...(sermon.themes.length ? ["themes:", ...toYamlStringArray(sermon.themes)] : ["themes: []"]),
    `tags:`,
    ...toYamlStringArray(tags),
    "---",
    "",
  ].join("\n");

  const body: string[] = [];
  body.push(`# ${title} — Seven-Day Formation Plan`);
  body.push("");
  body.push(`> [!warning] ${GUARDRAIL}`);
  body.push("");
  body.push(`**Thesis:** ${plan.thesis}`);
  body.push("");
  body.push(
    "_A note on Scripture:_ every passage below should be read in its immediate context. Supporting passages are marked as such; they are not treated as the sermon's main text."
  );
  body.push("");

  for (const day of plan.days) {
    body.push(...renderDay(day));
  }

  body.push("---");
  body.push("");
  body.push(
    "_This plan does not measure spiritual maturity. Completion is not the goal; Christ is. Edit freely and keep what serves love._"
  );
  body.push("");

  return frontmatter + body.join("\n");
}

function renderDay(day: DayPlan): string[] {
  const lines: string[] = [];
  lines.push(`## Day ${day.id.replace("day", "")} — ${day.title}`);
  lines.push("");
  lines.push(`- **Time estimate:** ${day.timeEstimate}`);
  lines.push(`- **Scripture:** ${day.scripture}`);
  lines.push(`- **Scripture note:** ${day.scriptureNote}`);
  lines.push(`- **Completed:** ${day.completed ? "[x]" : "[ ]"}`);
  lines.push("");
  lines.push(`_Purpose:_ ${day.purpose}`);
  lines.push("");
  lines.push("**Instructions:**");
  lines.push("");
  day.steps.forEach((step, i) => lines.push(`${i + 1}. ${step}`));
  lines.push("");
  lines.push("**Reflection prompts:**");
  lines.push("");
  for (const prompt of day.prompts) lines.push(`- ${prompt}`);
  lines.push("");
  lines.push("**Closing prayer:**");
  lines.push("");
  lines.push("> " + day.prayer);
  lines.push("");
  return lines;
}

export function downloadMarkdown(filename: string, markdown: string): void {
  const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

function isoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function slugify(theme: string): string {
  return theme.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

function uniqueRefs(refs: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const r of refs) {
    const key = r.toLowerCase().replace(/\s+/g, " ");
    if (!seen.has(key)) {
      seen.add(key);
      out.push(r);
    }
  }
  return out;
}
