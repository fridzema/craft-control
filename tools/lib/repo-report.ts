import type { MachineRepo, GhRepo } from "./repo-types";

function countBy<T>(items: T[], key: (t: T) => string): Record<string, number> {
  const out: Record<string, number> = {};
  for (const it of items) out[key(it)] = (out[key(it)] ?? 0) + 1;
  return out;
}

function sumLanguages(repos: MachineRepo[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const r of repos) {
    for (const [lang, n] of Object.entries(r.languages)) out[lang] = (out[lang] ?? 0) + n;
  }
  return out;
}

function langTable(rec: Record<string, number>, n: number): string {
  const rows = Object.entries(rec).sort((a, b) => b[1] - a[1]).slice(0, n);
  const lines = ["| language | files |", "| --- | ---: |"];
  for (const [k, v] of rows) lines.push(`| ${k} | ${v} |`);
  return lines.join("\n");
}

function statusLine(rec: Record<string, number>): string {
  const order = ["active", "dormant", "abandoned", "unknown"];
  return order.map((s) => `${s}: **${rec[s] ?? 0}**`).join(" · ");
}

export function renderMachineReport(repos: MachineRepo[], generatedAt: string): string {
  const byStatus = countBy(repos, (r) => r.status);
  const top = (l: Record<string, number>): string =>
    Object.entries(l).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k]) => k).join(", ") || "-";
  const rows = repos
    .slice()
    .sort((a, b) => (b.lastCommit ?? "").localeCompare(a.lastCommit ?? ""))
    .map((r) =>
      `| ${r.name} | ${r.status} | ${(r.lastCommit ?? "").slice(0, 10) || "?"} | ${top(r.languages)} | ${r.hasTests ? "yes" : "no"} | ${r.readmeTier} |`);
  return [
    `# Machine Repos — Analysis`,
    ``,
    `Generated: ${generatedAt}`,
    ``,
    `## Overview`,
    ``,
    `- Repos: **${repos.length}**`,
    `- Activity: ${statusLine(byStatus)}`,
    `- With tests: **${repos.filter((r) => r.hasTests).length}**`,
    `- README none/stub: **${repos.filter((r) => r.readmeTier === "none" || r.readmeTier === "stub").length}**`,
    ``,
    `## Languages (files across all machine repos, top 20)`,
    ``,
    langTable(sumLanguages(repos), 20),
    ``,
    `## Repos (newest commit first)`,
    ``,
    `| repo | status | last commit | top langs | tests | readme |`,
    `| --- | --- | --- | --- | --- | --- |`,
    ...rows,
    ``,
  ].join("\n");
}

export function renderGithubReport(repos: GhRepo[], generatedAt: string): string {
  const byStatus = countBy(repos, (r) => r.status);
  const byLang = countBy(repos.filter((r) => r.primaryLanguage), (r) => r.primaryLanguage as string);
  const priv = repos.filter((r) => r.isPrivate).length;
  const forks = repos.filter((r) => r.isFork).length;
  const archived = repos.filter((r) => r.isArchived).length;
  const topStars = repos
    .slice()
    .sort((a, b) => b.stars - a.stars)
    .slice(0, 15)
    .map((r) => `| ${r.name} | ${r.stars} | ${r.primaryLanguage ?? "-"} | ${r.status} |`);
  const abandoned = repos
    .filter((r) => r.status === "abandoned" && !r.isArchived && !r.isFork)
    .map((r) => r.name);
  return [
    `# GitHub Repos — Analysis`,
    ``,
    `Generated: ${generatedAt}`,
    ``,
    `## Overview`,
    ``,
    `- Repos: **${repos.length}** (private **${priv}**, public **${repos.length - priv}**)`,
    `- Forks: **${forks}** · Archived: **${archived}**`,
    `- Activity: ${statusLine(byStatus)}`,
    ``,
    `## Primary language (repo count, top 20)`,
    ``,
    langTable(byLang, 20),
    ``,
    `## Top by stars`,
    ``,
    `| repo | stars | language | status |`,
    `| --- | ---: | --- | --- |`,
    ...topStars,
    ``,
    `## Abandoned (no push > 1y, not archived/fork): ${abandoned.length}`,
    ``,
    abandoned.length ? abandoned.map((n) => `- ${n}`).join("\n") : "_none_",
    ``,
  ].join("\n");
}
