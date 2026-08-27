import { Cli } from "./cli.js";
import { TransplantManager } from "./transplant-manager.js";

const system = new TransplantManager();
const cli = new Cli(system);
void cli.start();