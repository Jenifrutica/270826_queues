import { createInterface } from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { BLOOD_GROUPS, ORGAN_TYPES, PolicyKind, POLICY_KINDS } from "./domain.js";
import { TransplantManager } from "./transplant-manager.js";

export class Cli {
  private readonly rl = createInterface({ input, output });

  constructor(private readonly system: TransplantManager) {}

  async start(): Promise<void> {
    this.printHelp();
    while (true) {
      const line = (await this.rl.question("> ")).trim();
      if (line === "exit") break;
      await this.handle(line);
    }
    this.rl.close();
  }

  private async handle(line: string): Promise<void> {
    const parts = line.split(/\s+/);
    const command = parts[0];
    const args = parts.slice(1);
    switch (command) {
      case "help":
        this.printHelp();
        break;
      case "register-patient":
        await this.registerPatient();
        break;
      case "register-organ":
        await this.registerOrgan();
        break;
      case "tick":
        this.tick(args[0]);
        break;
      case "match":
        this.system.match();
        break;
      case "policy":
        this.policy(args);
        break;
      case "status":
        this.system.status();
        break;
      default:
        console.log(`[cli] unknown command "${command}", type "help" for the list`);
    }
  }

  private async registerPatient(): Promise<void> {
    const id = await this.ask("patient id: ");
    const neededOrgan = await this.askChoice("needed organ", ORGAN_TYPES);
    const bloodGroup = await this.askChoice("blood group", BLOOD_GROUPS);
    const urgency = await this.askNumber("urgency (1 critical, 2 high, 3 normal)", 1, 3);
    const patienceHours = await this.askNumber("max waiting time (hours)", 1, 100000);
    this.system.registerPatient(id, neededOrgan, bloodGroup, urgency, patienceHours);
  }

  private async registerOrgan(): Promise<void> {
    const id = await this.ask("organ id: ");
    const type = await this.askChoice("organ type", ORGAN_TYPES);
    const bloodGroup = await this.askChoice("blood group", BLOOD_GROUPS);
    const expiresInHours = await this.askNumber("expires in (hours)", 1, 100000);
    this.system.registerOrgan(id, type, bloodGroup, expiresInHours);
  }

  private tick(rawHours: string | undefined): void {
    const hours = Number(rawHours);
    if (rawHours === undefined || !Number.isInteger(hours) || hours <= 0) {
      console.log("[cli] usage: tick <hours>");
      return;
    }
    this.system.tick(hours);
  }

  private policy(args: string[]): void {
    const kind = args[1];
    if (args[0] !== "set" || kind === undefined || !(POLICY_KINDS as readonly string[]).includes(kind)) {
      console.log("[cli] usage: policy set fifo|urgency|edf");
      return;
    }
    this.system.setPolicy(kind as PolicyKind);
  }

  private printHelp(): void {
    console.log("commands:");
    console.log("  register-patient    add a patient to the waiting list");
    console.log("  register-organ      add a donated organ");
    console.log("  tick <hours>        advance the clock and expire things that run out of time");
    console.log("  match               match an organ with a compatible patient");
    console.log("  policy set <kind>   change matching policy (fifo | urgency | edf)");
    console.log("  status              show the queues and the results");
    console.log("  help                show this help");
    console.log("  exit                quit the simulator");
  }

  private async ask(prompt: string): Promise<string> {
    return (await this.rl.question(prompt)).trim();
  }

  private async askChoice<T extends string>(prompt: string, options: readonly T[]): Promise<T> {
    while (true) {
      const value = await this.ask(`${prompt} (${options.join("/")}): `);
      if ((options as readonly string[]).includes(value)) return value as T;
      console.log(`[cli] invalid value, choose one of: ${options.join(", ")}`);
    }
  }

  private async askNumber(prompt: string, min: number, max: number): Promise<number> {
    while (true) {
      const value = Number(await this.ask(prompt));
      if (Number.isInteger(value) && value >= min && value <= max) return value;
      console.log(`[cli] enter a whole number between ${min} and ${max}`);
    }
  }
}