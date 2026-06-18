---
description: First-run setup for craft-control — detect config and run the first analysis
allowed-tools: Bash(make:*), Bash(gh api user:*), Read, Edit
---

Set this craft-control instance up for me:

1. If `craft-control.config.json` does not exist, run `make init` (it detects my
   GitHub owner via `gh` and writes the config).
2. Read the config. Ask me which of my project name patterns are work/client
   work (these go in `exploitation`; everything else counts as exploration) and
   confirm `workspaceRoot`. Edit the config accordingly.
3. Run `make report` to generate the first analysis, then `make test`.
4. Tell me it worked and that I can now run `/refresh` to interpret the results
   into the framework findings.
