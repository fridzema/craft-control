import { test, expect } from "bun:test";
import {
  classifyError, verifyKinds, classifyCorrection,
  emptyQuality, addQualityEvent, finalizeQuality,
} from "./quality";

test("classifyError buckets known signatures", () => {
  expect(classifyError("<tool_use_error>String to replace not found in file.")).toBe("edit-no-match");
  expect(classifyError("Found 3 matches of the string to replace, but replace_all is false")).toBe("edit-not-unique");
  expect(classifyError("File content (3.4MB) exceeds maximum allowed size (256KB)")).toBe("file-too-large");
  expect(classifyError("(eval):5: command not found: head")).toBe("command-not-found");
  expect(classifyError("Exit code 2\nfatal: No such file or directory")).toBe("file-not-found");
  expect(classifyError("Exit code 1\nTraceback (most recent call last)")).toBe("bash-nonzero");
  expect(classifyError("totally unrecognized blah")).toBe("other");
});

test("verifyKinds detects multiple kinds in one command", () => {
  expect(verifyKinds("bun run vitest && tsc --noEmit").sort()).toEqual(["test", "typecheck"]);
  expect(verifyKinds("./vendor/bin/pest")).toEqual(["test"]);
  expect(verifyKinds("eslint . --fix")).toEqual(["lint"]);
  expect(verifyKinds("ls -la")).toEqual([]);
});

test("classifyCorrection buckets phrasing", () => {
  expect(classifyCorrection("stop, that's enough")).toBe("abort");
  expect(classifyCorrection("revert that change")).toBe("revert");
  expect(classifyCorrection("no that's wrong")).toBe("wrong");
  expect(classifyCorrection("don't add that, keep it simpler")).toBe("scope");
});

test("aggregator counts edits, errors, verify, corrections and churn", () => {
  const q = emptyQuality();
  // transcript "a": 5 edits to same file -> thrash incident
  for (let i = 0; i < 5; i++) {
    addQualityEvent(q, {
      type: "assistant",
      message: { content: [{ type: "tool_use", name: "Edit", input: { file_path: "/x/foo.ts" } }] },
    }, "a.jsonl");
  }
  // a bash verify + an edit failure error + a correction, still transcript "a"
  addQualityEvent(q, {
    type: "assistant",
    message: { content: [{ type: "tool_use", name: "Bash", input: { command: "bun test" } }] },
  }, "a.jsonl");
  addQualityEvent(q, {
    type: "user",
    message: { content: [{ type: "tool_result", is_error: true, content: "String to replace not found in file." }] },
  }, "a.jsonl");
  addQualityEvent(q, { type: "user", isMeta: false, message: { content: "no, revert that" } }, "a.jsonl");
  finalizeQuality(q);

  expect(q.editAttempts).toBe(5);
  expect(q.bashTotal).toBe(1);
  expect(q.verifyByKind["test"]).toBe(1);
  expect(q.errorsByCategory["edit-no-match"]).toBe(1);
  expect(q.errors).toBe(1);
  expect(q.userMessages).toBe(1);
  expect(q.corrections).toBe(1);
  expect(q.thrashIncidents).toBe(1);
  expect(q.worstChurn[0]).toEqual({ file: "a.jsonl", path: "/x/foo.ts", edits: 5 });
});
