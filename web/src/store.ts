import { useSyncExternalStore } from "react";
import type { BloodGroup, OrganType, PolicyKind } from "../../src/domain.js";
import { TransplantManager } from "../../src/transplant-manager.js";

export interface BankEvent {
  id: number;
  text: string;
  kind: "clock" | "expiry" | "renege" | "match" | "alert" | "policy" | "register";
}

const manager = new TransplantManager();
const listeners = new Set<() => void>();
let revision = 0;
let eventId = 0;

export const events: BankEvent[] = [];

function bump(): void {
  revision++;
  for (const listener of listeners) listener();
}

function push(kind: BankEvent["kind"], text: string): void {
  events.push({ id: eventId++, kind, text });
}

function pushMany(items: BankEvent[]): void {
  for (const item of items) push(item.kind, item.text);
}

export const store = {
  manager,
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  getSnapshot(): number {
    return revision;
  },
  registerPatient(
    id: string,
    neededOrgan: OrganType,
    bloodGroup: BloodGroup,
    urgency: number,
    patienceHours: number
  ): boolean {
    const created = manager.registerPatient(id, neededOrgan, bloodGroup, urgency, patienceHours);
    if (created) push("register", `${id} registered (needs ${neededOrgan}, ${bloodGroup}, urgency ${urgency})`);
    else push("register", `${id} already registered`);
    bump();
    return created !== null;
  },
  registerOrgan(id: string, type: OrganType, bloodGroup: BloodGroup, expiresInHours: number): boolean {
    const created = manager.registerOrgan(id, type, bloodGroup, expiresInHours);
    if (created) push("register", `${id} registered (${type}, ${bloodGroup}, expires in ${expiresInHours}h)`);
    else push("register", `${id} already registered`);
    bump();
    return created !== null;
  },
  tick(hours: number): void {
    const beforeOrgans = manager.organs.toArray().map((entry) => entry.item.id);
    const beforePatients = manager.patients.toArray().map((patient) => patient.id);
    manager.tick(hours);
    const afterOrgans = manager.organs.toArray().map((entry) => entry.item.id);
    const afterPatients = manager.patients.toArray().map((patient) => patient.id);
    const collected: BankEvent[] = [{ id: 0, kind: "clock", text: `time advanced to ${manager.now}h` }];
    for (const id of beforeOrgans) {
      if (!afterOrgans.includes(id)) collected.push({ id: 0, kind: "expiry", text: `${id} expired` });
    }
    for (const id of beforePatients) {
      if (!afterPatients.includes(id)) collected.push({ id: 0, kind: "renege", text: `${id} reneged (ran out of patience)` });
    }
    for (const entry of manager.organs.toArray()) {
      if (entry.item.alerted) {
        const remaining = entry.item.remainingLife(manager.now);
        if (remaining > 0 && remaining <= 4) collected.push({ id: 0, kind: "alert", text: `${entry.item.id} expires in ${remaining}h` });
      }
    }
    for (const patient of manager.patients.toArray()) {
      if (patient.alerted) {
        const remaining = patient.patienceLeft(manager.now);
        if (remaining > 0 && remaining <= 24) collected.push({ id: 0, kind: "alert", text: `${patient.id} has ${remaining}h of patience left` });
      }
    }
    pushMany(collected);
    bump();
  },
  match(): void {
    const matchesBefore = manager.matches.length;
    const organsBefore = manager.organs.toArray().map((entry) => entry.item.id);
    manager.match();
    if (manager.matches.length > matchesBefore) {
      const last = manager.matches[manager.matches.length - 1];
      push("match", `${last.patientId} received ${last.organId} at ${last.matchedAt}h`);
    } else if (organsBefore.length === 0) {
      push("match", "no organs in the queue");
    } else {
      push("match", "no compatible patients; organs stay in the queue");
    }
    bump();
  },
  setPolicy(kind: PolicyKind): void {
    manager.setPolicy(kind);
    push("policy", `matching policy set to ${kind}`);
    bump();
  },
};

export function useBank(): TransplantManager {
  useSyncExternalStore(store.subscribe, store.getSnapshot);
  return manager;
}