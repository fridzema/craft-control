import type { Learning } from "./learning";

function midpoint(min: string, max: string): string {
  const a = new Date(min).getTime();
  const b = new Date(max).getTime();
  if (Number.isNaN(a) || Number.isNaN(b)) return min;
  const mid = new Date(a + (b - a) / 2);
  return `${mid.getUTCFullYear()}-${String(mid.getUTCMonth() + 1).padStart(2, "0")}-${String(mid.getUTCDate()).padStart(2, "0")}`;
}

function firstSeenTable(rec: Record<string, string>, mid: string): string {
  const rows = Object.entries(rec).sort((a, b) => a[1].localeCompare(b[1]));
  const lines = ["| item | first seen | new in window |", "| --- | --- | --- |"];
  for (const [k, v] of rows) lines.push(`| ${k} | ${v} | ${v > mid ? "yes" : ""} |`);
  if (rows.length === 0) lines.push("| _none_ | - | |");
  return lines.join("\n");
}

export function renderLearningReport(l: Learning, generatedAt: string): string {
  const sessions = l.sessionIds.size;
  const mid = midpoint(l.minDate, l.maxDate);
  const sExploit = l.sessionsByClass["exploitation"] ?? 0;
  const sExplore = l.sessionsByClass["exploration"] ?? 0;
  const sTotal = sExploit + sExplore || 1;
  const eExploit = l.eventsByClass["exploitation"] ?? 0;
  const eExplore = l.eventsByClass["exploration"] ?? 0;
  const eTotal = eExploit + eExplore || 1;
  const weeks = Object.entries(l.weekly).sort((a, b) => a[0].localeCompare(b[0]));
  const weekRows = weeks.map(([w, n]) => `| ${w} | ${n} |`);

  return [
    `# Learning & Growth — Analysis`,
    ``,
    `Generated: ${generatedAt}`,
    ``,
    `## Overview`,
    ``,
    `- Window: **${l.minDate} → ${l.maxDate}** (midpoint ${mid})`,
    `- Sessions: **${sessions}**; user prompts: **${l.userPrompts}**`,
    ``,
    `## Exploration vs exploitation (heuristic)`,
    ``,
    `- Sessions: exploration **${sExplore}** (${((sExplore / sTotal) * 100).toFixed(0)}%) · exploitation **${sExploit}** (${((sExploit / sTotal) * 100).toFixed(0)}%)`,
    `- Events: exploration **${eExplore}** (${((eExplore / eTotal) * 100).toFixed(0)}%) · exploitation **${eExploit}** (${((eExploit / eTotal) * 100).toFixed(0)}%)`,
    ``,
    `## Adoption timeline — languages (first seen; "new in window" = after midpoint)`,
    ``,
    firstSeenTable(l.firstSeenLang, mid),
    ``,
    `## Adoption timeline — tools (first seen)`,
    ``,
    firstSeenTable(l.firstSeenTool, mid),
    ``,
    `## Weekly work intensity (user prompts per ISO week)`,
    ``,
    `| week | prompts |`,
    `| --- | ---: |`,
    ...weekRows,
    ``,
    `> Note: first-seen is left-censored — items dated at the window start were likely already in use before it. Only "new in window" items are confident new adoptions.`,
    ``,
  ].join("\n");
}
