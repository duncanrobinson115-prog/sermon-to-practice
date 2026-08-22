import { BOOK_NAMES, ORDINAL_PREFIXES, canonicalizeReference } from "./books";
import { parseFrontmatter, stripQuotes } from "./yaml-mini";
import type { ParsedSermon } from "../types";

const FM_DELIMITER = /^---\s*$/;

export interface ParseOutcome {
  sermon: ParsedSermon;
  /** False when input is empty or contains nothing usable. */
  ok: boolean;
}

/**
 * Parse one sermon Markdown document: YAML frontmatter, H1 title,
 * scripture references (frontmatter + body scan), themes, and body.
 * Malformed or missing frontmatter degrades gracefully via warnings.
 */
export function parseSermon(raw: string): ParseOutcome {
  const warnings: string[] = [];
  const text = raw.replace(/\r\n/g, "\n").trim();

  if (!text) {
    return {
      ok: false,
      sermon: { title: null, themes: [], references: [], body: "", warnings: ["No sermon text was provided."] },
    };
  }

  let frontmatterRaw: string | null = null;
  let remainder = text;

  const firstLineEnd = text.indexOf("\n");
  const firstLine = firstLineEnd === -1 ? text : text.slice(0, firstLineEnd);
  if (FM_DELIMITER.test(firstLine)) {
    const closingIndex = findClosingDelimiter(text);
    if (closingIndex === null) {
      warnings.push('Frontmatter starts with "---" but never closes; it was treated as part of the body.');
    } else {
      frontmatterRaw = text.slice(firstLineEnd + 1, closingIndex.start);
      remainder = text.slice(closingIndex.end).trim();
      if (!frontmatterRaw.trim()) {
        warnings.push("Frontmatter block is empty.");
        frontmatterRaw = null;
      }
    }
  } else {
    warnings.push("No YAML frontmatter found; title and references were read from the body where possible.");
  }

  let fmTitle: string | null = null;
  let fmThemes: string[] = [];
  let fmScripture: string[] = [];

  if (frontmatterRaw !== null) {
    try {
      const { values, warnings: fmWarnings } = parseFrontmatter(frontmatterRaw);
      warnings.push(...fmWarnings);
      if (typeof values.title === "string" && values.title.trim()) {
        fmTitle = values.title.trim();
      }
      if (Array.isArray(values.themes)) {
        fmThemes = values.themes.map(stripQuotes).map((t) => t.trim()).filter(Boolean);
      }
      if (values.themes !== undefined && !Array.isArray(values.themes) && typeof values.themes === "string") {
        warnings.push("Frontmatter themes is not a list; treated as a single theme.");
        fmThemes = [values.themes].filter(Boolean);
      }
      if (Array.isArray(values.scripture)) {
        fmScripture = values.scripture.map(stripQuotes).map(canonicalizeReference).filter(Boolean);
      }
    } catch {
      warnings.push("Frontmatter could not be parsed and was ignored.");
    }
  }

  // H1 title
  let h1Title: string | null = null;
  const bodyLines = remainder.split("\n");
  const h1Index = bodyLines.findIndex((l) => /^#\s+\S/.test(l));
  if (h1Index !== -1) {
    h1Title = stripHeading(bodyLines[h1Index]).trim();
    bodyLines.splice(h1Index, 1);
  }
  const body = bodyLines.join("\n").trim();

  const title = fmTitle ?? h1Title;
  if (!title) warnings.push("No title found in frontmatter or H1 heading.");

  // Scripture references from the body
  const bodyRefs = findScriptureReferences(body);
  const seen = new Set<string>();
  const references: string[] = [];
  for (const ref of [...fmScripture, ...bodyRefs]) {
    const key = normalizeRefKey(ref);
    if (!seen.has(key)) {
      seen.add(key);
      references.push(ref);
    }
  }

  // Themes fallback: H2 headings that are not scripture-like
  let themes = fmThemes;
  if (themes.length === 0) {
    themes = bodyLines
      .filter((l) => /^##\s+\S/.test(l))
      .map((l) => stripHeading(l))
      .filter((h) => findScriptureReferences(h).length === 0 && !/^\d|^v\b|verse/i.test(h))
      .slice(0, 6);
    if (themes.length > 0) {
      warnings.push("No frontmatter themes found; used section headings as candidate themes.");
    }
  }

  const ok = Boolean(title || body || references.length);
  return { ok, sermon: { title, themes, references, body, warnings } };
}

function findClosingDelimiter(text: string): { start: number; end: number } | null {
  const searchFrom = text.indexOf("\n");
  let cursor = searchFrom + 1;
  while (cursor < text.length) {
    const lineEnd = text.indexOf("\n", cursor);
    const line = lineEnd === -1 ? text.slice(cursor) : text.slice(cursor, lineEnd);
    if (FM_DELIMITER.test(line.trim())) {
      return { start: cursor, end: lineEnd === -1 ? text.length : lineEnd + 1 };
    }
    if (lineEnd === -1) break;
    cursor = lineEnd + 1;
  }
  return null;
}

function stripHeading(line: string): string {
  return line.replace(/^#{1,6}\s+/, "").replace(/\s+#*\s*$/, "");
}

/** Default thesis: the first substantial paragraph of the sermon body. */
export function defaultThesis(sermon: ParsedSermon): string {
  const paragraphs = sermon.body.split(/\n\s*\n/).map((p) => p.trim());
  const substantial = paragraphs.find((p) => p.split(/\s+/).length >= 8);
  if (substantial) return substantial;
  if (sermon.title) return `${sermon.title} — a week shaped by ${sermon.references[0] ?? "the preached word"}.`;
  return "";
}

/** Find "book chapter(:verse)?(-verse)?" style references in free text. */
export function findScriptureReferences(text: string): string[] {
  const refs: string[] = [];
  for (const book of BOOK_NAMES) {
    const pattern = new RegExp(
      `\\b(?:${ORDINAL_PREFIXES.join("|")})?\\s?${book}\\b\\s+(\\d{1,3})(?::(\\d{1,3}))?(?:[-–—](\\d{1,3}))?(?::(\\d{1,3}))?(?:[-–—](\\d{1,3}))?`,
      "g"
    );
    let match: RegExpExecArray | null;
    while ((match = pattern.exec(text)) !== null) {
      refs.push(cleanMatch(match[0]));
    }
  }
  return dedupe(refs.map(canonicalizeReference));
}

function cleanMatch(raw: string): string {
  return raw.replace(/\s+/g, " ").replace(/[–—]/g, "-").replace(/\s+-\s*/g, "-").trim();
}

function normalizeRefKey(ref: string): string {
  return ref.toLowerCase().replace(/\s+/g, " ");
}

function dedupe(items: string[]): string[] {
  return [...new Set(items)];
}
