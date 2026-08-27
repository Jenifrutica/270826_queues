export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;
export type BloodGroup = (typeof BLOOD_GROUPS)[number];

export const ORGAN_TYPES = ["heart", "liver", "kidney"] as const;
export type OrganType = (typeof ORGAN_TYPES)[number];

export const PATIENT_STATUSES = ["waiting", "matched", "reneged"] as const;
export type PatientStatus = (typeof PATIENT_STATUSES)[number];

export const ORGAN_STATUSES = ["available", "allocated", "expired"] as const;
export type OrganStatus = (typeof ORGAN_STATUSES)[number];

export const POLICY_KINDS = ["fifo", "urgency", "edf"] as const;
export type PolicyKind = (typeof POLICY_KINDS)[number];

export class Patient {
  status: PatientStatus = "waiting";
  alerted = false;

  constructor(
    readonly id: string,
    readonly neededOrgan: OrganType,
    readonly bloodGroup: BloodGroup,
    readonly urgency: number,
    readonly patienceHours: number,
    readonly arrivedAt: number
  ) {}

  deadline(): number {
    return this.arrivedAt + this.patienceHours;
  }

  waitingTime(now: number): number {
    return now - this.arrivedAt;
  }

  patienceLeft(now: number): number {
    return this.deadline() - now;
  }
}

export class Organ {
  status: OrganStatus = "available";
  alerted = false;

  constructor(
    readonly id: string,
    readonly type: OrganType,
    readonly bloodGroup: BloodGroup,
    readonly expiresAt: number
  ) {}

  remainingLife(now: number): number {
    return this.expiresAt - now;
  }

  isExpired(now: number): boolean {
    return this.expiresAt <= now;
  }
}

export class Match {
  constructor(
    readonly patientId: string,
    readonly organId: string,
    readonly matchedAt: number
  ) {}
}