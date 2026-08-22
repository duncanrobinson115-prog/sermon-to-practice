import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defaultThesis, findScriptureReferences, parseSermon } from "./parse";

const repoRoot = fileURLToPath(new URL("../..", import.meta.url));
const SAMPLE = readFileSync(`${repoRoot}/sample-sermon.md`, "utf-8");

describe("parseSermon with the bundled sample", () => {
  const { sermon, ok } = parseSermon(SAMPLE);

  it("reports success", () => {
    expect(ok).toBe(true);
  });

  it("extracts the frontmatter title", () => {
    expect(sermon.title).toBe("We Are Known for our Love");
  });

  it("extracts themes in order", () => {
    expect(sermon.themes).toEqual(["Love", "Gospel", "Holiness", "Holy Spirit", "Jesus Christ"]);
  });

  it("extracts frontmatter scripture references", () => {
    expect(sermon.references).toContain("Matthew 7:15-23");
    expect(sermon.references).toContain("Matthew 22:37-40");
  });

  it("finds body references and canonicalises spelled-out ordinals", () => {
    expect(sermon.references.some((r) => /^1 Corinthians 13:1-3$/.test(r))).toBe(true);
    expect(sermon.references.some((r) => r.startsWith("Hebrews") || r.startsWith("Romans"))).toBe(false);
  });

  it("keeps the body without the H1 or frontmatter", () => {
    expect(sermon.body).not.toContain("# We Are Known for our Love");
    expect(sermon.body).not.toContain("note_type");
    expect(sermon.body).toContain("Let us be known for love");
  });

  it("produces no warnings for a well-formed sermon", () => {
    expect(sermon.warnings).toEqual([]);
  });
});

describe("defaultThesis", () => {
  it("uses the first substantial body paragraph", () => {
    const { sermon } = parseSermon(SAMPLE);
    expect(defaultThesis(sermon)).toMatch(/Holy Spirit pours God/);
  });

  it("falls back to a title-based sentence", () => {
    const thesis = defaultThesis({ title: "Grace Abounds", themes: [], references: ["John 3:16"], body: "Short.", warnings: [] });
    expect(thesis).toContain("Grace Abounds");
    expect(thesis).toContain("John 3:16");
  });
});

describe("graceful degradation", () => {
  it("rejects empty input", () => {
    const { ok, sermon } = parseSermon("   \n  ");
    expect(ok).toBe(false);
    expect(sermon.warnings.length).toBeGreaterThan(0);
  });

  it("handles missing frontmatter via H1", () => {
    const md = "# A Plain Sermon\n\nBody text about Romans 8:28.\n";
    const { sermon, ok } = parseSermon(md);
    expect(ok).toBe(true);
    expect(sermon.title).toBe("A Plain Sermon");
    expect(sermon.references).toEqual(["Romans 8:28"]);
    expect(sermon.warnings.some((w) => w.toLowerCase().includes("frontmatter"))).toBe(true);
  });

  it("survives unclosed frontmatter", () => {
    const md = '---\ntitle: "Broken"\n# Still Works\n\nBody.';
    const { sermon, ok } = parseSermon(md);
    expect(ok).toBe(true);
    expect(sermon.title).toBe("Still Works");
    expect(sermon.warnings.length).toBeGreaterThan(0);
  });

  it("warns on unparseable frontmatter lines without throwing", () => {
    const md = "---\n:::garbage:::\nanother : : broken line\ntitle: Fine\n---\n# Title From H1\n\nBody.";
    const { sermon, ok } = parseSermon(md);
    expect(ok).toBe(true);
    expect(sermon.title).toBe("Fine");
    expect(sermon.warnings.length).toBeGreaterThan(0);
  });

  it("rejects prototype-pollution keys in frontmatter", () => {
    const md = "---\n__proto__: poisoned\nconstructor: poisoned\ntitle: Safe\n---\n# Safe\n\nBody.";
    const { sermon, ok } = parseSermon(md);
    expect(ok).toBe(true);
    expect(sermon.title).toBe("Safe");
    expect(sermon.warnings.join(" ")).toMatch(/unsafe frontmatter key/i);
    expect(({} as Record<string, unknown>)["poisoned"]).toBeUndefined();
  });

  it("derives themes from headings when absent", () => {
    const md = "# Titled\n\n## Hospitality\n\nContent here.\n\n## Generosity\n\nMore.\n";
    const { sermon } = parseSermon(md);
    expect(sermon.themes).toContain("Hospitality");
    expect(sermon.themes).toContain("Generosity");
  });
});

describe("findScriptureReferences", () => {
  it("handles en/em dashes, ranges, and numbered books", () => {
    const refs = findScriptureReferences("See 1 Corinthians 13:1–7 and Second Timothy 1:7; also Revelation 21:1-4.");
    expect(refs).toContain("1 Corinthians 13:1-7");
    expect(refs).toContain("2 Timothy 1:7");
    expect(refs).toContain("Revelation 21:1-4");
  });

  it("does not match ordinary words followed by numbers", () => {
    expect(findScriptureReferences("Meeting in Room 12 at Genesis Energy Stadium")).toEqual([]);
  });
});
