import { describe, expect, it } from "vitest";
import { deserializeState, serializeState } from "./persist";
import type { AppState, DayPlan, FormationPlan } from "../types";

const PLAN: FormationPlan = {
  thesis: "Love flows from the gospel.",
  principalRef: "Matthew 22:37-40",
  curated: true,
  days: Array.from({ length: 7 }, (_, i) => ({
    id: `day${i + 1}`,
    title: `Day ${i + 1} title`,
    purpose: "Purpose",
    scripture: "Romans 5:1-5",
    scriptureNote: "Supporting passage",
    timeEstimate: "15 minutes",
    steps: ["Step one", "Step two"],
    prompts: ["Prompt one"],
    prayer: "Amen.",
    completed: i === 2,
  })),
};

const STATE: AppState = {
  version: 1,
  screen: "plan",
  sermonRaw: "---\ntitle: Sample\n---\n# Sample\n\nBody.",
  principalRef: "Matthew 22:37-40",
  thesis: "Love flows from the gospel.",
  plan: PLAN,
};

describe("persistence serialization round-trip", () => {
  it("restores identical state", () => {
    const result = deserializeState(serializeState(STATE));
    expect(result.warning).toBeNull();
    expect(result.state).toEqual(STATE);
  });

  it("round-trips an empty in-progress state", () => {
    const emptyState: AppState = { version: 1, screen: "import", sermonRaw: null, principalRef: null, thesis: null, plan: null };
    const result = deserializeState(serializeState(emptyState));
    expect(result.state).toEqual(emptyState);
  });

  it("preserves completion checkboxes and edits exactly", () => {
    const edited = structuredClone(STATE);
    edited.plan!.days[4].prompts = ["Edited prompt"];
    edited.plan!.days[6].completed = true;
    edited.plan!.days[2].scriptureNote = "Supporting passage — edited by the user.";
    edited.thesis = "New thesis";
    const result = deserializeState(serializeState(edited));
    expect(result.state?.thesis).toBe("New thesis");
    expect(result.state?.plan?.days[4].prompts).toEqual(["Edited prompt"]);
    expect(result.state?.plan?.days[6].completed).toBe(true);
    expect(result.state?.plan?.days[2].scriptureNote).toBe("Supporting passage — edited by the user.");
  });
});

describe("corruption and version handling", () => {
  it("rejects invalid JSON with a warning", () => {
    const result = deserializeState("{not json");
    expect(result.state).toBeNull();
    expect(result.warning).toMatch(/corrupted/i);
  });

  it("rejects non-object JSON", () => {
    const result = deserializeState("42");
    expect(result.state).toBeNull();
    expect(result.warning).toBeTruthy();
  });

  it("rejects unknown versions", () => {
    const json = JSON.stringify({ ...STATE, version: 99 });
    const result = deserializeState(json);
    expect(result.state).toBeNull();
    expect(result.warning).toMatch(/version/i);
  });

  it("rejects plans that do not have seven days", () => {
    const json = serializeState({ ...STATE, plan: { ...PLAN, days: PLAN.days.slice(0, 3) } });
    const result = deserializeState(json);
    expect(result.state).toBeNull();
    expect(result.warning).toMatch(/seven/);
  });

  it("rejects malformed day objects", () => {
    const badDay = { ...PLAN.days[0], prayer: 42 } as unknown as DayPlan;
    const json = serializeState({ ...STATE, plan: { ...PLAN, days: [badDay] } });
    const result = deserializeState(json);
    expect(result.state).toBeNull();
  });

  it("accepts a state with no plan yet (review screen)", () => {
    const json = serializeState({ ...STATE, screen: "review", plan: null });
    const result = deserializeState(json);
    expect(result.state?.screen).toBe("review");
    expect(result.state?.plan).toBeNull();
  });

  it("rejects an unknown screen value", () => {
    const json = serializeState({ ...STATE, screen: "elsewhere" as AppState["screen"] });
    expect(deserializeState(json).state).toBeNull();
  });
});
