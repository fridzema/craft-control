import type { Aggregate } from "./types";

function topN(rec: Record<string, number>, n: number): Array<[string, number]> {
  return Object.entries(rec).sort((a, b) => b[1] - a[1]).slice(0, n);
}

function table(rows: Array<[string, number]>, head: string): string {
  const lines = [`| ${head} | count |`, "| --- | ---: |"];
  for (const [k, v] of rows) lines.push(`| ${k} | ${v} |`);
  return lines.join("\n");
}

function hourSpark(hours: number[]): string {
  const max = Math.max(1, ...hours);
  const blocks = "▁▂▃▄▅▆▇█";
  return hours
    .map((h) => blocks[Math.min(blocks.length - 1, Math.floor((h / max) * (blocks.length - 1)))])
    .join("");
}

export function renderReport(agg: Aggregate, generatedAt: string, files = 0): string {
  const sessions = agg.sessionIds.size;
  const correctionRate = agg.userMessages
    ? ((agg.userCorrections / agg.userMessages) * 100).toFixed(1)
    : "0.0";
  const totalTokens = agg.tokens.input + agg.tokens.output + agg.tokens.cacheRead + agg.tokens.cacheCreation;
  const dates = Object.keys(agg.byDate).sort();
  const span = dates.length ? `${dates[0]} → ${dates[dates.length - 1]}` : "n/a";
  const activeDays = dates.length;

  return [
    `# Claude Code History — Analysis`,
    ``,
    `Generated: ${generatedAt}`,
    ``,
    `## Overview`,
    ``,
    `- Conversations (distinct sessionId): **${sessions}**`,
    `- Transcript files (incl. sidechains/subagents): **${files}**`,
    `- Date span: **${span}** over **${activeDays}** active days`,
    `- Events: **${agg.events}**`,
    `- Projects: **${Object.keys(agg.projects).length}**`,
    `- User prompts (non-meta): **${agg.userMessages}**`,
    `- Correction-rate (rework proxy): **${correctionRate}%** (${agg.userCorrections}/${agg.userMessages})`,
    `- Tool errors observed: **${agg.toolErrors}**`,
    `- Tokens total: **${totalTokens.toLocaleString()}** (output ${agg.tokens.output.toLocaleString()})`,
    ``,
    `## Time of day (assistant activity, local time)`,
    ``,
    `\`\`\``,
    `00${" ".repeat(6)}06${" ".repeat(6)}12${" ".repeat(6)}18${" ".repeat(4)}23`,
    hourSpark(agg.hours),
    `\`\`\``,
    ``,
    `## Tools (top 20)`,
    ``,
    table(topN(agg.toolUses, 20), "tool"),
    ``,
    `## Languages touched (file extensions, top 20)`,
    ``,
    table(topN(agg.fileExts, 20), "ext"),
    ``,
    `## Models`,
    ``,
    table(topN(agg.models, 20), "model"),
    ``,
    `## Projects (by session count, top 30)`,
    ``,
    table(topN(agg.projects, 30), "project"),
    ``,
  ].join("\n");
}
