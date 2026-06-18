export interface Thresholds {
  activeDays: number;
  dormantDays: number;
  churn: number;
  readmeStub: number;
  readmeOk: number;
}

export interface Config {
  githubOwner: string;
  historyRoot: string;
  workspaceRoot: string;
  exploitation: string[];
  thresholds: Thresholds;
}

export const DEFAULT_THRESHOLDS: Thresholds = {
  activeDays: 90, dormantDays: 365, churn: 5, readmeStub: 100, readmeOk: 400,
};

export function expandHome(p: string, home: string): string {
  return p.startsWith("~") ? home + p.slice(1) : p;
}

export function mergeDefaults(raw: Partial<Config>, home: string): Config {
  return {
    githubOwner: raw.githubOwner ?? "auto",
    historyRoot: expandHome(raw.historyRoot ?? "~/.claude/projects", home),
    workspaceRoot: expandHome(raw.workspaceRoot ?? "~/workspace", home),
    exploitation: raw.exploitation ?? [],
    thresholds: { ...DEFAULT_THRESHOLDS, ...(raw.thresholds ?? {}) },
  };
}

export function resolveOwner(owner: string, ghLogin: string): string {
  return owner === "auto" ? ghLogin : owner;
}

export async function loadConfig(): Promise<Config> {
  const home = process.env["HOME"] ?? "";
  const file = Bun.file("craft-control.config.json");
  if (!(await file.exists())) {
    throw new Error("craft-control.config.json not found — run `make init` first.");
  }
  const raw = JSON.parse(await file.text()) as Partial<Config>;
  const cfg = mergeDefaults(raw, home);
  if (cfg.githubOwner === "auto") {
    const r = Bun.spawnSync(["gh", "api", "user", "--jq", ".login"]);
    cfg.githubOwner = r.success ? r.stdout.toString().trim() : "";
  }
  return cfg;
}
