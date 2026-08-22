import type { AppState, DayPlan, FormationPlan } from "../types";

export const STORAGE_KEY = "sermon-to-practice-spike:v1";

const SCREENS = ["import", "review", "plan"] as const;

export function serializeState(state: AppState): string {
  return JSON.stringify(state);
}

export interface DeserializeResult {
  state: AppState | null;
  warning: string | null;
}

export function deserializeState(json: string): DeserializeResult {
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    return { state: null, warning: "Saved state was corrupted and has been discarded." };
  }
  if (typeof data !== "object" || data === null) {
    return { state: null, warning: "Saved state was not a valid object and has been discarded." };
  }
  const record = data as Record<string, unknown>;
  if (record.version !== 1) {
    return { state: null, warning: "Saved state came from a different version and has been discarded." };
  }
  if (typeof record.screen !== "string" || !SCREENS.includes(record.screen as AppState["screen"])) {
    return { state: null, warning: "Saved screen was invalid; starting from the import step." };
  }
  if (record.sermonRaw !== null && typeof record.sermonRaw !== "string") {
    return { state: null, warning: "Saved sermon was invalid; starting fresh." };
  }
  if (record.principalRef !== null && typeof record.principalRef !== "string") {
    return { state: null, warning: "Saved reference was invalid; starting fresh." };
  }
  if (record.thesis !== null && typeof record.thesis !== "string") {
    return { state: null, warning: "Saved thesis was invalid; starting fresh." };
  }
  const planCheck = validatePlan(record.plan);
  if (!planCheck.valid) {
    return { state: null, warning: planCheck.warning ?? "Saved plan was invalid; regenerate it from the sermon." };
  }
  return {
    state: {
      version: 1,
      screen: record.screen as AppState["screen"],
      sermonRaw: record.sermonRaw as string | null,
      principalRef: record.principalRef as string | null,
      thesis: record.thesis as string | null,
      plan: record.plan as FormationPlan | null,
    },
    warning: null,
  };
}

function validatePlan(plan: unknown): { valid: true } | { valid: false; warning?: string } {
  if (plan === null) return { valid: true };
  if (typeof plan !== "object") {
    return { valid: false, warning: "Saved plan was malformed and has been discarded." };
  }
  const p = plan as Record<string, unknown>;
  if (!Array.isArray(p.days) || p.days.length !== 7 || !p.days.every(isValidDay)) {
    return { valid: false, warning: "Saved plan did not contain seven valid days and has been discarded." };
  }
  if (typeof p.thesis !== "string" || typeof p.principalRef !== "string" || typeof p.curated !== "boolean") {
    return { valid: false, warning: "Saved plan metadata was malformed and has been discarded." };
  }
  return { valid: true };
}

function isValidDay(day: unknown): day is DayPlan {
  if (typeof day !== "object" || day === null) return false;
  const d = day as Record<string, unknown>;
  return (
    typeof d.id === "string" &&
    typeof d.title === "string" &&
    typeof d.purpose === "string" &&
    typeof d.scripture === "string" &&
    typeof d.scriptureNote === "string" &&
    typeof d.timeEstimate === "string" &&
    Array.isArray(d.steps) &&
    d.steps.every((s) => typeof s === "string") &&
    Array.isArray(d.prompts) &&
    d.prompts.every((s) => typeof s === "string") &&
    typeof d.prayer === "string" &&
    typeof d.completed === "boolean"
  );
}
