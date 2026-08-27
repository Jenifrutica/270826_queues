import { test } from "node:test";
import assert from "node:assert/strict";
import { Patient } from "../domain.js";
import { FifoQueue, PriorityQueue, TTLQueue } from "../data-structures.js";
import { TransplantManager } from "../transplant-manager.js";

test("Patient calculates deadline and patience", () => {
  const patient = new Patient("P001", "liver", "O+", 1, 100, 10);
  assert.equal(patient.deadline(), 110);
  assert.equal(patient.waitingTime(30), 20);
  assert.equal(patient.patienceLeft(30), 80);
  assert.equal(patient.status, "waiting");
});

test("FifoQueue preserves FIFO order", () => {
  const queue = new FifoQueue<number>();
  queue.enqueue(1);
  queue.enqueue(2);
  queue.enqueue(3);
  assert.equal(queue.size, 3);
  assert.equal(queue.dequeue(), 1);
  assert.equal(queue.dequeue(), 2);
  assert.equal(queue.peek(), 3);
  assert.equal(queue.size, 1);
  assert.equal(queue.dequeue(), 3);
  assert.equal(queue.isEmpty(), true);
  assert.equal(queue.dequeue(), undefined);
});

test("FifoQueue removes a matching item", () => {
  const queue = new FifoQueue<string>();
  queue.enqueue("a");
  queue.enqueue("b");
  queue.enqueue("c");
  const removed = queue.remove((item) => item === "b");
  assert.equal(removed, "b");
  assert.deepEqual(queue.toArray(), ["a", "c"]);
  assert.equal(queue.size, 2);
});

test("PriorityQueue serves the lowest priority first", () => {
  const queue = new PriorityQueue<string>();
  queue.enqueue("routine", 3);
  queue.enqueue("critical", 1);
  queue.enqueue("high", 2);
  assert.equal(queue.dequeue(), "critical");
  assert.equal(queue.dequeue(), "high");
  assert.equal(queue.dequeue(), "routine");
});

test("TTLQueue expires items past their deadline", () => {
  const queue = new TTLQueue<string>();
  queue.enqueue("heart", 10);
  queue.enqueue("liver", 20);
  const expired = queue.expire(15);
  assert.deepEqual(expired, ["heart"]);
  assert.equal(queue.size, 1);
  assert.equal(queue.nextExpiring(), "liver");
});

test("TTLQueue requeues an item", () => {
  const queue = new TTLQueue<number>();
  queue.enqueue(1, 10);
  queue.takeNext();
  assert.equal(queue.size, 0);
  queue.requeue(1, 20);
  assert.equal(queue.size, 1);
  assert.equal(queue.nextExpiring(), 1);
});

test("TransplantManager registers a patient and rejects duplicate ids", (t) => {
  t.mock.method(console, "log", () => {});
  const manager = new TransplantManager();
  const patient = manager.registerPatient("P001", "liver", "O+", 1, 720);
  assert.ok(patient);
  assert.equal(manager.patients.size, 1);
  const duplicate = manager.registerPatient("P001", "liver", "O+", 1, 720);
  assert.equal(duplicate, null);
  assert.equal(manager.patients.size, 1);
});

test("TransplantManager registers an organ with clock-based expiration", (t) => {
  t.mock.method(console, "log", () => {});
  const manager = new TransplantManager();
  manager.registerOrgan("O101", "liver", "O+", 12);
  const entry = manager.organs.toArray()[0];
  assert.equal(entry!.item.id, "O101");
  assert.equal(entry!.expiresAt, 12);
});

test("TransplantManager matches the most urgent compatible patient by default", (t) => {
  t.mock.method(console, "log", () => {});
  const manager = new TransplantManager();
  manager.registerPatient("P001", "liver", "O+", 3, 720);
  manager.registerPatient("P002", "liver", "O+", 1, 720);
  manager.registerOrgan("O101", "liver", "O+", 12);
  manager.match();
  assert.equal(manager.matches.length, 1);
  assert.equal(manager.matches[0]!.patientId, "P002");
  assert.equal(manager.patients.size, 1);
  assert.equal(manager.organs.size, 0);
});

test("TransplantManager keeps the organ queued when no patient is compatible", (t) => {
  t.mock.method(console, "log", () => {});
  const manager = new TransplantManager();
  manager.registerPatient("P001", "liver", "A-", 1, 720);
  manager.registerOrgan("O101", "liver", "O+", 12);
  manager.match();
  assert.equal(manager.matches.length, 0);
  assert.equal(manager.organs.size, 1);
  assert.equal(manager.patients.size, 1);
});

test("TransplantManager does nothing when matching without organs", (t) => {
  t.mock.method(console, "log", () => {});
  const manager = new TransplantManager();
  manager.registerPatient("P001", "liver", "O+", 1, 720);
  manager.match();
  assert.equal(manager.matches.length, 0);
  assert.equal(manager.patients.size, 1);
});

test("TransplantManager marks patient and organ as matched", (t) => {
  t.mock.method(console, "log", () => {});
  const manager = new TransplantManager();
  const patient = manager.registerPatient("P001", "liver", "O+", 1, 720);
  const organ = manager.registerOrgan("O101", "liver", "O+", 12);
  manager.match();
  assert.equal(patient!.status, "matched");
  assert.equal(organ!.status, "allocated");
});

test("TransplantManager expires organs and reneges patients when time advances", (t) => {
  t.mock.method(console, "log", () => {});
  const manager = new TransplantManager();
  manager.registerOrgan("O101", "liver", "O+", 5);
  manager.registerPatient("P001", "liver", "O+", 1, 10);
  manager.tick(6);
  assert.equal(manager.organsExpired, 1);
  assert.equal(manager.organs.size, 0);
  manager.tick(12);
  assert.equal(manager.patientsRenege, 1);
  assert.equal(manager.patients.size, 0);
});

test("TransplantManager fifo policy picks the patient who arrived first", (t) => {
  t.mock.method(console, "log", () => {});
  const manager = new TransplantManager();
  manager.setPolicy("fifo");
  manager.registerPatient("P001", "liver", "O+", 1, 720);
  manager.tick(5);
  manager.registerPatient("P002", "liver", "O+", 3, 720);
  manager.registerOrgan("O101", "liver", "O+", 12);
  manager.match();
  assert.equal(manager.matches[0]!.patientId, "P001");
});

test("TransplantManager edf policy picks the patient closest to running out of patience", (t) => {
  t.mock.method(console, "log", () => {});
  const manager = new TransplantManager();
  manager.setPolicy("edf");
  manager.registerPatient("P001", "liver", "O+", 3, 1000);
  manager.registerPatient("P002", "liver", "O+", 1, 100);
  manager.registerOrgan("O101", "liver", "O+", 12);
  manager.match();
  assert.equal(manager.matches[0]!.patientId, "P002");
});