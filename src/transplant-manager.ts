import { BloodGroup, Match, Organ, OrganType, Patient, PolicyKind } from "./domain.js";
import { FifoQueue, PriorityQueue, TTLQueue } from "./data-structures.js";

const COMPATIBLE_RECIPIENTS: Record<BloodGroup, readonly BloodGroup[]> = {
  "O-": ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
  "O+": ["A+", "B+", "AB+", "O+"],
  "A-": ["A+", "A-", "AB+", "AB-"],
  "A+": ["A+", "AB+"],
  "B-": ["B+", "B-", "AB+", "AB-"],
  "B+": ["B+", "AB+"],
  "AB-": ["AB+", "AB-"],
  "AB+": ["AB+"],
};

export class TransplantManager {
  readonly patients = new FifoQueue<Patient>();
  readonly organs = new TTLQueue<Organ>();
  readonly matches: Match[] = [];

  policy: PolicyKind = "urgency";
  now = 0;
  organsExpired = 0;
  patientsRenege = 0;

  private readonly organAlertWindow = 4;
  private readonly patientAlertWindow = 24;

  registerPatient(
    id: string,
    neededOrgan: OrganType,
    bloodGroup: BloodGroup,
    urgency: number,
    patienceHours: number
  ): Patient | null {
    if (this.findPatient(id)) {
      console.log(`[patient] id ${id} already registered`);
      return null;
    }
    const patient = new Patient(id, neededOrgan, bloodGroup, urgency, patienceHours, this.now);
    this.patients.enqueue(patient);
    console.log(`[patient] ${id} registered (${neededOrgan}, ${bloodGroup}, urgency ${urgency})`);
    return patient;
  }

  registerOrgan(id: string, type: OrganType, bloodGroup: BloodGroup, expiresInHours: number): Organ | null {
    if (this.organs.toArray().some((entry) => entry.item.id === id)) {
      console.log(`[organ] id ${id} already registered`);
      return null;
    }
    const organ = new Organ(id, type, bloodGroup, this.now + expiresInHours);
    this.organs.enqueue(organ, organ.expiresAt);
    console.log(`[organ] ${id} registered (${type}, ${bloodGroup}, expires in ${expiresInHours}h)`);
    return organ;
  }

  tick(hours: number): void {
    this.now += hours;
    for (const organ of this.organs.expire(this.now)) {
      organ.status = "expired";
      this.organsExpired++;
      console.log(`[organ] ${organ.id} expired`);
    }
    for (const patient of this.patients.toArray()) {
      if (patient.deadline() <= this.now) {
        patient.status = "reneged";
        this.patientsRenege++;
        this.patients.remove((candidate) => candidate.id === patient.id);
        console.log(`[patient] ${patient.id} reneged (ran out of patience)`);
      }
    }
    for (const entry of this.organs.toArray()) {
      const remaining = entry.item.remainingLife(this.now);
      if (remaining <= this.organAlertWindow && !entry.item.alerted) {
        entry.item.alerted = true;
        console.log(`[alert] ${entry.item.id} expires in ${remaining}h`);
      }
    }
    for (const patient of this.patients.toArray()) {
      const remaining = patient.patienceLeft(this.now);
      if (remaining <= this.patientAlertWindow && !patient.alerted) {
        patient.alerted = true;
        console.log(`[alert] ${patient.id} has ${remaining}h of patience left`);
      }
    }
    console.log(`[clock] time advanced to ${this.now}h`);
  }

  match(): void {
    if (this.organs.isEmpty()) {
      console.log("[match] no organs in the queue");
      return;
    }
    const organ = this.organs.takeNext();
    if (organ === undefined) return;
    const candidates = this.patients.toArray().filter(
      (patient) => patient.neededOrgan === organ.type && this.isCompatible(organ.bloodGroup, patient.bloodGroup)
    );
    if (candidates.length === 0) {
      this.organs.requeue(organ, organ.expiresAt);
      console.log(`[match] ${organ.id} has no compatible patients; it stays in the queue`);
      return;
    }
    const chosen = this.selectPatient(candidates);
    chosen.status = "matched";
    organ.status = "allocated";
    this.patients.remove((patient) => patient.id === chosen.id);
    this.matches.push(new Match(chosen.id, organ.id, this.now));
    console.log(`[match] ${chosen.id} received ${organ.id} (${organ.type})`);
  }

  setPolicy(kind: PolicyKind): void {
    this.policy = kind;
    console.log(`[policy] matching policy set to ${kind}`);
  }

  status(): void {
    console.log(`[status] policy: ${this.policy}`);
    console.log(`[status] time: ${this.now}h`);
    console.log(`[status] patients waiting: ${this.patients.size}`);
    for (const patient of this.patients.toArray()) {
      console.log(
        `  ${patient.id} | needs ${patient.neededOrgan} | ${patient.bloodGroup} | urgency ${patient.urgency} | waited ${patient.waitingTime(this.now)}h | patience left ${patient.patienceLeft(this.now)}h`
      );
    }
    console.log(`[status] organs available: ${this.organs.size}`);
    for (const entry of this.organs.toArray()) {
      console.log(
        `  ${entry.item.id} | ${entry.item.type} | ${entry.item.bloodGroup} | expires in ${entry.item.remainingLife(this.now)}h`
      );
    }
    console.log(`[status] matches performed: ${this.matches.length}`);
    console.log(`[status] organs expired: ${this.organsExpired}`);
    console.log(`[status] patients reneged: ${this.patientsRenege}`);
  }

  private selectPatient(candidates: Patient[]): Patient {
    if (this.policy === "fifo") {
      return candidates.sort((a, b) => a.arrivedAt - b.arrivedAt)[0]!;
    }
    const queue = new PriorityQueue<Patient>();
    for (const candidate of candidates) {
      const priority = this.policy === "edf" ? candidate.deadline() : candidate.urgency;
      queue.enqueue(candidate, priority);
    }
    return queue.dequeue()!;
  }

  private isCompatible(donor: BloodGroup, recipient: BloodGroup): boolean {
    return COMPATIBLE_RECIPIENTS[donor].includes(recipient);
  }

  private findPatient(id: string): Patient | undefined {
    return this.patients.toArray().find((patient) => patient.id === id);
  }
}