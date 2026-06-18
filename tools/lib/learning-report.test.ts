import { test, expect } from "bun:test";
import { renderLearningReport } from "./learning-report";
import { emptyLearning, addLearningEvent } from "./learning";

test("renderLearningReport includes sections and class split", () => {
  const l = emptyLearning();
  addLearningEvent(l, {
    type: "assistant", sessionId: "s1", timestamp: "2026-05-08T10:00:00Z",
    message: { content: [{ type: "tool_use", name: "Edit", input: { file_path: "/x/a.swift" } }] },
  }, "-Users-fridzema-workspace-microscope");
  addLearningEvent(l, {
    type: "user", sessionId: "s1", isMeta: false, timestamp: "2026-05-08T10:01:00Z",
    message: { content: "go" },
  }, "-Users-fridzema-workspace-microscope");
  const md = renderLearningReport(l, "2026-06-17");
  expect(md).toContain("# Learning & Growth — Analysis");
  expect(md).toContain("Exploration");
  expect(md).toContain("Swift");
  expect(md).toContain("Weekly");
});
