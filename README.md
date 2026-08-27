# Transplant Queue Simulator

A small command-line program that simulates how a transplant coordination unit matches donated organs with patients who are waiting for them. The whole project is written in TypeScript using object-oriented programming (OOP).

## The situation

When a person's heart, liver, or kidney stops working well enough to keep them alive, doctors put their name on a waiting list. The person needs a donated organ, and there is no telling when one will arrive.

Meanwhile, donated organs come from people who passed away and chose to donate. Every organ is unique, and at the moment it is removed from the donor, a countdown starts. A heart can only survive a few hours outside the body. A liver lasts a little longer. A kidney can last about a day. If no one receives the organ in time, it is lost.

Three realities make the coordinator's job hard:

- An organ can only help a patient with a compatible blood type. Giving an incompatible organ would make the patient's body reject it.
- An organ only lasts a limited number of hours outside the body. The clock never stops.
- A patient cannot wait forever. While they wait, their condition gets worse. If they wait longer than their limit, they are removed from the list.

## What you do

You are the coordinator. Nothing is pre-loaded. You build the whole situation yourself, one record at a time.

- `register-patient` adds a patient to the waiting list. You type their id, the organ they need, their blood type, how urgent their case is (1 is the most urgent), and how many hours they can keep waiting.
- `register-organ` adds a donated organ. You type its id, its type, its blood type, and how many hours it will last before it can no longer be used.
- `tick <hours>` moves time forward. Organs that run out of time are lost, patients that wait past their limit are removed, and you are warned when something is about to expire.
- `match` takes the organ that is closest to expiring and gives it to a suitable patient.
- `policy set <fifo | urgency | edf>` chooses how a patient is picked when several are suitable:
  - `fifo` means the patient who arrived first wins.
  - `urgency` means the most urgent patient wins.
  - `edf` means the patient who is closest to running out of patience wins.
- `status` shows the current time, both lists, and the results so far.
- `help` repeats the list of commands. `exit` leaves the program.

## An example session

```
> register-patient
patient id: P001
needed organ (heart/liver/kidney): liver
blood group (A+/A-/B+/B-/AB+/AB-/O+/O-): O+
urgency (1 critical, 2 high, 3 normal): 1
max waiting time (hours): 720
[patient] P001 registered (liver, O+, urgency 1)

> register-organ
organ id: O101
organ type (heart/liver/kidney): liver
blood group (A+/A-/B+/B-/AB+/AB-/O+/O-): O+
expires in (hours): 12
[organ] O101 registered (liver, O+, expires in 12h)

> tick 6
[clock] time advanced to 6h

> match
[match] P001 received O101 (liver)

> status
[status] policy: urgency
[status] time: 6h
[status] patients waiting: 0
[status] organs available: 0
[status] matches performed: 1
[status] organs expired: 0
[status] patients reneged: 0
```

Every time unit is measured in hours. A patient's waiting limit and an organ's remaining life are both counts of hours.

## Project structure

- `src/domain.ts` defines the data types of the project: Patient, Organ, Match, blood groups, organ types, and the possible states of a record.
- `src/data-structures.ts` implements the lists used by the system: `FifoQueue` (an ordered line for patients), `PriorityQueue` (a prioritized line), and `TTLQueue` (a line of organs that keeps track of how much time each one has left).
- `src/transplant-manager.ts` is the brain of the program. It keeps the clock, knows which blood types are compatible, applies the chosen policy, expires what must expire, and performs the matches.
- `src/cli.ts` is the interactive menu that reads your typing.
- `src/index.ts` is the entry point of the program.

## Commands

```bash
npm install
npm run build
npm test
npm start
```
