import { test, expect } from "bun:test";
import { expandHome, mergeDefaults, resolveOwner, DEFAULT_THRESHOLDS } from "./config";

test("expandHome expands leading tilde only", () => {
  expect(expandHome("~/x", "/Users/me")).toBe("/Users/me/x");
  expect(expandHome("/abs/x", "/Users/me")).toBe("/abs/x");
  expect(expandHome("rel/~", "/Users/me")).toBe("rel/~");
});

test("mergeDefaults fills missing keys and expands roots", () => {
  const c = mergeDefaults({ workspaceRoot: "~/code", exploitation: ["acme"] }, "/Users/me");
  expect(c.githubOwner).toBe("auto");
  expect(c.workspaceRoot).toBe("/Users/me/code");
  expect(c.historyRoot).toBe("/Users/me/.claude/projects");
  expect(c.exploitation).toEqual(["acme"]);
  expect(c.thresholds).toEqual(DEFAULT_THRESHOLDS);
});

test("mergeDefaults merges partial thresholds over defaults", () => {
  const c = mergeDefaults({ thresholds: { churn: 8 } as any }, "/Users/me");
  expect(c.thresholds.churn).toBe(8);
  expect(c.thresholds.activeDays).toBe(90);
});

test("resolveOwner swaps auto for the gh login", () => {
  expect(resolveOwner("auto", "octocat")).toBe("octocat");
  expect(resolveOwner("someone", "octocat")).toBe("someone");
});
