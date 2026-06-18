import { emptyAggregate, addEvent } from "./lib/aggregate";
import { renderReport } from "./lib/report";
import { scanCorpus } from "./lib/corpus";
import { loadConfig } from "./lib/config";
import type { Aggregate } from "./lib/types";

function isoDate(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

async function main(): Promise<void> {
  const ROOT = (await loadConfig()).historyRoot;
  const agg = emptyAggregate();
  const { files, badLines } = await scanCorpus(ROOT, (raw, project) => addEvent(agg, raw, project));

  const date = isoDate();
  const serializable = {
    ...agg,
    sessions: agg.sessionIds.size,
    sessionIds: undefined,
  } as Partial<Aggregate> & { sessions: number };
  delete (serializable as Record<string, unknown>)["sessionIds"];

  await Bun.write("data/history.json", JSON.stringify(serializable, null, 2));
  await Bun.write(`analysis/claude-history/${date}-report.md`, renderReport(agg, date, files));

  console.log(`files=${files} events=${agg.events} sessions=${agg.sessionIds.size} badLines=${badLines}`);
  console.log(`wrote data/history.json and analysis/claude-history/${date}-report.md`);
}

await main();
