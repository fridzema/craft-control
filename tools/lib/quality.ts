import type { RawLine } from "./types";
import { getType, getUserText, isUserCorrection } from "./extract";

export function classifyError(text: string): string {
  const t = text.toLowerCase();
  if (/string to replace not found/.test(t)) return "edit-no-match";
  if (/found \d+ matches of the string|replace_all is false/.test(t)) return "edit-not-unique";
  if (/exceeds maximum allowed size/.test(t)) return "file-too-large";
  if (/command not found/.test(t)) return "command-not-found";
  if (/permission denied|eacces/.test(t)) return "permission";
  if (/no such file|enoent|does not exist/.test(t)) return "file-not-found";
  if (/timed out|timeout/.test(t)) return "timeout";
  if (/exit code [1-9]/.test(t)) return "bash-nonzero";
  return "other";
}

export function verifyKinds(cmd: string): string[] {
  const kinds: string[] = [];
  if (/\b(pest|phpunit|vitest|jest|bun test|npm test|pnpm test|yarn test|go test|pytest)\b/i.test(cmd)) kinds.push("test");
  if (/\b(tsc|vue-tsc|phpstan|psalm)\b/i.test(cmd)) kinds.push("typecheck");
  if (/\b(eslint|pint|rector|prettier|biome|ruff|stylelint)\b/i.test(cmd)) kinds.push("lint");
  return kinds;
}

export function classifyCorrection(text: string): string {
  const t = text.toLowerCase().trim();
  if (/\b(stop|halt|abort|wacht|wait)\b/.test(t)) return "abort";
  if (/\b(revert|undo|terugdraaien|rollback)\b|git reset/.test(t)) return "revert";
  if (/\b(wrong|verkeerd|fout|incorrect)\b|not right|niet goed/.test(t)) return "wrong";
  if (/\b(don'?t|do not|niet doen|overkill|simpler|simpeler|only|just)\b|too much/.test(t)) return "scope";
  return "other";
}

export interface Quality {
  events: number;
  userMessages: number;
  corrections: number;
  correctionsByCategory: Record<string, number>;
  editAttempts: number;
  bashTotal: number;
  verifyByKind: Record<string, number>;
  errors: number;
  errorsByCategory: Record<string, number>;
  thrashIncidents: number;
  worstChurn: Array<{ file: string; path: string; edits: number }>;
  curFile: string;
  fileEdits: Record<string, number>;
}

export function emptyQuality(): Quality {
  return {
    events: 0, userMessages: 0, corrections: 0, correctionsByCategory: {},
    editAttempts: 0, bashTotal: 0, verifyByKind: {},
    errors: 0, errorsByCategory: {},
    thrashIncidents: 0, worstChurn: [],
    curFile: "", fileEdits: {},
  };
}

function bump(rec: Record<string, number>, key: string): void {
  rec[key] = (rec[key] ?? 0) + 1;
}

function blocksOf(raw: RawLine): Array<Record<string, unknown>> {
  const m = raw["message"];
  if (!m || typeof m !== "object") return [];
  const c = (m as Record<string, unknown>)["content"];
  return Array.isArray(c) ? (c as Array<Record<string, unknown>>) : [];
}

function flushChurn(q: Quality): void {
  for (const [path, n] of Object.entries(q.fileEdits)) {
    if (n >= 5) {
      q.thrashIncidents += 1;
      q.worstChurn.push({ file: q.curFile, path, edits: n });
    }
  }
  q.fileEdits = {};
}

export function addQualityEvent(q: Quality, raw: RawLine, file: string): void {
  if (file !== q.curFile) {
    flushChurn(q);
    q.curFile = file;
  }
  q.events += 1;
  const type = getType(raw);

  if (type === "assistant") {
    for (const b of blocksOf(raw)) {
      if (b["type"] !== "tool_use") continue;
      const name = b["name"];
      const input = (b["input"] && typeof b["input"] === "object")
        ? (b["input"] as Record<string, unknown>) : {};
      if (name === "Bash") {
        q.bashTotal += 1;
        const cmd = typeof input["command"] === "string" ? (input["command"] as string) : "";
        for (const k of verifyKinds(cmd)) bump(q.verifyByKind, k);
      }
      if (name === "Edit") {
        const fp = typeof input["file_path"] === "string" ? (input["file_path"] as string) : "";
        if (fp) {
          q.editAttempts += 1;
          q.fileEdits[fp] = (q.fileEdits[fp] ?? 0) + 1;
        }
      }
    }
  }

  if (type === "user") {
    for (const b of blocksOf(raw)) {
      if (b["type"] === "tool_result" && b["is_error"] === true) {
        const cc = b["content"];
        const txt = typeof cc === "string"
          ? cc
          : Array.isArray(cc)
            ? cc.map((x) => (x && typeof x === "object" ? String((x as Record<string, unknown>)["text"] ?? "") : "")).join(" ")
            : "";
        q.errors += 1;
        bump(q.errorsByCategory, classifyError(txt));
      }
    }
    const text = getUserText(raw);
    if (text !== undefined) {
      q.userMessages += 1;
      if (isUserCorrection(text)) {
        q.corrections += 1;
        bump(q.correctionsByCategory, classifyCorrection(text));
      }
    }
  }
}

export function finalizeQuality(q: Quality): void {
  flushChurn(q);
  q.worstChurn.sort((a, b) => b.edits - a.edits);
  q.worstChurn = q.worstChurn.slice(0, 15);
}
