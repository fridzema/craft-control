import type { RawLine, UsageTokens } from "./types";

function msg(raw: RawLine): Record<string, unknown> {
  const m = raw["message"];
  return m && typeof m === "object" ? (m as Record<string, unknown>) : {};
}

function contentBlocks(raw: RawLine): Array<Record<string, unknown>> {
  const c = msg(raw)["content"];
  return Array.isArray(c) ? (c as Array<Record<string, unknown>>) : [];
}

export function getType(raw: RawLine): string {
  return typeof raw["type"] === "string" ? (raw["type"] as string) : "unknown";
}

export function getTimestamp(raw: RawLine): string | undefined {
  return typeof raw["timestamp"] === "string" ? (raw["timestamp"] as string) : undefined;
}

export function getSessionId(raw: RawLine): string | undefined {
  return typeof raw["sessionId"] === "string" ? (raw["sessionId"] as string) : undefined;
}

export function getModel(raw: RawLine): string | undefined {
  const m = msg(raw)["model"];
  return typeof m === "string" ? m : undefined;
}

export function getUsage(raw: RawLine): UsageTokens | undefined {
  const u = msg(raw)["usage"];
  if (!u || typeof u !== "object") return undefined;
  const o = u as Record<string, unknown>;
  const n = (k: string): number => (typeof o[k] === "number" ? (o[k] as number) : 0);
  return {
    input: n("input_tokens"),
    output: n("output_tokens"),
    cacheRead: n("cache_read_input_tokens"),
    cacheCreation: n("cache_creation_input_tokens"),
  };
}

export function getToolUses(raw: RawLine): string[] {
  const out: string[] = [];
  for (const b of contentBlocks(raw)) {
    if (b["type"] === "tool_use" && typeof b["name"] === "string") out.push(b["name"] as string);
  }
  return out;
}

export function getFileExts(raw: RawLine): string[] {
  const out: string[] = [];
  for (const b of contentBlocks(raw)) {
    if (b["type"] !== "tool_use") continue;
    const input = b["input"];
    if (!input || typeof input !== "object") continue;
    const fp = (input as Record<string, unknown>)["file_path"];
    if (typeof fp !== "string") continue;
    const dot = fp.lastIndexOf(".");
    const slash = Math.max(fp.lastIndexOf("/"), fp.lastIndexOf("\\"));
    if (dot > slash && dot >= 0) out.push(fp.slice(dot).toLowerCase());
  }
  return out;
}

export function getUserText(raw: RawLine): string | undefined {
  if (getType(raw) !== "user") return undefined;
  if (raw["isMeta"] === true) return undefined;
  const c = msg(raw)["content"];
  return typeof c === "string" ? c : undefined;
}

export function isToolErrorRow(raw: RawLine): boolean {
  for (const b of contentBlocks(raw)) {
    if (b["type"] === "tool_result" && b["is_error"] === true) return true;
  }
  return false;
}

const CORRECTION_RE =
  /(^|\b)(no,|nope|don'?t|do not|stop|wait,|actually|that'?s (wrong|not right)|not what i|undo|revert|incorrect|nee,|niet doen|niet zo|fout|verkeerd|terugdraaien)(\b|,|$)/i;

export function isUserCorrection(text: string): boolean {
  return CORRECTION_RE.test(text.trim());
}

export function localHour(ts: string): number | undefined {
  const d = new Date(ts);
  return Number.isNaN(d.getTime()) ? undefined : d.getHours();
}

export function localDate(ts: string): string | undefined {
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return undefined;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
