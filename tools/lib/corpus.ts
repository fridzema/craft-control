import { Glob } from "bun";

export type EventHandler = (
  raw: Record<string, unknown>,
  project: string,
  file: string,
) => void;

export async function scanCorpus(
  root: string,
  onEvent: EventHandler,
): Promise<{ files: number; badLines: number }> {
  const glob = new Glob("**/*.jsonl");
  let files = 0;
  let badLines = 0;
  for await (const rel of glob.scan({ cwd: root, onlyFiles: true })) {
    files += 1;
    const project = rel.split("/")[0] ?? "unknown";
    const text = await Bun.file(`${root}/${rel}`).text();
    for (const line of text.split("\n")) {
      const t = line.trim();
      if (!t) continue;
      try {
        onEvent(JSON.parse(t) as Record<string, unknown>, project, rel);
      } catch {
        badLines += 1;
      }
    }
  }
  return { files, badLines };
}
