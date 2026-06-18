import { scanCorpus } from "./lib/corpus";
import { emptyQuality, addQualityEvent, finalizeQuality } from "./lib/quality";
import { renderQualityReport } from "./lib/quality-report";
import { loadConfig } from "./lib/config";

function isoDate(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

async function main(): Promise<void> {
  const ROOT = (await loadConfig()).historyRoot;
  const q = emptyQuality();
  const { files, badLines } = await scanCorpus(ROOT, (raw, _project, file) => addQualityEvent(q, raw, file));
  finalizeQuality(q);

  const date = isoDate();
  const serializable = { ...q, curFile: undefined, fileEdits: undefined };
  delete (serializable as Record<string, unknown>)["curFile"];
  delete (serializable as Record<string, unknown>)["fileEdits"];

  await Bun.write("data/quality.json", JSON.stringify(serializable, null, 2));
  await Bun.write(`analysis/code-quality/${date}-report.md`, renderQualityReport(q, date));

  console.log(`files=${files} events=${q.events} editAttempts=${q.editAttempts} errors=${q.errors} badLines=${badLines}`);
  console.log(`wrote analysis/code-quality/${date}-report.md`);
}

await main();
