// The phone narrates its own death as a state machine: every warning
// state it passed through, and what the human did instead of charging.
import { mkdirSync, writeFileSync } from "node:fs";

type BatteryState = "warned20" | "warned10" | "critical1" | "dead";

const transitions: Record<BatteryState, { next: BatteryState | null; humanDid: string }> = {
  warned20: { next: "warned10", humanDid: "ignored my 20% warning" },
  warned10: { next: "critical1", humanDid: "my 10% warning" },
  critical1: { next: "dead", humanDid: "opened the camera flashlight to find the charger" },
  dead: { next: null, humanDid: "" },
};

const ignored: string[] = [];
let state: BatteryState = "warned20";
while (transitions[state].next !== null) {
  ignored.push(transitions[state].humanDid);
  state = transitions[state].next as BatteryState;
}

const last = ignored.pop() as string;
const entry = `I died at 1% because you ${ignored.join(", ")}, and ${last}.`;
if (entry.length > 140) throw new Error(`entry too long: ${entry.length}`);

try {
  writeFileSync("/output/entry.txt", entry + "\n");
} catch {
  mkdirSync("output", { recursive: true });
  writeFileSync("output/entry.txt", entry + "\n");
}
console.log(entry);
console.log(`chars: ${entry.length}`);
