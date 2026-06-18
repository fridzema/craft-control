import { test, expect } from "bun:test";
import { isoWeek, classifyProject, emptyLearning, addLearningEvent } from "./learning";

test("isoWeek groups same week, separates different weeks", () => {
  expect(isoWeek("2026-05-07T10:00:00Z")).toBe(isoWeek("2026-05-08T10:00:00Z"));
  expect(isoWeek("2026-05-07T10:00:00Z")).not.toBe(isoWeek("2026-05-14T10:00:00Z"));
  expect(isoWeek("2026-05-07T10:00:00Z")).toMatch(/^\d{4}-W\d{2}$/);
});

test("classifyProject splits work vs experiment by injected patterns", () => {
  const pats = ["acme-corp", "bigclient"];
  expect(classifyProject("-Users-x-workspace-acme-corp-app", pats)).toBe("exploitation");
  expect(classifyProject("-Users-x-workspace-bigclient", pats)).toBe("exploitation");
  expect(classifyProject("-Users-x-workspace-artworkflow", pats)).toBe("exploration"); // not in injected patterns
  expect(classifyProject("-Users-x-workspace-anything", [])).toBe("exploration");
});

test("aggregator tracks first-seen, weekly prompts, and class split", () => {
  const l = emptyLearning(["artworkflow"]);
  addLearningEvent(l, {
    type: "assistant", sessionId: "s1", timestamp: "2026-05-08T10:00:00Z",
    message: { content: [{ type: "tool_use", name: "Edit", input: { file_path: "/x/a.swift" } }] },
  }, "-Users-fridzema-workspace-microscope");
  addLearningEvent(l, {
    type: "assistant", sessionId: "s1", timestamp: "2026-05-20T10:00:00Z",
    message: { content: [{ type: "tool_use", name: "Edit", input: { file_path: "/x/b.swift" } }] },
  }, "-Users-fridzema-workspace-microscope");
  addLearningEvent(l, {
    type: "user", sessionId: "s1", isMeta: false, timestamp: "2026-05-08T10:01:00Z",
    message: { content: "do the thing" },
  }, "-Users-fridzema-workspace-microscope");

  expect(l.firstSeenTool["Edit"]).toBe("2026-05-08");
  expect(l.firstSeenLang["Swift"]).toBe("2026-05-08");
  expect(l.sessionsByClass["exploration"]).toBe(1);
  expect(l.userPrompts).toBe(1);
  expect(Object.values(l.weekly).reduce((a, b) => a + b, 0)).toBe(1);
  expect(l.minDate).toBe("2026-05-08");
  expect(l.maxDate).toBe("2026-05-20");
});
