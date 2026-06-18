import type { Aggregate, RawLine } from "./types";
import {
  getType, getTimestamp, getSessionId, getModel, getUsage,
  getToolUses, getFileExts, getUserText, isToolErrorRow, isUserCorrection,
  localHour, localDate,
} from "./extract";

export function emptyAggregate(): Aggregate {
  return {
    sessionIds: new Set<string>(),
    events: 0,
    byType: {},
    toolUses: {},
    fileExts: {},
    models: {},
    hours: new Array<number>(24).fill(0),
    tokens: { input: 0, output: 0, cacheRead: 0, cacheCreation: 0 },
    toolErrors: 0,
    userMessages: 0,
    userCorrections: 0,
    projects: {},
    byDate: {},
  };
}

function bump(rec: Record<string, number>, key: string, by = 1): void {
  rec[key] = (rec[key] ?? 0) + by;
}

export function addEvent(agg: Aggregate, raw: RawLine, project: string): void {
  const type = getType(raw);
  agg.events += 1;
  bump(agg.byType, type);

  const sid = getSessionId(raw);
  if (sid && !agg.sessionIds.has(sid)) {
    agg.sessionIds.add(sid);
    bump(agg.projects, project);
  }

  const ts = getTimestamp(raw);
  if (ts) {
    const d = localDate(ts);
    if (d) bump(agg.byDate, d);
  }

  if (type === "assistant") {
    const model = getModel(raw);
    if (model) bump(agg.models, model);
    for (const t of getToolUses(raw)) bump(agg.toolUses, t);
    for (const e of getFileExts(raw)) bump(agg.fileExts, e);
    const usage = getUsage(raw);
    if (usage) {
      agg.tokens.input += usage.input;
      agg.tokens.output += usage.output;
      agg.tokens.cacheRead += usage.cacheRead;
      agg.tokens.cacheCreation += usage.cacheCreation;
    }
    if (ts) {
      const h = localHour(ts);
      if (h !== undefined) agg.hours[h] = (agg.hours[h] ?? 0) + 1;
    }
  }

  if (type === "user") {
    if (isToolErrorRow(raw)) agg.toolErrors += 1;
    const text = getUserText(raw);
    if (text !== undefined) {
      agg.userMessages += 1;
      if (isUserCorrection(text)) agg.userCorrections += 1;
    }
  }
}
