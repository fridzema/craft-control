---
description: Generate the designed craft-control.html report from your data and the template
argument-hint: "(optional) output language, e.g. Dutch (defaults to English)"
allowed-tools: Read, Write, Glob, Bash(git status:*)
---

Generate the designed report `docs/craft-control.html` from
`docs/craft-control.template.html` and my own data. Work in this order.

1. Read `docs/craft-control.template.html`. It is the visual system with `SLOT`
   regions marked in HTML comments. You will copy it verbatim and replace only
   the SLOT regions — keep every line of CSS and component markup unchanged.

2. Read the source material:
   - `framework/synthesis.md` (the through-line and 90-day focus),
   - the four `framework/<dimension>/findings.md`,
   - `framework/improvement-backlog.md`,
   - today's reports under `analysis/<dimension>/` for exact figures,
   - if present, `data/*.json` for precise numbers behind the figures.
   If `framework/synthesis.md` is still the empty scaffold, stop and tell me to
   run `/refresh` first — there is nothing to synthesize yet.

3. Fill every SLOT:
   - Prose: ground every sentence in the findings; write in the reflective
     essay voice of the template's headers. No invented claims.
   - Figures: set bar widths so the largest value is `width:100%` and the rest
     are proportional; put the real counts in the `.val` spans and real labels
     in the `.lbl` spans. For the time-of-day polyline, shape the 13 points to
     the hours histogram and set the peak marker text.
   - Numbers: use the exact values from the reports. Never invent figures.
   - If a section has no supporting data (e.g. an empty tech-radar ring, or the
     second pull quote), remove that element cleanly rather than leaving a slot.

4. Language: default English. If $ARGUMENTS names a language, write all prose in
   that language (keep code, labels, and `make` commands as-is).

5. Write the result to `docs/craft-control.html` (do NOT overwrite the template).

6. Tell me it is written, note any sections you removed for lack of data, and
   remind me I can open `docs/craft-control.html` directly in a browser
   (`file://`) to view it. Do not commit automatically.
