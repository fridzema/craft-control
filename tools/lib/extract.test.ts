import { test, expect } from "bun:test";
import {
  getToolUses, getFileExts, getUsage, getUserText,
  isToolErrorRow, isUserCorrection, localHour, getModel,
} from "./extract";

const assistant = {
  type: "assistant",
  message: {
    model: "claude-opus-4-7",
    usage: {
      input_tokens: 6, output_tokens: 249,
      cache_read_input_tokens: 16129, cache_creation_input_tokens: 26484,
    },
    content: [
      { type: "thinking", thinking: "..." },
      { type: "tool_use", name: "Edit", input: { file_path: "/x/app/Foo.php" } },
      { type: "tool_use", name: "Read", input: { file_path: "/x/main.ts" } },
      { type: "tool_use", name: "Bash", input: { command: "ls" } },
    ],
  },
};

test("getToolUses returns tool names in order", () => {
  expect(getToolUses(assistant)).toEqual(["Edit", "Read", "Bash"]);
});

test("getFileExts lowercases extensions from file_path inputs", () => {
  expect(getFileExts(assistant).sort()).toEqual([".php", ".ts"]);
});

test("getUsage maps token fields", () => {
  expect(getUsage(assistant)).toEqual({
    input: 6, output: 249, cacheRead: 16129, cacheCreation: 26484,
  });
});

test("getModel reads message.model", () => {
  expect(getModel(assistant)).toBe("claude-opus-4-7");
});

test("getUserText returns string content for non-meta user rows", () => {
  expect(getUserText({ type: "user", isMeta: false, message: { content: "fix the bug" } }))
    .toBe("fix the bug");
});

test("getUserText ignores meta and array (tool_result) content", () => {
  expect(getUserText({ type: "user", isMeta: true, message: { content: "x" } })).toBeUndefined();
  expect(getUserText({ type: "user", message: { content: [{ type: "tool_result" }] } })).toBeUndefined();
});

test("isToolErrorRow detects tool_result errors", () => {
  expect(isToolErrorRow({ type: "user", message: { content: [
    { type: "tool_result", is_error: true, content: "boom" },
  ] } })).toBe(true);
  expect(isToolErrorRow({ type: "user", message: { content: [
    { type: "tool_result", is_error: false },
  ] } })).toBe(false);
});

test("isUserCorrection flags correction phrasing, not normal asks", () => {
  expect(isUserCorrection("no, that's wrong, revert it")).toBe(true);
  expect(isUserCorrection("nee, niet doen")).toBe(true);
  expect(isUserCorrection("please add a button")).toBe(false);
});

test("localHour returns 0-23", () => {
  const h = localHour("2026-05-21T13:04:01.131Z");
  expect(h).toBeGreaterThanOrEqual(0);
  expect(h).toBeLessThanOrEqual(23);
});
