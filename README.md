# Sermon to Practice

A private, local-first web app that turns one sermon Markdown file into an editable
seven-day Christian spiritual-formation plan. It keeps Scripture in context, makes
every exercise editable, and exports clean Obsidian Markdown. It is a devotional
aid—not a substitute for pastoral care, spiritual direction, or counselling.

The application runs entirely in the browser. It has no account, analytics, cloud
sermon storage, or runtime AI dependency. A hosted copy necessarily downloads its
HTML, JavaScript, and CSS over the network; imported sermons and plans remain in
the browser's unencrypted origin-local `localStorage` until the user resets the app
or clears site data. Do not import material that should not be stored on that device.

**Try it:** https://duncanrobinson115-prog.github.io/sermon-to-practice/

## Quick start

```bash
git clone https://github.com/duncanrobinson115-prog/sermon-to-practice.git
cd sermon-to-practice
npm install
npm run dev
```

## Commands

```bash
npm install        # install dev dependencies (vite, typescript, vitest, js-yaml)
npm run dev        # run locally at http://localhost:5173
npm test           # run the unit-test suite (vitest, 62 tests)
npm run build      # typecheck (tsc --noEmit) + production build (vite build)
npm run preview    # serve the production build at http://localhost:4173
```

Verified on Node v22.23.2 / macOS arm64.

## What it does

1. **Import** — load the bundled sample sermon (`sample-sermon.md`), paste sermon
   Markdown, or upload a `.md` file. YAML frontmatter, H1 title, Scripture
   references (frontmatter *and* body scan), and themes are extracted; malformed or
   missing frontmatter degrades gracefully with visible warnings.
2. **Review** — shows the extracted title, themes, references, and body preview.
   The user picks the principal Scripture reference as the biblical spine and edits
   a one-sentence thesis before generating.
3. **Generate** — seven distinct days: read in context · receive grace · examine
   motives without shame · practise neighbour-love concretely · attend to
   relationships and responsibility · practise in community · Sabbath review with a
   rule of life. Every day has title, purpose, Scripture, estimated time, numbered
   instructions, reflection prompts, closing prayer, and an optional completion
   checkbox. Generation is deterministic and template-driven; no external AI is called.
   The bundled sample gets curated content shaped by Matthew 22:34–40,
   1 Corinthians 13:1–7, Romans 5:1–5, Luke 10:25–37, and Hebrews 10:19–25, with
   supporting passages explicitly marked as such — and that curated plan is used
   only when the sermon's Matthew 22 spine stays selected as principal reference;
   deliberately choosing any other passage (e.g. Matthew 7:15–23) generates the
   generic template plan around that chosen spine instead.
4. **Edit & persist** — every plan field is editable; state autosaves to
   `localStorage` (key `sermon-to-practice-spike:v1`) and restores on reload;
   reset asks for confirmation and restores the sample state.
5. **Export** — downloads Obsidian-flavoured Markdown named
   `(DDMMYYYY) <Sermon Title> - Formation Plan.md`, with YAML properties
   (`title`, `date`, `type`, `source_sermon`, `scripture`, `themes`, `tags`),
   all seven days, and the pastoral guardrail.

## Design & accessibility

Warm, restrained, Notion-inspired reading interface: white and `#f6f5f4`
surfaces, warm dark text, thin borders, a single blue accent, Inter/system font,
generous whitespace. Semantic headings, real `<label>`s, fieldset/legend radio
group for reference choice, visible focus states, `role="status"` feedback
region, responsive single-column layout. No gradients, sparkles, streaks, or
scores.

## Privacy

All processing happens in the browser. No account, no analytics, no cloud API.
Application code issues zero network requests (verified by grepping the shipped
bundle); exports are generated via local `Blob` download only.

## Testing

Unit tests cover the four areas required by the spec:

| Area | File | Highlights |
| --- | --- | --- |
| Sermon parsing | `src/lib/parse.test.ts` | Sample extraction, ordinal canonicalisation (`First Corinthians 13:1–3` → `1 Corinthians 13:1-3`), en/em-dash handling, empty input rejection, unclosed/garbled frontmatter, theme fallback |
| Plan generation | `src/lib/generate.test.ts` | Exactly 7 days, complete fields per day, supporting-passage marking, context-reading requirement on every day, facts/feelings/interpretations/responsibility/identity lenses, no forced reconciliation, no gamification language, empty-sermon rejection |
| Persistence serialization | `src/lib/persist.test.ts` | Round-trips, corrupted JSON, wrong version, malformed days/screens rejected with warnings |
| Markdown export | `src/lib/exportMd.test.ts` | Filename date/sanitisation, frontmatter validated with a real YAML parser (`js-yaml`), all seven days present, guardrail included |

## Verdict

**VALIDATED**

The core spike question is answered **yes**: a sermon Markdown file can be parsed locally, reviewed around an explicit biblical spine, converted into an editable seven-day formation plan, persisted in-browser, and exported as valid Obsidian Markdown.

Verified evidence:

- `npm test` — **62/62 tests pass** across parsing, generation, persistence, and export.
- `npm run build` — strict TypeScript check and production build pass.
- Headless browser walkthrough — sample import, three extracted references, Matthew 22 selected as the intended spine, exactly seven generated days, and 56 editable plan fields.
- Desktop and 390px mobile screenshots reviewed — no clipping, overlap, or horizontal overflow; visual hierarchy is restrained and readable.
- Real browser download — exported a 10,703-byte Markdown file with seven days and YAML parsed successfully by `js-yaml`.
- Theological review — Jesus, the Spirit, prior grace, contextual Scripture reading, neighbour-love, participant agency, and the distinction between forgiveness, reconciliation, responsibility, and boundaries are preserved.

Before production use, still complete a screen-reader audit and test the workflow with several structurally different sermons. Those are hardening tasks, not blockers to the feasibility verdict.

## Known limitations

- The YAML frontmatter reader supports a pragmatic subset (scalars and string
  lists); exotic YAML is ignored with warnings rather than parsed.
- Scripture-reference scanning is regex-based over a book-name list; unusual
  abbreviations ("Mt 5") are not detected.
- Non-sample sermons receive faithful template content rather than sermon-specific
  prose; users are expected to edit.
