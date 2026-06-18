import type { Quality } from "./quality";

function table(rec: Record<string, number>, head: string): string {
  const rows = Object.entries(rec).sort((a, b) => b[1] - a[1]);
  const lines = [`| ${head} | count |`, "| --- | ---: |"];
  for (const [k, v] of rows) lines.push(`| ${k} | ${v} |`);
  if (rows.length === 0) lines.push("| _none_ | 0 |");
  return lines.join("\n");
}

export function renderQualityReport(q: Quality, generatedAt: string): string {
  const editFailures = (q.errorsByCategory["edit-no-match"] ?? 0) + (q.errorsByCategory["edit-not-unique"] ?? 0);
  const editRate = q.editAttempts ? ((editFailures / q.editAttempts) * 100).toFixed(1) : "0.0";
  const verifyTotal = Object.values(q.verifyByKind).reduce((a, b) => a + b, 0);
  const verifyRatio = q.bashTotal ? ((verifyTotal / q.bashTotal) * 100).toFixed(1) : "0.0";
  const correctionRate = q.userMessages ? ((q.corrections / q.userMessages) * 100).toFixed(1) : "0.0";
  const churn = q.worstChurn
    .map((c) => `- ${c.edits}× \`${c.path}\` (${c.file})`)
    .join("\n");

  return [
    `# Code Quality — Analysis`,
    ``,
    `Generated: ${generatedAt}`,
    ``,
    `## Overview`,
    ``,
    `- Edit-failure rate: **${editRate}%** (${editFailures}/${q.editAttempts} edit attempts)`,
    `- Tool errors total: **${q.errors}**`,
    `- Verification commands: **${verifyTotal}** (**${verifyRatio}%** of ${q.bashTotal} Bash calls)`,
    `- Corrections: **${q.corrections}** of ${q.userMessages} prompts (**${correctionRate}%**)`,
    `- Rework: **${q.thrashIncidents}** thrash incidents (same file edited ≥5× in one transcript)`,
    ``,
    `## Error taxonomy`,
    ``,
    table(q.errorsByCategory, "category"),
    ``,
    `## Verification discipline (Bash commands by kind)`,
    ``,
    table(q.verifyByKind, "kind"),
    ``,
    `## Correction taxonomy (heuristic)`,
    ``,
    table(q.correctionsByCategory, "category"),
    ``,
    `## Worst rework (top files by within-transcript edits)`,
    ``,
    churn || "_none_",
    ``,
  ].join("\n");
}
