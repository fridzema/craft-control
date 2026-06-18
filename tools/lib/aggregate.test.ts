import { test, expect } from "bun:test";
import { emptyAggregate, addEvent } from "./aggregate";

test("addEvent accumulates across a small synthetic session", () => {
  const agg = emptyAggregate();
  addEvent(agg, {
    type: "assistant", sessionId: "s1", timestamp: "2026-05-21T13:00:00.000Z",
    message: {
      model: "claude-opus-4-7",
      usage: { input_tokens: 10, output_tokens: 20, cache_read_input_tokens: 5, cache_creation_input_tokens: 1 },
      content: [{ type: "tool_use", name: "Edit", input: { file_path: "/a/x.ts" } }],
    },
  }, "proj-a");
  addEvent(agg, { type: "user", sessionId: "s1", isMeta: false, message: { content: "no, revert that" } }, "proj-a");
  addEvent(agg, { type: "user", sessionId: "s1", message: { content: [{ type: "tool_result", is_error: true }] } }, "proj-a");

  expect(agg.sessionIds.size).toBe(1);
  expect(agg.events).toBe(3);
  expect(agg.toolUses["Edit"]).toBe(1);
  expect(agg.fileExts[".ts"]).toBe(1);
  expect(agg.models["claude-opus-4-7"]).toBe(1);
  expect(agg.tokens).toEqual({ input: 10, output: 20, cacheRead: 5, cacheCreation: 1 });
  expect(agg.toolErrors).toBe(1);
  expect(agg.userMessages).toBe(1);
  expect(agg.userCorrections).toBe(1);
  expect(agg.projects["proj-a"]).toBe(1);
  expect(agg.byType["assistant"]).toBe(1);
});
