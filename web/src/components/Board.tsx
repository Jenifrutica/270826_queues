import { store, useBank } from "../store";

function Counter({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded border screen-rule bg-bank-coal px-3 py-2">
      <div className="font-mono text-lg font-bold leading-none text-bank-paper">{value}</div>
      <div className="mt-1 font-mono text-[10px] uppercase tracking-widest text-bank-dim">{label}</div>
    </div>
  );
}

export default function Board() {
  const manager = useBank();
  const patients = manager.patients.toArray();
  const organs = manager.organs.toArray();
  const last = manager.matches[manager.matches.length - 1];

  return (
    <div className="space-y-5">
      <section className="grid gap-4 lg:grid-cols-[1fr_280px]">
        <div className="led-board rounded-lg px-5 py-6 sm:px-8">
          <div className="font-mono text-[10px] uppercase tracking-[0.3em] text-bank-led/70">Now serving</div>
          <div key={manager.matches.length} className="flip-board mt-2">
            <div className="flip-board-inner">
              {last ? (
                <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                  <span className="led-text font-mono text-3xl font-bold sm:text-5xl">{last.patientId}</span>
                  <span className="font-mono text-xl text-bank-led/70 sm:text-3xl">←</span>
                  <span className="led-text match-glow font-mono text-3xl font-bold sm:text-5xl">{last.organId}</span>
                </div>
              ) : (
                <div className="led-dim font-mono text-3xl font-bold sm:text-5xl">No match yet</div>
              )}
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 font-mono text-[11px] text-bank-dim">
            <span>
              window <span className="led-text">{manager.policy}</span>
            </span>
            <span>
              waiting <span className="text-bank-paper">{patients.length}</span>
            </span>
            <span>
              organs <span className="text-bank-paper">{organs.length}</span>
            </span>
            <span>
              matches <span className="text-bank-paper">{manager.matches.length}</span>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 content-start gap-2 sm:grid-cols-3 lg:grid-cols-2">
          <Counter label="patients" value={manager.patients.size} />
          <Counter label="organs" value={manager.organs.size} />
          <Counter label="matches" value={manager.matches.length} />
          <Counter label="expired" value={manager.organsExpired} />
          <Counter label="reneged" value={manager.patientsRenege} />
          <div className="flex items-center justify-center rounded border screen-rule bg-bank-coal px-3 py-2">
            <span key={manager.now} className="segment-swap led-text font-mono text-2xl font-bold">
              T+{manager.now}h
            </span>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div>
          <div className="mb-2 flex items-baseline justify-between">
            <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-bank-paper">Patient line</h2>
            <span className="font-mono text-[10px] text-bank-dim">fifo queue · {patients.length} waiting</span>
          </div>
          <div className="space-y-2">
            {patients.length === 0 ? (
              <div className="rounded border screen-rule border-dashed bg-bank-coal/50 px-4 py-6 text-center font-mono text-xs text-bank-dim">
                empty line — register a patient
              </div>
            ) : (
              patients.map((patient) => {
                const patience = patient.patienceLeft(manager.now);
                const urgent = patience <= 24;
                return (
                  <div key={patient.id} className="ticket rounded px-4 py-3">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-mono text-sm font-bold">{patient.id}</span>
                      <span className={"font-mono text-[10px] uppercase tracking-widest " + (urgent ? "text-bank-alert" : "text-bank-dim")}>
                        {patient.neededOrgan} · {patient.bloodGroup}
                      </span>
                    </div>
                    <div className="mt-1 flex items-baseline justify-between gap-2 font-mono text-[11px]">
                      <span className="text-bank-dim">
                        urgency <span className="font-bold">{patient.urgency}</span>
                      </span>
                      <span className={urgent ? "font-bold text-bank-alert" : "text-bank-dim"}>
                        patience {patience}h
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div>
          <div className="mb-2 flex items-baseline justify-between">
            <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-bank-paper">Organ line</h2>
            <span className="font-mono text-[10px] text-bank-dim">ttl queue · {organs.length} available</span>
          </div>
          <div className="space-y-2">
            {organs.length === 0 ? (
              <div className="rounded border screen-rule border-dashed bg-bank-coal/50 px-4 py-6 text-center font-mono text-xs text-bank-dim">
                empty line — register an organ
              </div>
            ) : (
              organs.map((entry) => {
                const remaining = entry.item.remainingLife(manager.now);
                const urgent = remaining <= 4;
                return (
                  <div key={entry.item.id} className="ticket rounded px-4 py-3">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-mono text-sm font-bold">{entry.item.id}</span>
                      <span className="font-mono text-[10px] uppercase tracking-widest text-bank-dim">
                        {entry.item.type} · {entry.item.bloodGroup}
                      </span>
                    </div>
                    <div className="mt-1 font-mono text-[11px]">
                      {urgent ? (
                        <span className="alert-blink font-bold text-bank-alert">expires in {remaining}h</span>
                      ) : (
                        <span className="text-bank-dim">expires in {remaining}h</span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-2 border-t screen-rule pt-4 sm:flex-row">
        <button
          type="button"
          onClick={() => store.tick(1)}
          className="rounded bg-bank-rail px-5 py-3 font-mono text-sm font-bold tracking-widest text-bank-paper transition-colors hover:bg-bank-line"
        >
          STEP +1h
        </button>
        <button
          type="button"
          onClick={() => store.match()}
          className="tab-active rounded px-5 py-3 font-mono text-sm font-bold tracking-widest transition-colors hover:brightness-110"
        >
          RUN MATCH
        </button>
        <div className="flex-1" />
        <p className="self-center font-mono text-[11px] text-bank-dim">
          the clock is manual — every hour, every match, is a decision you make
        </p>
      </section>
    </div>
  );
}