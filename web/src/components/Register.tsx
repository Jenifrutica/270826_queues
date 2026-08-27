import { useState } from "react";
import { BLOOD_GROUPS, ORGAN_TYPES } from "../../../src/domain.js";
import type { BloodGroup, OrganType } from "../../../src/domain.js";
import { store } from "../store";

const INPUT_CLASS =
  "w-full rounded border screen-rule bg-bank-coal px-3 py-2 font-mono text-sm text-bank-paper placeholder:text-bank-dim outline-none focus:border-bank-led focus-visible:ring-2 focus-visible:ring-bank-led/60";

function Label({ children }: { children: string }) {
  return <label className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-bank-dim">{children}</label>;
}

export default function Register() {
  const [kind, setKind] = useState<"patient" | "organ">("patient");
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const [patientId, setPatientId] = useState("");
  const [neededOrgan, setNeededOrgan] = useState<OrganType>("heart");
  const [patientBlood, setPatientBlood] = useState<BloodGroup>("O+");
  const [urgency, setUrgency] = useState("5");
  const [patience, setPatience] = useState("48");

  const [organId, setOrganId] = useState("");
  const [organType, setOrganType] = useState<OrganType>("heart");
  const [organBlood, setOrganBlood] = useState<BloodGroup>("O-");
  const [expiresIn, setExpiresIn] = useState("12");

  function submitPatient(event: React.FormEvent) {
    event.preventDefault();
    const urgent = Number(urgency);
    const patienceHours = Number(patience);
    if (!patientId.trim()) {
      setMessage({ ok: false, text: "patient id is required" });
      return;
    }
    if (!Number.isInteger(urgent) || urgent < 1 || urgent > 10) {
      setMessage({ ok: false, text: "urgency must be a whole number from 1 to 10" });
      return;
    }
    if (!Number.isInteger(patienceHours) || patienceHours < 1) {
      setMessage({ ok: false, text: "patience must be a positive number of hours" });
      return;
    }
    const ok = store.registerPatient(patientId.trim(), neededOrgan, patientBlood, urgent, patienceHours);
    setMessage(ok ? { ok: true, text: `${patientId.trim()} joined the patient line` } : { ok: false, text: `${patientId.trim()} is already registered` });
    if (ok) setPatientId("");
  }

  function submitOrgan(event: React.FormEvent) {
    event.preventDefault();
    const life = Number(expiresIn);
    if (!organId.trim()) {
      setMessage({ ok: false, text: "organ id is required" });
      return;
    }
    if (!Number.isInteger(life) || life < 1) {
      setMessage({ ok: false, text: "expiry must be a positive number of hours" });
      return;
    }
    const ok = store.registerOrgan(organId.trim(), organType, organBlood, life);
    setMessage(ok ? { ok: true, text: `${organId.trim()} joined the organ line` } : { ok: false, text: `${organId.trim()} is already registered` });
    if (ok) setOrganId("");
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setKind("patient")}
          className={"rounded px-4 py-2 font-mono text-xs font-bold tracking-widest transition-colors " + (kind === "patient" ? "tab-active" : "tab-idle")}
        >
          NEW PATIENT
        </button>
        <button
          type="button"
          onClick={() => setKind("organ")}
          className={"rounded px-4 py-2 font-mono text-xs font-bold tracking-widest transition-colors " + (kind === "organ" ? "tab-active" : "tab-idle")}
        >
          NEW ORGAN
        </button>
      </div>

      {message && (
        <div
          className={
            "rounded border px-4 py-2 font-mono text-xs " +
            (message.ok ? "border-bank-ok/50 text-bank-ok" : "border-bank-alert/50 text-bank-alert")
          }
        >
          {message.text}
        </div>
      )}

      {kind === "patient" ? (
        <form onSubmit={submitPatient} className="space-y-4 rounded-lg border screen-rule bg-bank-coal/60 p-5">
          <h2 className="font-mono text-sm font-bold uppercase tracking-widest text-bank-paper">Register a patient</h2>
          <div>
            <Label>Patient id</Label>
            <input className={INPUT_CLASS} value={patientId} onChange={(e) => setPatientId(e.target.value)} placeholder="P-01" autoComplete="off" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label>Needed organ</Label>
              <select className={INPUT_CLASS} value={neededOrgan} onChange={(e) => setNeededOrgan(e.target.value as OrganType)}>
                {ORGAN_TYPES.map((type) => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
            <div>
              <Label>Blood group</Label>
              <select className={INPUT_CLASS} value={patientBlood} onChange={(e) => setPatientBlood(e.target.value as BloodGroup)}>
                {BLOOD_GROUPS.map((group) => (
                  <option key={group} value={group}>{group}</option>
                ))}
              </select>
            </div>
            <div>
              <Label>Urgency (1–10)</Label>
              <input className={INPUT_CLASS} type="number" min={1} max={10} value={urgency} onChange={(e) => setUrgency(e.target.value)} />
            </div>
            <div>
              <Label>Patience (hours)</Label>
              <input className={INPUT_CLASS} type="number" min={1} value={patience} onChange={(e) => setPatience(e.target.value)} />
            </div>
          </div>
          <button type="submit" className="tab-active rounded px-5 py-2.5 font-mono text-sm font-bold tracking-widest transition-colors hover:brightness-110">
            ADD TO LINE
          </button>
        </form>
      ) : (
        <form onSubmit={submitOrgan} className="space-y-4 rounded-lg border screen-rule bg-bank-coal/60 p-5">
          <h2 className="font-mono text-sm font-bold uppercase tracking-widest text-bank-paper">Register an organ</h2>
          <div>
            <Label>Organ id</Label>
            <input className={INPUT_CLASS} value={organId} onChange={(e) => setOrganId(e.target.value)} placeholder="O-01" autoComplete="off" />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <Label>Type</Label>
              <select className={INPUT_CLASS} value={organType} onChange={(e) => setOrganType(e.target.value as OrganType)}>
                {ORGAN_TYPES.map((type) => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
            <div>
              <Label>Blood group</Label>
              <select className={INPUT_CLASS} value={organBlood} onChange={(e) => setOrganBlood(e.target.value as BloodGroup)}>
                {BLOOD_GROUPS.map((group) => (
                  <option key={group} value={group}>{group}</option>
                ))}
              </select>
            </div>
            <div>
              <Label>Expires in (hours)</Label>
              <input className={INPUT_CLASS} type="number" min={1} value={expiresIn} onChange={(e) => setExpiresIn(e.target.value)} />
            </div>
          </div>
          <button type="submit" className="tab-active rounded px-5 py-2.5 font-mono text-sm font-bold tracking-widest transition-colors hover:brightness-110">
            ADD TO LINE
          </button>
        </form>
      )}

      <p className="font-mono text-[11px] leading-relaxed text-bank-dim">
        Every field is real input: ids are yours, the clock is stopped until you advance it, and no data is preloaded.
      </p>
    </div>
  );
}