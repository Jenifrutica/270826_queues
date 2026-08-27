import { useState } from "react";
import { events, store, useBank } from "../store";

const KIND_STYLE: Record<string, string> = {
  clock: "text-bank-paper",
  expiry: "text-bank-alert",
  renege: "text-bank-alert",
  match: "text-bank-led",
  alert: "text-bank-alert",
  policy: "text-bank-ok",
  register: "text-bank-paper",
};

const STEPS = [1, 2, 4, 12];

export default function ClockPanel() {
  const manager = useBank();
  const [custom, setCustom] = useState("6");
  const visible = [...events].reverse().slice(0, 80);

  function tickHours(hours: number) {
    if (Number.isFinite(hours) && hours > 0) store.tick(hours);
  }

  return (
    <div className="space-y-5">
      <section className="led-board rounded-lg px-6 py-8 text-center">
        <div className="font-mono text-[10px] uppercase tracking-[0.3em] text-bank-led/70">Simulation clock</div>
        <div className="mt-2">
          <span key={manager.now} className="segment-swap led-text font-mono text-6xl font-bold sm:text-7xl">
            T+{manager.now}h
          </span>
        </div>
        <p className="mt-3 font-mono text-[11px] text-bank-dim">
          organs expire and patients lose patience only when you advance the clock
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-[auto_1fr]">
        <div className="rounded-lg border screen-rule bg-bank-coal/60 p-4">
          <h2 className="mb-3 font-mono text-xs font-bold uppercase tracking-widest text-bank-paper">Advance the clock</h2>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {STEPS.map((step) => (
              <button
                key={step}
                type="button"
                onClick={() => tickHours(step)}
                className="rounded bg-bank-rail px-3 py-2.5 font-mono text-sm font-bold text-bank-paper transition-colors hover:bg-bank-line"
              >
                +{step}h
              </button>
            ))}
          </div>
          <div className="mt-3 flex gap-2">
            <input
              type="number"
              min={1}
              value={custom}
              onChange={(e) => setCustom(e.target.value)}
              className="w-24 rounded border screen-rule bg-bank-coal px-3 py-2 font-mono text-sm text-bank-paper outline-none focus:border-bank-led focus-visible:ring-2 focus-visible:ring-bank-led/60"
            />
            <button type="button" onClick={() => tickHours(Number(custom))} className="flex-1 rounded bg-bank-rail px-3 py-2 font-mono text-sm font-bold text-bank-paper transition-colors hover:bg-bank-line">
              TICK +Nh
            </button>
          </div>
          <button type="button" onClick={() => store.match()} className="tab-active mt-3 w-full rounded px-3 py-2.5 font-mono text-sm font-bold tracking-widest transition-colors hover:brightness-110">
            RUN MATCH
          </button>
        </div>

        <div className="rounded-lg border screen-rule bg-bank-coal/60 p-4">
          <h2 className="mb-3 flex items-baseline justify-between font-mono text-xs font-bold uppercase tracking-widest text-bank-paper">
            Event log
            <span className="normal-case tracking-normal text-bank-dim">{events.length} entries</span>
          </h2>
          <div className="max-h-80 space-y-1 overflow-y-auto pr-1 font-mono text-xs leading-relaxed">
            {visible.length === 0 ? (
              <div className="py-4 text-center text-bank-dim">nothing yet — register, tick, or match</div>
            ) : (
              visible.map((event) => (
                <div key={event.id} className="border-b screen-rule border-dashed pb-1">
                  <span className="text-bank-dim">[{event.kind}]</span> <span className={KIND_STYLE[event.kind]}>{event.text}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}