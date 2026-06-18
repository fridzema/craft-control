import { test, expect } from "bun:test";
import { renderReport } from "./report";
import { emptyAggregate, addEvent } from "./aggregate";

test("renderReport includes headline metrics", () => {
  const agg = emptyAggregate();
  addEvent(agg, {
    type: "assistant", sessionId: "s1", timestamp: "2026-05-21T13:00:00.000Z",
    message: { model: "claude-opus-4-7", usage: { output_tokens: 20 },
      content: [{ type: "tool_use", name: "Edit", input: { file_path: "/a/x.ts" } }] },
  }, "proj-a");
  const md = renderReport(agg, "2026-06-17");
  expect(md).toContain("# Claude Code History — Analysis");
  expect(md).toContain("2026-06-17");
  expect(md).toContain("Edit");
  expect(md).toContain(".ts");
  expect(md).toContain("claude-opus-4-7");
});
