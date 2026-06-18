import { mergeDefaults } from "../tools/lib/config";

const HOME = process.env["HOME"] ?? "";

async function main(): Promise<void> {
  const target = "craft-control.config.json";
  if (await Bun.file(target).exists()) {
    console.log(`${target} already exists — leaving it untouched.`);
    return;
  }
  const gh = Bun.spawnSync(["gh", "api", "user", "--jq", ".login"]);
  const owner = gh.success ? gh.stdout.toString().trim() : "auto";
  const cfg = {
    githubOwner: owner || "auto",
    historyRoot: "~/.claude/projects",
    workspaceRoot: "~/workspace",
    exploitation: [],
    thresholds: mergeDefaults({}, HOME).thresholds,
  };
  await Bun.write(target, JSON.stringify(cfg, null, 2) + "\n");
  for (const d of [
    "analysis/claude-history", "analysis/repos-machine", "analysis/repos-github",
    "analysis/code-quality", "analysis/learning",
  ]) {
    await Bun.write(`${d}/.gitkeep`, "");
  }
  console.log(`Wrote ${target} (owner: ${cfg.githubOwner}).`);
  console.log(`Edit "exploitation" to list your work/client project name patterns, then run: make report`);
}

await main();
