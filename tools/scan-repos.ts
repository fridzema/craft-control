import { existsSync } from "node:fs";
import { readdir } from "node:fs/promises";
import {
  activityStatus, readmeTier, aggregateLanguages,
} from "./lib/repo-classify";
import { renderMachineReport, renderGithubReport } from "./lib/repo-report";
import { loadConfig, type Thresholds } from "./lib/config";
import type { MachineRepo, GhRepo } from "./lib/repo-types";

function isoDate(now: Date): string {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function git(dir: string, args: string[]): string {
  const r = Bun.spawnSync(["git", "-C", dir, ...args]);
  return r.success ? r.stdout.toString().trim() : "";
}

async function findRepos(root: string): Promise<string[]> {
  const repos: string[] = [];
  const entries = await readdir(root, { withFileTypes: true });
  for (const e of entries) {
    if (!e.isDirectory()) continue;
    const p = `${root}/${e.name}`;
    if (existsSync(`${p}/.git`)) { repos.push(p); continue; }
    try {
      const sub = await readdir(p, { withFileTypes: true });
      for (const s of sub) {
        if (s.isDirectory() && existsSync(`${p}/${s.name}/.git`)) repos.push(`${p}/${s.name}`);
      }
    } catch { /* not readable, skip */ }
  }
  return repos;
}

function extOf(path: string): string | undefined {
  const base = path.slice(path.lastIndexOf("/") + 1);
  const dot = base.lastIndexOf(".");
  return dot > 0 ? base.slice(dot + 1).toLowerCase() : undefined;
}

const TEST_RE = /(^|\/)(tests?|spec)\/|\.(test|spec)\.|Test\.php$/i;

async function scanMachine(path: string, now: Date, t: Thresholds): Promise<MachineRepo> {
  const name = path.slice(path.lastIndexOf("/") + 1);
  const lastCommit = git(path, ["log", "-1", "--format=%cI"]) || undefined;
  const remote = git(path, ["remote", "get-url", "origin"]) || undefined;
  const files = git(path, ["ls-files"]).split("\n").filter(Boolean);
  const extCounts: Record<string, number> = {};
  let hasTests = false;
  for (const f of files) {
    if (TEST_RE.test(f)) hasTests = true;
    const ext = extOf(f);
    if (ext) extCounts[ext] = (extCounts[ext] ?? 0) + 1;
  }
  const readmeFile = files.find((f) => !f.includes("/") && /^readme/i.test(f));
  let readmeWords = 0;
  if (readmeFile) {
    const text = await Bun.file(`${path}/${readmeFile}`).text().catch(() => "");
    readmeWords = text.split(/\s+/).filter(Boolean).length;
  }
  return {
    name, path, lastCommit, status: activityStatus(lastCommit, now, t), remote,
    fileCount: files.length, languages: aggregateLanguages(extCounts),
    hasTests, readmeWords, readmeTier: readmeTier(readmeWords, t),
  };
}

interface GhRaw {
  name: string; isPrivate: boolean; isFork: boolean; isArchived: boolean;
  primaryLanguage: { name: string } | null; pushedAt: string | null;
  stargazerCount: number; diskUsage: number;
}

function scanGithub(now: Date, owner: string, t: Thresholds): GhRepo[] {
  const r = Bun.spawnSync([
    "gh", "repo", "list", owner, "--limit", "300", "--json",
    "name,isPrivate,isFork,isArchived,primaryLanguage,pushedAt,stargazerCount,diskUsage",
  ]);
  if (!r.success) { console.warn("gh failed; skipping GitHub scan"); return []; }
  const raw = JSON.parse(r.stdout.toString()) as GhRaw[];
  return raw.map((g) => ({
    name: g.name, isPrivate: g.isPrivate, isFork: g.isFork, isArchived: g.isArchived,
    primaryLanguage: g.primaryLanguage?.name, pushedAt: g.pushedAt ?? undefined,
    stars: g.stargazerCount, diskUsage: g.diskUsage,
    status: activityStatus(g.pushedAt ?? undefined, now, t),
  }));
}

async function main(): Promise<void> {
  const cfg = await loadConfig();
  const now = new Date();
  const date = isoDate(now);

  const paths = await findRepos(cfg.workspaceRoot);
  const machine: MachineRepo[] = [];
  for (const p of paths) machine.push(await scanMachine(p, now, cfg.thresholds));

  const github = scanGithub(now, cfg.githubOwner, cfg.thresholds);

  await Bun.write("data/repos-machine.json", JSON.stringify(machine, null, 2));
  await Bun.write("data/repos-github.json", JSON.stringify(github, null, 2));
  await Bun.write(`analysis/repos-machine/${date}-report.md`, renderMachineReport(machine, date));
  await Bun.write(`analysis/repos-github/${date}-report.md`, renderGithubReport(github, date));

  console.log(`machine=${machine.length} github=${github.length}`);
  console.log(`wrote analysis/repos-machine/${date}-report.md and analysis/repos-github/${date}-report.md`);
}

await main();
