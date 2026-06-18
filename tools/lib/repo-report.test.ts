import { test, expect } from "bun:test";
import { renderMachineReport, renderGithubReport } from "./repo-report";
import type { MachineRepo, GhRepo } from "./repo-types";

const machine: MachineRepo[] = [{
  name: "artworkflow", path: "/x/artworkflow", lastCommit: "2026-06-03T00:00:00Z",
  status: "active", remote: "git@github.com:Volkers-BV/artworkflow.git",
  fileCount: 87, languages: { TypeScript: 3, Markdown: 21 }, hasTests: true,
  readmeWords: 250, readmeTier: "ok",
}];

const gh: GhRepo[] = [{
  name: "oxide-dock", isPrivate: false, isFork: false, isArchived: false,
  primaryLanguage: "Rust", pushedAt: "2026-06-12T00:00:00Z", stars: 4,
  diskUsage: 1200, status: "active",
}];

test("renderMachineReport includes repo + language", () => {
  const md = renderMachineReport(machine, "2026-06-17");
  expect(md).toContain("# Machine Repos — Analysis");
  expect(md).toContain("artworkflow");
  expect(md).toContain("TypeScript");
  expect(md).toContain("active");
});

test("renderGithubReport includes repo + primary language + stars", () => {
  const md = renderGithubReport(gh, "2026-06-17");
  expect(md).toContain("# GitHub Repos — Analysis");
  expect(md).toContain("oxide-dock");
  expect(md).toContain("Rust");
});
