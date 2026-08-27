import { useBank } from "../store";

export default function History() {
  const manager = useBank();
  const reversed = [...manager.matches].reverse();

  return (
    <div className="space-y-5">
      <section className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          ["matches", manager.matches.length],
          ["organs expired", manager.organsExpired],
          ["patients reneged", manager.patientsRenege],
          ["clock", manager.now],
        ].map(([label, value]) => (
          <div key={label as string} className="rounded border screen-rule bg-bank-coal px-4 py-3">
            <div className="font-mono text-2xl font-bold leading-none text-bank-paper">{value}</div>
            <div className="mt-1 font-mono text-[10px] uppercase tracking-widest text-bank-dim">{label}</div>
          </div>
        ))}
      </section>

      <section className="rounded-lg border screen-rule bg-bank-coal/60 p-4">
        <h2 className="mb-3 font-mono text-xs font-bold uppercase tracking-widest text-bank-paper">Match history</h2>
        {reversed.length === 0 ? (
          <div className="rounded border screen-rule border-dashed px-4 py-8 text-center font-mono text-xs text-bank-dim">
            no matches yet — an organ only moves when you run a match
          </div>
        ) : (
          <div className="space-y-2">
            {reversed.map((match, index) => (
              <div key={`${match.patientId}-${match.organId}-${index}`} className="ticket rounded px-4 py-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-mono text-sm font-bold">
                    <span className="led-text">{match.patientId}</span>
                    <span className="text-bank-dim"> received </span>
                    <span className="text-bank-paper">{match.organId}</span>
                  </span>
                  <span className="font-mono text-[11px] text-bank-dim">at T+{match.matchedAt}h</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}