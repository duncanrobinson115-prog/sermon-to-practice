/**
 * Minimal YAML subset handling for sermon frontmatter and exported properties.
 * Supports: `key: value`, `key:` followed by `- item` block sequences,
 * single/double-quoted scalars, `# comments`. Anything else is ignored
 * (with a warning when parsing) rather than throwing.
 */

export interface FrontmatterResult {
  values: Record<string, string | string[]>;
  warnings: string[];
}

export function parseFrontmatter(raw: string): FrontmatterResult {
  const warnings: string[] = [];
  const values = Object.create(null) as Record<string, string | string[]>;
  const lines = raw.split(/\r?\n/);
  let lastListKey: string | null = null;

  for (const line of lines) {
    if (!line.trim() || line.trim().startsWith("#")) continue;

    if (/^\s+-\s+/.test(line) || line.trim() === "-") {
      if (lastListKey) {
        const arr = values[lastListKey];
        if (Array.isArray(arr)) {
          const item = stripQuotes(line.trim().replace(/^-\s+/, ""));
          arr.push(item);
        }
      } else {
        warnings.push("Found a list item outside of any key; ignored.");
      }
      continue;
    }

    const keyMatch = line.match(/^([^\s:#][^:]*):\s*(.*)$/);
    if (!keyMatch) {
      warnings.push(`Could not parse frontmatter line: "${line.trim()}". Ignored.`);
      continue;
    }
    const key = keyMatch[1].trim();
    const rest = keyMatch[2].trim();

    if (["__proto__", "prototype", "constructor"].includes(key)) {
      warnings.push(`Unsafe frontmatter key "${key}" ignored.`);
      lastListKey = null;
      continue;
    }

    if (rest === "") {
      // Either a block sequence follows or an empty scalar; assume sequence.
      values[key] = [];
      lastListKey = key;
    } else if (rest === "|" || rest === ">" || rest.startsWith("|") || rest.startsWith(">")) {
      warnings.push(`Block scalars are not supported; key "${key}" ignored.`);
      lastListKey = null;
    } else {
      values[key] = stripQuotes(rest);
      lastListKey = null;
    }
  }
  return { values, warnings };
}

export function stripQuotes(value: string): string {
  const v = value.trim();
  if (
    (v.startsWith('"') && v.endsWith('"') && v.length >= 2) ||
    (v.startsWith("'") && v.endsWith("'") && v.length >= 2)
  ) {
    return unescapeYaml(v.slice(1, -1), v[0]);
  }
  return v;
}

function unescapeYaml(inner: string, quoteChar: string): string {
  if (quoteChar === "'") return inner.replace(/''/g, "'");
  return inner.replace(/\\(["\\])/g, "$1");
}

/**
 * True when the scalar must be double-quoted to stay valid YAML.
 * Conservative whitelist: only plainly safe characters stay unquoted.
 */
export function needsQuoting(value: string): boolean {
  if (value === "") return true;
  if (/^\s|\s$/.test(value)) return true;
  if (!/^[A-Za-z0-9][A-Za-z0-9 .,'()&/!?+-]*$/.test(value)) return true;
  if (/^(true|false|null|yes|no|on|off|~)$/i.test(value)) return true;
  if (/^-?\d+(\.\d+)?$/.test(value)) return true;
  return false;
}

export function toYamlScalar(value: string): string {
  if (needsQuoting(value)) {
    return `"${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
  }
  return value;
}

export function toYamlStringArray(items: string[], indent = "  "): string[] {
  if (items.length === 0) return [];
  return items.map((item) => `${indent}- ${toYamlScalar(item)}`);
}
