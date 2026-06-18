import { test, expect } from "bun:test";
import {
  daysSince, activityStatus, readmeTier, extToLanguage, aggregateLanguages,
} from "./repo-classify";
import { DEFAULT_THRESHOLDS } from "./config";

const NOW = new Date("2026-06-17T00:00:00Z");

test("activityStatus honours custom thresholds", () => {
  const t = { ...DEFAULT_THRESHOLDS, activeDays: 5 };
  expect(activityStatus("2026-06-07T00:00:00Z", new Date("2026-06-17T00:00:00Z"), t)).toBe("dormant");
});

test("readmeTier honours custom thresholds", () => {
  const t = { ...DEFAULT_THRESHOLDS, readmeStub: 10 };
  expect(readmeTier(20, t)).toBe("ok");
});

test("daysSince computes whole days", () => {
  expect(Math.round(daysSince("2026-06-07T00:00:00Z", NOW))).toBe(10);
});

test("activityStatus tiers", () => {
  expect(activityStatus("2026-06-01T00:00:00Z", NOW)).toBe("active");
  expect(activityStatus("2026-02-01T00:00:00Z", NOW)).toBe("dormant");
  expect(activityStatus("2024-01-01T00:00:00Z", NOW)).toBe("abandoned");
  expect(activityStatus(undefined, NOW)).toBe("unknown");
});

test("readmeTier by word count", () => {
  expect(readmeTier(0)).toBe("none");
  expect(readmeTier(50)).toBe("stub");
  expect(readmeTier(300)).toBe("ok");
  expect(readmeTier(900)).toBe("rich");
});

test("extToLanguage maps known, ignores unknown", () => {
  expect(extToLanguage("ts")).toBe("TypeScript");
  expect(extToLanguage("vue")).toBe("Vue");
  expect(extToLanguage("swift")).toBe("Swift");
  expect(extToLanguage("xyz")).toBeUndefined();
});

test("aggregateLanguages folds extensions and drops unmapped", () => {
  expect(aggregateLanguages({ ts: 10, tsx: 2, vue: 5, xyz: 99 })).toEqual({
    TypeScript: 12, Vue: 5,
  });
});
