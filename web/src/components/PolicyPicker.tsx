import type { PolicyKind } from "../../../src/domain.js";
import { store, useBank } from "../store";

const POLICIES: { kind: PolicyKind; title: string; body: string }[] = [
  {
    kind: "fifo",
    title: "FIRST IN, FIRST OUT",
    body: "The patient who arrived earliest gets the organ. Fair by arrival time, blind to urgency.",
  },
  {
    kind: "urgency",
    title: "MOST URGENT FIRST",
    body: "The patient with the highest urgency score gets the organ. Priority by severity, not by waiting time.",
  },
  {
    kind: "edf",
    title: "EARLIEST DEADLINE FIRST",
    body: "The patient closest to running out of patience gets the organ. Saves the line's most fragile member.",
  },
];

export default function PolicyPicker() {
  const manager = useBank();

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="rounded-lg border screen-rule bg-bank-coal/60 p-4">
        <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-bank-paper">Matching policy</h2>
        <p className="mt-1 font-mono text-[11px] text-bank-dim">
          The policy decides which compatible patient receives the next organ. Change it any time — it applies to the next match.
        </p>
      </div>

      {POLICIES.map((policy) => {
        const active = manager.policy === policy.kind;
        return (
          <button
            key={policy.kind}
            type="button"
            onClick={() => store.setPolicy(policy.kind)}
            className={
              "block w-full rounded-lg border px-5 py-4 text-left transition-colors " +
              (active ? "border-bank-led bg-bank-led/10" : "border screen-rule bg-bank-coal/60 hover:border-bank-led/50")
            }
          >
            <div className="flex items-baseline justify-between gap-3">
              <span className={"font-mono text-sm font-bold tracking-widest " + (active ? "led-text" : "text-bank-paper")}>{policy.title}</span>
              {active ? <span className="led-text font-mono text-[10px] uppercase tracking-widest">active</span> : <span className="font-mono text-[10px] uppercase tracking-widest text-bank-dim">select</span>}
            </div>
            <p className="mt-1 text-sm text-bank-dim">{policy.body}</p>
          </button>
        );
      })}
    </div>
  );
}