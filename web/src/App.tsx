import { useState } from "react";
import Board from "./components/Board";
import Register from "./components/Register";
import ClockPanel from "./components/ClockPanel";
import PolicyPicker from "./components/PolicyPicker";
import History from "./components/History";
import { events, useBank } from "./store";

type Tab = "board" | "register" | "clock" | "policy" | "history";

const TABS: { id: Tab; label: string }[] = [
  { id: "board", label: "BOARD" },
  { id: "register", label: "REGISTER" },
  { id: "clock", label: "CLOCK" },
  { id: "policy", label: "POLICY" },
  { id: "history", label: "HISTORY" },
];

const KIND_LABEL: Record<string, string> = {
  clock: "clock",
  expiry: "expiry",
  renege: "renege",
  match: "match",
  alert: "alert",
  policy: "policy",
  register: "register",
};

export default function App() {
  const manager = useBank();
  const [tab, setTab] = useState<Tab>("board");
  const lastEvent = events[events.length - 1];

  return (
    <div className="flex h-full flex-col">
      <header className="border-b screen-rule px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-6xl items-end justify-between gap-4">
          <div>
            <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">
              QUEUE <span className="led-text">BANK</span>
            </h1>
            <p className="text-xs text-bank-dim sm:text-sm">Live transplant queues — every line is a real queue</p>
          </div>
          <div className="text-right font-mono text-xs text-bank-dim sm:text-sm">
            <div>
              policy <span className="led-text font-bold">{manager.policy}</span>
            </div>
            <div>
              clock <span className="text-bank-paper">T+{manager.now}h</span>
            </div>
          </div>
        </div>
      </header>

      <nav className="border-b screen-rule px-4 sm:px-6">
        <div className="mx-auto flex max-w-6xl gap-2 overflow-x-auto py-2">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={
                "rounded px-3 py-1.5 font-mono text-xs font-bold tracking-widest transition-colors " +
                (tab === item.id ? "tab-active" : "tab-idle")
              }
            >
              {item.label}
            </button>
          ))}
        </div>
      </nav>

      <main className="flex-1 overflow-y-auto px-4 py-5 sm:px-6">
        <div className="mx-auto max-w-6xl">
          {tab === "board" && <Board />}
          {tab === "register" && <Register />}
          {tab === "clock" && <ClockPanel />}
          {tab === "policy" && <PolicyPicker />}
          {tab === "history" && <History />}
        </div>
      </main>

      <footer className="border-t screen-rule px-4 py-2 sm:px-6">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 font-mono text-xs">
          <div className="min-w-0 truncate text-bank-dim">
            {lastEvent ? (
              <>
                <span className="text-bank-led">[{KIND_LABEL[lastEvent.kind]}]</span> {lastEvent.text}
              </>
            ) : (
              "system ready — register a patient and an organ to begin"
            )}
          </div>
          <div className="flex shrink-0 gap-2">
            <span className="text-bank-dim">{manager.patients.size} waiting</span>
            <span className="text-bank-dim">{manager.organs.size} organs</span>
          </div>
        </div>
      </footer>
    </div>
  );
}