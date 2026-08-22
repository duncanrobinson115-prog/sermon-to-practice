# Sermon-to-Practice Spike

## Purpose

Build a private, local-first web application that turns one sermon Markdown file into an editable seven-day Christian spiritual-formation plan. This is a feasibility spike, not a production spiritual director.

## Product principles

- The sermon supplies themes and references, but Scripture—not inspirational abstraction—must provide the biblical spine.
- Keep Jesus, the Holy Spirit, and grace central.
- Do not proof-text. The plan must tell users to read the selected passage in its immediate context.
- Do not force emotional resolution, disclosure, forgiveness, or reconciliation.
- Distinguish facts, feelings, interpretations, responsibility, and identity.
- No shame-producing streaks, scores, gamification, or claims that completion equals spiritual maturity.
- All data stays in the browser. No account, cloud API, analytics, or network storage.
- Include a brief guardrail: the tool is not counselling; destabilising material belongs with appropriate pastoral or clinical support.

## Required experience

1. **Import**
   - Load the bundled sample sermon.
   - Paste sermon Markdown.
   - Upload a `.md` file.
   - Parse YAML frontmatter, H1 title, Scripture references, and themes.

2. **Review the sermon**
   - Show extracted title, themes, references, and a body preview.
   - Let the user choose the principal Scripture reference as the biblical spine.
   - Let the user edit a one-sentence sermon thesis before generation.

3. **Generate a seven-day plan**
   - Produce seven distinct, editable days:
     1. Read in context
     2. Receive grace
     3. Examine motives without shame
     4. Practice neighbour-love concretely
     5. Attend to relationships and responsibility
     6. Practice in community
     7. Sabbath review and a small rule-of-life commitment
   - Every day has: title, purpose, Scripture, estimated time, numbered instructions, reflection prompts, closing prayer, and optional completion checkbox.
   - Generation can be deterministic and template-driven for this spike. Do not call an external AI service.
   - For the bundled sample, provide thoughtful content shaped by Matthew 22:34–40, 1 Corinthians 13:1–7, Romans 5:1–5, Luke 10:25–37, and Hebrews 10:19–25. Clearly mark supporting passages; do not pretend all were the sermon’s main text.

4. **Edit and persist**
   - All plan fields editable.
   - Save automatically to localStorage.
   - Reload restores imported sermon, edits, and completion state.
   - Reset button requires confirmation and restores sample state.

5. **Export**
   - Download valid Obsidian Markdown with YAML Properties.
   - Filename: `(DDMMYYYY) <Sermon Title> - Formation Plan.md` using the export date.
   - Properties: title, date, type, source_sermon, scripture, themes, tags.
   - Markdown includes all seven days and the pastoral guardrail.

6. **Design and accessibility**
   - Warm, restrained, reading-first interface inspired by Notion: white and #f6f5f4 surfaces, warm dark text, thin borders, one blue accent, Inter/system font, generous whitespace.
   - Responsive on mobile and desktop.
   - Keyboard navigable with visible focus states, real labels, semantic headings, and WCAG AA contrast.
   - Avoid gradients, glassmorphism, generic AI sparkles, excessive cards, and religious clip art.

## Technical constraints

- Use Vite + TypeScript. React is acceptable but not required.
- Keep dependencies modest.
- Unit-test parsing, plan generation, persistence serialization, and Markdown export.
- Run the test suite and production build.
- Add a README with exact commands and a `## Verdict` section grounded in completed verification evidence.

## Acceptance criteria

- `npm test` passes.
- `npm run build` passes.
- Sample sermon loads and creates exactly seven days.
- Malformed or missing frontmatter degrades gracefully.
- Empty sermon input produces a clear validation message rather than a broken plan.
- Exported frontmatter parses as valid YAML.
- No network requests are made by application code.
