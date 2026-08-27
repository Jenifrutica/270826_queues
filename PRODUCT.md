# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Vite + React + Tailwind CSS (user-selected; SPA running the TransplantManager directly in the browser, no extra server)

## Users

A single computer-science student using the project as personal study practice for data structures (queues) applied to medicine, with object-oriented programming in TypeScript.

## Product Purpose

A generic transplant organ matching simulator that demonstrates queue data structures at work (FIFO waiting lines, priority ordering by urgency, and time-to-live expiration) through an interactive, fully user-driven medical case. Success means the queues are clearly visible working in real time inside a high-end interface.

## Positioning

A transplant matching simulator with zero preloaded data and zero city or system anchoring: every patient, organ, policy, and clock tick comes from the user, so the queue mechanics themselves are the subject.

## Operating Context

The study case is driven entirely by user input: patients and organs are registered one field at a time, the clock advances manually in hours, and matches are produced on demand. The historical CLI session defined the canonical behavior; the new SPA must reproduce that behavior identically in the browser.

## Capabilities and Constraints

- Patient queue (FIFO), organ queue with TTL expiration, and priority ordering by urgency policy (fifo, urgency, edf) as implemented by the backend classes.
- ABO blood-group compatibility rules and organ perishability; patients lose patience and renege after a time limit.
- Manual clock via tick; match takes the next-expiring organ and applies the active policy; match history and counters.
- All UI and code in English; no comments in source code; behavior must stay identical to the CLI backend.
- Backend TypeScript modules may be adapted to compile and run in the browser, but queue classes must keep compound names (FifoQueue, PriorityQueue, TTLQueue) and the 15 unit tests must keep passing.

## Brand Commitments

Repository name `270826_queues`; all text in English; no code comments.

## Evidence on Hand

- Working backend: `src/domain.ts`, `src/data-structures.ts`, `src/transplant-manager.ts`, `src/cli.ts`, `src/index.ts`.
- 15 passing unit tests in `src/test/transplant-manager.test.ts`.
- README.md describing the case and usage.

## Product Principles

- The user's input is the only source of truth; nothing is preloaded or invented.
- The queue mechanics must be visible and legible, not hidden behind the interface.
- Web and CLI must behave identically.
- Clarity beats decoration; the high-end look serves the demonstration, never obscures the task.

## Accessibility & Inclusion

No product-specific accessibility requirement was established.