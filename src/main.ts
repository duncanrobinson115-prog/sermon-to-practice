import "./styles.css";
import type { AppState, DayPlan } from "./types";
import { GUARDRAIL } from "./types";
import { defaultThesis, parseSermon } from "./lib/parse";
import { EmptySermonError, defaultPrincipalReference, generatePlan } from "./lib/generate";
import { STORAGE_KEY, deserializeState, serializeState } from "./lib/persist";
import { buildExportMarkdown, downloadMarkdown, exportFilename } from "./lib/exportMd";
import { SAMPLE_SERMON_RAW } from "./lib/sampleSermon";

type Attrs = Record<string, string | number | boolean | ((e: Event) => void)>;

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Attrs = {},
  ...children: Array<Node | string | null | undefined>
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (key.startsWith("on") && typeof value === "function") {
      node.addEventListener(key.slice(2).toLowerCase(), value as EventListener);
    } else if (value === false || value === null || value === undefined) {
      continue;
    } else if (key === "value") {
      (node as HTMLInputElement).value = String(value);
    } else if (key === "checked") {
      (node as HTMLInputElement).checked = true;
    } else {
      node.setAttribute(key, String(value));
    }
  }
  for (const child of children) {
    if (child !== null && child !== undefined) {
      node.append(child instanceof Node ? child : document.createTextNode(child));
    }
  }
  return node;
}

function mount(root: HTMLElement): void {
  let state: AppState = initialState();
  let restoreWarning: string | null = null;
  let saveTimer: number | undefined;
  let statusTimer: number | undefined;

  try {
    const json = localStorage.getItem(STORAGE_KEY);
    if (json) {
      const result = deserializeState(json);
      if (result.state) {
        state = result.state;
        if (!state.sermonRaw && state.screen !== "import") state.screen = "import";
      } else if (result.warning) {
        restoreWarning = result.warning;
        localStorage.removeItem(STORAGE_KEY);
      }
    }
  } catch {
    // Storage unavailable; run in-memory only.
  }

  const statusRegion = el("div", { id: "status", role: "status", "aria-live": "polite" });
  const view = el("main", { id: "view", class: "container" });
  root.append(statusRegion, view);

  function setStatus(message: string, kind: "ok" | "error" | "info"): void {
    statusRegion.textContent = message;
    statusRegion.className = `status status-${kind}`;
    window.clearTimeout(statusTimer);
    statusTimer = window.setTimeout(() => {
      statusRegion.textContent = "";
      statusRegion.className = "status";
    }, kind === "error" ? 6000 : 3500);
  }

  function queueSave(): void {
    window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, serializeState(state));
        setStatus("Saved in this browser.", "ok");
      } catch {
        setStatus("Could not save (storage unavailable). Edits remain on screen.", "error");
      }
    }, 250);
  }

  function saveNow(): void {
    try {
      localStorage.setItem(STORAGE_KEY, serializeState(state));
    } catch {
      // Ignore; session-only fallback.
    }
  }

  function clearSaved(): void {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore.
    }
  }

  function parsed(): ReturnType<typeof parseSermon> | null {
    return state.sermonRaw ? parseSermon(state.sermonRaw) : null;
  }

  function importRaw(raw: string): void {
    const outcome = parseSermon(raw);
    if (!outcome.ok) {
      setStatus(outcome.sermon.warnings[0] ?? "That sermon text was empty.", "error");
      return;
    }
    state.sermonRaw = raw;
    state.principalRef = defaultPrincipalReference(outcome.sermon);
    state.thesis = defaultThesis(outcome.sermon) || null;
    state.plan = null;
    state.screen = "review";
    saveNow();
    render();
  }

  function render(): void {
    view.replaceChildren();
    if (state.screen === "review") renderReview();
    else if (state.screen === "plan") renderPlan();
    else renderImport();
    const heading = view.querySelector("h1");
    if (heading instanceof HTMLElement) heading.focus({ preventScroll: false });
  }

  function notice(text: string): HTMLElement {
    return el("div", { class: "notice", role: "note" }, text);
  }

  function guardrailEl(): HTMLElement {
    return el(
      "aside",
      { class: "card guard", role: "note" },
      el("strong", {}, "A brief guardrail. "),
      GUARDRAIL
    );
  }

  function renderImport(): void {
    const pasteArea = el("textarea", {
      id: "paste-input",
      rows: "8",
      placeholder: "Paste sermon Markdown here (frontmatter optional)…",
      "aria-describedby": "paste-hint",
    });
    const pasteButton = el(
      "button",
      {
        class: "btn btn-primary",
        onclick: () => {
          const text = pasteArea.value.trim();
          if (!text) {
            setStatus("Paste a sermon first — the text was empty.", "error");
            return;
          }
          importRaw(text);
        },
      },
      "Review pasted sermon"
    );

    const fileInput = el("input", { type: "file", accept: ".md,text/markdown,text/plain" });
    fileInput.addEventListener("change", () => {
      const file = fileInput.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const text = typeof reader.result === "string" ? reader.result : "";
        if (!text.trim()) {
          setStatus(`“${file.name}” appears to be empty.`, "error");
          return;
        }
        importRaw(text);
      };
      reader.onerror = () => setStatus("Could not read that file.", "error");
      reader.readAsText(file);
    });
    fileInput.classList.add("visually-hidden");
    const fileLabel = el("label", { class: "btn", tabindex: "0", role: "button" }, "Upload a .md file");
    fileLabel.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        fileInput.click();
      }
    });
    fileLabel.append(fileInput);

    view.append(
      el("h1", { tabindex: "-1" }, "Sermon to Practice"),
      el("p", { class: "lede" },
        "Turn one sermon into an editable seven-day formation plan. No account or server-side sermon storage; processing stays in this browser."),
      guardrailEl(),
      ...(restoreWarning ? [notice(restoreWarning)] : []),
      el("section", { class: "card stack", "aria-labelledby": "start-heading" },
        el("h2", { id: "start-heading" }, "Start"),
        el("p", {}, "Load the bundled sample, or bring your own sermon as Markdown."),
        el("button", { class: "btn btn-primary", onclick: () => importRaw(SAMPLE_SERMON_RAW) }, "Load the bundled sample sermon"),
        el("hr"),
        el("div", { class: "field" },
          el("label", { for: "paste-input" }, "Paste sermon Markdown"),
          pasteArea,
          el("p", { id: "paste-hint", class: "hint" },
            "YAML frontmatter is read when present; otherwise title and references come from the body."),
          pasteButton),
        el("hr"),
        el("div", { class: "field" },
          el("span", { id: "upload-label", class: "label-text" }, "Or upload from disk"),
          fileLabel))
    );
  }

  function renderReview(): void {
    const outcome = parsed();
    if (!outcome || !outcome.ok) {
      state.screen = "import";
      render();
      return;
    }
    const s = outcome.sermon;
    if (state.principalRef && !s.references.includes(state.principalRef)) {
      state.principalRef = s.references[0] ?? null;
    }
    if (!state.principalRef && s.references.length > 0) {
      state.principalRef = s.references[0];
    }

    const refGroup = el("fieldset", { class: "stack-tight" });
    refGroup.append(el("legend", {}, "Principal Scripture reference — the plan’s biblical spine"));
    s.references.forEach((ref, i) => {
      const id = `ref-choice-${i}`;
      const radio = el("input", {
        type: "radio",
        id,
        name: "principal-ref",
        value: ref,
        checked: state.principalRef === ref,
        onchange: () => {
          state.principalRef = ref;
          queueSave();
        },
      });
      refGroup.append(el("div", { class: "radio-row" }, radio, el("label", { for: id }, ref)));
    });

    const thesisArea = el("textarea", { id: "thesis-input", rows: "3" });
    thesisArea.value = state.thesis ?? "";
    thesisArea.addEventListener("input", () => {
      state.thesis = thesisArea.value;
      queueSave();
    });

    const generateButton = el(
      "button",
      {
        class: "btn btn-primary",
        onclick: () => {
          try {
            state.plan = generatePlan(s, state.principalRef, state.thesis ?? "");
            if (!state.thesis) state.thesis = state.plan.thesis;
            state.screen = "plan";
            saveNow();
            render();
          } catch (err) {
            if (err instanceof EmptySermonError) setStatus(err.message, "error");
            else throw err;
          }
        },
      },
      "Generate the seven-day plan"
    );

    view.append(
      el("button", { class: "btn-link", onclick: () => { state.screen = "import"; saveNow(); render(); } }, "← Start over"),
      el("h1", { tabindex: "-1" }, "Review the sermon"),
      ...(s.warnings.length ? [el("div", { class: "stack-tight" }, ...s.warnings.map(notice))] : []),
      el("section", { class: "card stack", "aria-labelledby": "extracted-heading" },
        el("h2", { id: "extracted-heading" }, "What was found"),
        el("dl", { class: "meta-list" },
          el("dt", {}, "Title"), el("dd", {}, s.title ?? "(no title found)"),
          el("dt", {}, "Themes"), el("dd", {},
            s.themes.length
              ? el("ul", { class: "chips" }, ...s.themes.map((t) => el("li", { class: "chip" }, t)))
              : "(none found)"),
          el("dt", {}, "References"), el("dd", {}, s.references.join(", ") || "(none found)")),
        el("details", {},
          el("summary", {}, "Preview the sermon body"),
          el("pre", { class: "preview" }, s.body))),
      el("section", { class: "card stack", "aria-labelledby": "choose-heading" },
        el("h2", { id: "choose-heading" }, "Choose the spine"),
        s.references.length > 0 ? refGroup : notice("No Scripture references were detected. The plan will use general passages; edit each day afterwards."),
        el("div", { class: "field" },
          el("label", { for: "thesis-input" }, "One-sentence sermon thesis (edit before generating)"),
          thesisArea),
        generateButton)
    );
  }

  function bindTextField(
    day: DayPlan,
    field: "title" | "purpose" | "scripture" | "scriptureNote" | "timeEstimate" | "prayer",
    node: HTMLInputElement | HTMLTextAreaElement
  ): void {
    node.addEventListener("input", () => {
      day[field] = node.value;
      queueSave();
    });
  }

  function renderPlan(): void {
    const plan = state.plan;
    const outcome = parsed();
    if (!plan || !outcome || !outcome.ok) {
      state.screen = "review";
      render();
      return;
    }
    const s = outcome.sermon;
    plan.days.forEach((d, i) => {
      d.id = d.id || `day${i + 1}`;
    });

    const thesisArea = el("textarea", { id: "plan-thesis", rows: "2", class: "thesis" });
    thesisArea.value = plan.thesis;
    thesisArea.addEventListener("input", () => {
      plan.thesis = thesisArea.value;
      queueSave();
    });

    const filenamePreview = exportFilename(s.title ?? "Untitled Sermon", new Date());
    const exportButton = el(
      "button",
      {
        class: "btn btn-primary",
        onclick: () => {
          try {
            const markdown = buildExportMarkdown(s, state, new Date());
            downloadMarkdown(filenamePreview, markdown);
            setStatus(`Exported ${filenamePreview}`, "ok");
          } catch (err) {
            setStatus(`Export failed: ${err instanceof Error ? err.message : String(err)}`, "error");
          }
        },
      },
      "Export Markdown (.md)"
    );
    const resetButton = el(
      "button",
      {
        class: "btn",
        onclick: () => {
          if (!window.confirm("Reset everything and restore the sample sermon? All edits will be lost.")) return;
          clearSaved();
          state = initialState();
          importRaw(SAMPLE_SERMON_RAW);
        },
      },
      "Reset to sample"
    );

    const daysWrap = el("div", { class: "stack" });
    plan.days.forEach((day, index) => {
      const n = index + 1;
      const titleInput = el("input", { type: "text", id: `day${n}-title` });
      titleInput.value = day.title;
      bindTextField(day, "title", titleInput);

      const purposeArea = el("textarea", { id: `day${n}-purpose`, rows: "2" });
      purposeArea.value = day.purpose;
      bindTextField(day, "purpose", purposeArea);

      const scriptureInput = el("input", { type: "text", id: `day${n}-scripture` });
      scriptureInput.value = day.scripture;
      bindTextField(day, "scripture", scriptureInput);

      const noteArea = el("textarea", { id: `day${n}-note`, rows: "2" });
      noteArea.value = day.scriptureNote;
      bindTextField(day, "scriptureNote", noteArea);

      const timeInput = el("input", { type: "text", id: `day${n}-time` });
      timeInput.value = day.timeEstimate;
      bindTextField(day, "timeEstimate", timeInput);

      const stepsArea = el("textarea", { id: `day${n}-steps`, rows: "6" });
      stepsArea.value = day.steps.join("\n");
      stepsArea.addEventListener("input", () => {
        day.steps = stepsArea.value.split("\n").map((line) => line.trim()).filter(Boolean);
        queueSave();
      });

      const promptsArea = el("textarea", { id: `day${n}-prompts`, rows: "4" });
      promptsArea.value = day.prompts.join("\n");
      promptsArea.addEventListener("input", () => {
        day.prompts = promptsArea.value.split("\n").map((line) => line.trim()).filter(Boolean);
        queueSave();
      });

      const prayerArea = el("textarea", { id: `day${n}-prayer`, rows: "3" });
      prayerArea.value = day.prayer;
      bindTextField(day, "prayer", prayerArea);

      const doneBox = el("input", { type: "checkbox", id: `day${n}-done` });
      doneBox.checked = day.completed;
      doneBox.addEventListener("change", () => {
        day.completed = doneBox.checked;
        queueSave();
      });

      daysWrap.append(
        el("article", { class: "card day", "data-day-id": day.id },
          el("header", { class: "day-header" },
            el("h2", { class: "day-title" }, `Day ${n}`),
            el("div", { class: "done-row" }, doneBox, el("label", { for: `day${n}-done` }, "Completed"))),
          el("div", { class: "field" }, el("label", { for: `day${n}-title` }, "Title"), titleInput),
          el("div", { class: "field" }, el("label", { for: `day${n}-purpose` }, "Purpose"), purposeArea),
          el("div", { class: "field" },
            el("label", { for: `day${n}-scripture` }, "Scripture"),
            scriptureInput,
            el("label", { for: `day${n}-note`, class: "sub-label" }, "Scripture note"),
            noteArea,
            el("p", { class: "hint" }, "Mark supporting passages honestly and name the context to read.")),
          el("div", { class: "field" }, el("label", { for: `day${n}-time` }, "Estimated time"), timeInput),
          el("div", { class: "field" },
            el("label", { for: `day${n}-steps` }, "Instructions"),
            stepsArea,
            el("p", { class: "hint" }, "One step per line.")),
          el("div", { class: "field" },
            el("label", { for: `day${n}-prompts` }, "Reflection prompts"),
            promptsArea,
            el("p", { class: "hint" }, "One prompt per line.")),
          el("div", { class: "field" }, el("label", { for: `day${n}-prayer` }, "Closing prayer"), prayerArea))
      );
    });

    view.append(
      el("header", { class: "card plan-header stack" },
        el("h1", { tabindex: "-1" }, s.title ?? "Formation Plan"),
        el("p", { class: "meta-line" },
          plan.curated
            ? "Curated plan for the bundled sample sermon. Supporting passages are marked."
            : `Template plan built around ${plan.principalRef}. Supporting suggestions should be read in their own context.`),
        el("div", { class: "field" },
          el("label", { for: "plan-thesis" }, "Thesis (editable)"),
          thesisArea),
        el("div", { class: "actions" },
          exportButton,
          resetButton),
        el("p", { class: "hint" }, `Export file name: ${filenamePreview}`)),
      guardrailEl(),
      daysWrap,
      el("footer", { class: "page-footer" },
        "No streaks or scores here. Completion is not maturity; Christ is your standing. Edit freely and keep what serves love.")
    );
  }

  function initialState(): AppState {
    return { version: 1, screen: "import", sermonRaw: null, principalRef: null, thesis: null, plan: null };
  }

  render();
}

const root = document.getElementById("app");
if (root) mount(root);
