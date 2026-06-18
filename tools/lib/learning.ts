import type { RawLine } from "./types";
import {
  getType, getTimestamp, getSessionId, getToolUses, getFileExts, getUserText, localDate,
} from "./extract";
import { extToLanguage } from "./repo-classify";

export function isoWeek(dateStr: string): string {
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "unknown";
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  const week = Math.ceil((((date.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return `${date.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
}

export function classifyProject(project: string, patterns: string[]): "exploitation" | "exploration" {
  if (patterns.length === 0) return "exploration";
  const re = new RegExp(patterns.join("|"), "i");
  return re.test(project) ? "exploitation" : "exploration";
}

export interface Learning {
  events: number;
  userPrompts: number;
  minDate: string;
  maxDate: string;
  firstSeenTool: Record<string, string>;
  firstSeenLang: Record<string, string>;
  weekly: Record<string, number>;
  sessionsByClass: Record<string, number>;
  eventsByClass: Record<string, number>;
  sessionIds: Set<string>;
  exploitation: string[];
}

export function emptyLearning(exploitation: string[] = []): Learning {
  return {
    events: 0, userPrompts: 0, minDate: "", maxDate: "",
    firstSeenTool: {}, firstSeenLang: {}, weekly: {},
    sessionsByClass: {}, eventsByClass: {}, sessionIds: new Set<string>(),
    exploitation,
  };
}

function earliest(rec: Record<string, string>, key: string, date: string): void {
  const cur = rec[key];
  if (!cur || date < cur) rec[key] = date;
}

export function addLearningEvent(l: Learning, raw: RawLine, project: string): void {
  l.events += 1;
  const type = getType(raw);
  const cls = classifyProject(project, l.exploitation);
  l.eventsByClass[cls] = (l.eventsByClass[cls] ?? 0) + 1;

  const sid = getSessionId(raw);
  if (sid && !l.sessionIds.has(sid)) {
    l.sessionIds.add(sid);
    l.sessionsByClass[cls] = (l.sessionsByClass[cls] ?? 0) + 1;
  }

  const ts = getTimestamp(raw);
  const date = ts ? localDate(ts) : undefined;
  if (date) {
    if (!l.minDate || date < l.minDate) l.minDate = date;
    if (!l.maxDate || date > l.maxDate) l.maxDate = date;
  }

  if (type === "assistant" && date) {
    for (const tool of getToolUses(raw)) earliest(l.firstSeenTool, tool, date);
    for (const ext of getFileExts(raw)) {
      const lang = extToLanguage(ext.replace(/^\./, ""));
      if (lang) earliest(l.firstSeenLang, lang, date);
    }
  }

  if (type === "user") {
    const text = getUserText(raw);
    if (text !== undefined) {
      l.userPrompts += 1;
      if (ts) {
        const wk = isoWeek(ts);
        l.weekly[wk] = (l.weekly[wk] ?? 0) + 1;
      }
    }
  }
}
