import { test, expect } from "bun:test";
import { renderQualityReport } from "./quality-report";
import { emptyQuality, addQualityEvent, finalizeQuality } from "./quality";

test("renderQualityReport includes headline sections", () => {
  const q = emptyQuality();
  addQualityEvent(q, {
    type: "assistant",
    message: { content: [{ type: "tool_use", name: "Edit", input: { file_path: "/x/a.ts" } }] },
  }, "a.jsonl");
  addQualityEvent(q, {
    type: "user",
    message: { content: [{ type: "tool_result", is_error: true, content: "String to replace not found in file." }] },
  }, "a.jsonl");
  finalizeQuality(q);
  const md = renderQualityReport(q, "2026-06-17");
  expect(md).toContain("# Code Quality — Analysis");
  expect(md).toContain("Edit-failure rate");
  expect(md).toContain("edit-no-match");
  expect(md).toContain("Verification discipline");
});
