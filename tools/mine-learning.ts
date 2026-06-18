import { scanCorpus } from "./lib/corpus";
import { emptyLearning, addLearningEvent } from "./lib/learning";
import { renderLearningReport } from "./lib/learning-report";
import { loadConfig } from "./lib/config";

function isoDate(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

async function main(): Promise<void> {
  const cfg = await loadConfig();
  const ROOT = cfg.historyRoot;
  const l = emptyLearning(cfg.exploitation);
  const { files, badLines } = await scanCorpus(ROOT, (raw, project) => addLearningEvent(l, raw, project));

  const date = isoDate();
  const serializable = { ...l, sessions: l.sessionIds.size, sessionIds: undefined };
  delete (serializable as Record<string, unknown>)["sessionIds"];

  await Bun.write("data/learning.json", JSON.stringify(serializable, null, 2));
  await Bun.write(`analysis/learning/${date}-report.md`, renderLearningReport(l, date));

  console.log(`files=${files} events=${l.events} sessions=${l.sessionIds.size} prompts=${l.userPrompts} badLines=${badLines}`);
  console.log(`wrote analysis/learning/${date}-report.md`);
}

await main();
