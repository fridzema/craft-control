# craft-control

**Become a better developer — measured from your own work, not generic advice.**

craft-control mines *your* Claude Code session history and *your* repositories,
builds a living knowledge base of your development patterns across four
dimensions, and generates a designed report. It runs entirely on your machine.

It's the technical companion to the idea of a "flow-control" for time: where that
governs *when* you work, this governs *how well you spend your judgement* — the
scarce factor once agents do the typing.

> The premise: you get better by seeing your own patterns and changing one at a
> time. craft-control turns your real activity into that mirror.

---

## Quick start

1. Click **Use this template** on GitHub (or clone this repo).
2. Set it up:

   ```bash
   make install      # bun deps
   make init         # detects your GitHub owner, writes craft-control.config.json
   ```
   Then edit `craft-control.config.json` — list your work/client project name
   patterns under `exploitation` (everything else counts as exploration).

3. Run the analysis and build your knowledge base:

   ```bash
   make report       # mines your history + repos -> analysis/<dimension>/<today>.md
   ```

4. In Claude Code, interpret and present it:

   ```
   /refresh          # reads the reports, fills framework/ findings + synthesis
   /synthesize       # generates the designed docs/craft-control.html report
   ```

`/setup` does steps 2-3 conversationally if you'd rather not touch the config by
hand.

---

## How it works

```
  your data                miners (bun + TS)        analysis (markdown)       framework (living KB)        designed doc
 ┌──────────────┐         ┌─────────────────┐      ┌──────────────────┐      ┌──────────────────────┐    ┌──────────────┐
 │ ~/.claude/   │         │ mine-history    │      │ analysis/        │      │ framework/           │    │ docs/        │
 │  projects/   │───────▶ │ mine-quality    │────▶ │  claude-history/ │────▶ │  ai-workflow/        │──▶ │ craft-       │
 │ (transcripts)│         │ mine-learning   │      │  code-quality/   │      │  code-quality/       │    │  control     │
 │              │         │                 │      │  learning/       │      │  tech-radar/         │    │  .html       │
 │ your repos   │───────▶ │ scan-repos      │────▶ │  repos-machine/  │────▶ │  learning/           │──▶ │ (via         │
 │ + GitHub     │         │                 │      │  repos-github/   │      │  synthesis.md        │    │  /synthesize)│
 └──────────────┘         └─────────────────┘      └──────────────────┘      │  improvement-backlog │    └──────────────┘
    raw inputs            deterministic, tested      date-stamped snapshots    you + Claude interpret      polished
                          extraction                                          (via /refresh)              synthesis
```

1. **Sources** — your Claude transcripts (`~/.claude/projects`) and your git
   repos (local workspace + GitHub via `gh`).
2. **Miners** — small, unit-tested bun/TS programs stream the sources and extract
   metrics deterministically (no LLM in the measuring).
3. **Analysis** — each writes JSON to `data/` (local) and a markdown report to
   `analysis/<dimension>/<date>-report.md`. Reports are date-stamped — they
   accumulate into a time series you can diff to see yourself change.
4. **Framework** — `/refresh` curates the reports into the living KB and the
   prioritized `improvement-backlog.md`.
5. **Designed doc** — `/synthesize` renders the findings into a polished HTML
   report from `docs/craft-control.template.html`.

---

## The four dimensions

| Dimension | Question it answers | Fed by |
|---|---|---|
| **ai-workflow** | How effectively do you drive Claude/agents? | `mine-history` |
| **code-quality** | Where do edits miss, what errors recur, do you verify, where do you thrash? | `mine-quality` |
| **tech-radar** | What do you actually build in vs what you think you do? | `scan-repos` + history |
| **learning** | How does your repertoire and exploration balance move over time? | `mine-learning` |

`framework/synthesis.md` ties them into one story and names your highest-leverage focus.

---

## Configuration

`craft-control.config.json` (created by `make init`, gitignored):

```jsonc
{
  "githubOwner": "auto",                    // "auto" → your gh login
  "historyRoot": "~/.claude/projects",
  "workspaceRoot": "~/workspace",
  "exploitation": ["my-work-project"],      // patterns = client/sprint work; rest = exploration
  "thresholds": { "activeDays": 90, "dormantDays": 365, "churn": 5, "readmeStub": 100, "readmeOk": 400 }
}
```

See `craft-control.config.example.json` for a documented copy.

---

## Privacy

This is the important part — **read it before committing anything.**

- All processing is **local**. The only network call is `gh` (your own,
  already-authenticated GitHub CLI) to list your repo metadata.
- `analysis/` and `data/` are **gitignored by default**. Generated reports embed
  absolute file paths and private project names — they are meant to stay on your
  machine.
- Only the curated `framework/` markdown is committable, and only because *you*
  review it. If you commit `docs/craft-control.html`, check it for project names
  you don't want public first.
- Nothing is ever sent anywhere except your own GitHub.

---

## Commands

| Command | What it does |
|---|---|
| `make init` | Detect owner, write config, scaffold dirs |
| `make report` | Run all four miners |
| `make mine` / `scan` / `quality` / `learning` | Run one miner |
| `make test` | Run the test suite |
| `/setup` | Conversational first-run setup (Claude Code) |
| `/refresh` | Re-run miners + update findings + summarize what drifted |
| `/synthesize [language]` | Generate the designed `docs/craft-control.html` |

---

## Extending it

Adding a dimension or metric follows the test-first pattern the miners use:

1. Add pure extractor/classifier functions in `tools/lib/` with a `*.test.ts`
   (synthetic fixtures). Reuse `corpus.ts` and `extract.ts` rather than
   re-parsing.
2. Add an aggregator + a markdown renderer, each unit-tested.
3. Add a thin CLI in `tools/` wiring `scanCorpus` → aggregator → renderer, writing
   `data/<x>.json` + `analysis/<x>/<date>-report.md`. Read settings via
   `loadConfig()`.
4. Add a `make` target and fold it into `report`.
5. Add a `framework/<x>/` folder; `/refresh` will populate it.

---

## Tech & conventions

- **bun** (package management + test runner), **TypeScript** strict.
- Pure functions are unit-tested; CLIs are thin integration shells.
- Conventional commits. All processing local.

---

## License

MIT — see [LICENSE](LICENSE).
