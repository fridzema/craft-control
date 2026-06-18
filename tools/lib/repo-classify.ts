import { DEFAULT_THRESHOLDS, type Thresholds } from "./config";

const EXT_LANG: Record<string, string> = {
  ts: "TypeScript", tsx: "TypeScript", mts: "TypeScript", cts: "TypeScript",
  js: "JavaScript", mjs: "JavaScript", cjs: "JavaScript", jsx: "JavaScript",
  vue: "Vue", svelte: "Svelte",
  php: "PHP",
  swift: "Swift",
  rs: "Rust",
  py: "Python",
  go: "Go",
  rb: "Ruby",
  java: "Java", kt: "Kotlin",
  c: "C", h: "C/C++", cpp: "C++", cc: "C++", hpp: "C++",
  cs: "C#",
  css: "CSS", scss: "SCSS", sass: "SCSS", less: "Less",
  html: "HTML",
  md: "Markdown", mdx: "Markdown",
  json: "JSON", yml: "YAML", yaml: "YAML", toml: "TOML",
  sh: "Shell", bash: "Shell",
  sql: "SQL",
};

export function daysSince(iso: string, now: Date): number {
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return Number.POSITIVE_INFINITY;
  return (now.getTime() - t) / 86_400_000;
}

export function activityStatus(
  iso: string | undefined,
  now: Date,
  t: Thresholds = DEFAULT_THRESHOLDS,
): "active" | "dormant" | "abandoned" | "unknown" {
  if (!iso) return "unknown";
  const d = daysSince(iso, now);
  if (!Number.isFinite(d)) return "unknown";
  if (d <= t.activeDays) return "active";
  if (d <= t.dormantDays) return "dormant";
  return "abandoned";
}

export function readmeTier(words: number, t: Thresholds = DEFAULT_THRESHOLDS): "none" | "stub" | "ok" | "rich" {
  if (words <= 0) return "none";
  if (words < t.readmeStub) return "stub";
  if (words < t.readmeOk) return "ok";
  return "rich";
}

export function extToLanguage(ext: string): string | undefined {
  return EXT_LANG[ext.toLowerCase()];
}

export function aggregateLanguages(extCounts: Record<string, number>): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [ext, n] of Object.entries(extCounts)) {
    const lang = extToLanguage(ext);
    if (!lang) continue;
    out[lang] = (out[lang] ?? 0) + n;
  }
  return out;
}
