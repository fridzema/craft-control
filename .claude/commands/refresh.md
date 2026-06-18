---
description: Re-run all analyzers and refresh the framework findings from current data
argument-hint: "(optional) a dimension to focus on, e.g. code-quality"
allowed-tools: Bash(make:*), Bash(git status:*), Bash(git diff:*), Read, Edit, Glob, Grep
---

You are refreshing this craft-control framework from the current data (my live
Claude history + repos). Work in this order and do not skip steps.

1. Run `make report`. This regenerates all four analysis reports — history,
   repos (machine + GitHub), code-quality, learning — into
   `analysis/<dimension>/<today>-report.md`. Then run `make test` to confirm the
   miners still pass. If either fails, stop and show me the failure.

2. Read today's four fresh reports under `analysis/`.

3. For each dimension, compare today's figures against the numbers currently
   cited in `framework/<dimension>/findings.md` and `framework/synthesis.md`.
   Identify what changed materially — for example: the correction / scope-drift
   share, plan-mode usage, edit-failure rate, verification ratio, exploration vs
   exploitation split, any new language/tool first-seen, repo health (tests,
   READMEs, abandoned count), weekly intensity trend.

4. Update each `framework/<dimension>/findings.md` and `framework/synthesis.md`
   so their numbers and interpretations match today's reports. Keep the existing
   structure and voice; change only what the data changed. Never invent figures —
   use the values from the reports.

5. In `framework/improvement-backlog.md`: append any genuinely new, actionable
   item the data surfaced, and mark an existing item as done (strike or note it)
   if the metric it targeted has clearly improved. Renumber nothing; just add or
   annotate.

6. Give me a short "what drifted" summary: the 3-5 metrics that moved most since
   the last refresh, the direction they moved, and whether the high-leverage
   backlog items show any movement.

If $ARGUMENTS names a dimension, still run the full `make report` (cheap) but
focus your reading, updates, and summary on that dimension.

Do NOT commit anything automatically. End by running `git status`, showing it to
me alongside the drift summary, and asking whether I want to commit. Suggest a
conventional-commit message like `docs: refresh framework findings <today>`.
