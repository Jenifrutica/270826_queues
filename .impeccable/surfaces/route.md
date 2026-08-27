---
version: 1
slug: "route"
primary_target: "route:/"
related_targets: []
---

Scope: the whole SPA, with the board as its primary surface.

Visitor mode: Operate — the visitor drives the simulation; scanability and state legibility outrank expression.

Audience and job: a single CS student studying queues; the job is to register patients and organs, advance the clock, choose the policy, and run matches to watch the data structures work.

Action and task: register patient, register organ, tick the clock, run a match, switch policy, read history.

Proof and content: zero preloaded data; every queue is a real FifoQueue, TTLQueue, or PriorityQueue instance; nothing is fabricated or hidden.

Constraints: English only, no code comments, behavior identical to the CLI backend, the 15 unit tests stay green.

Chosen direction: Turn Bank (LED turn board, paper tickets, service counter; near-black ground, amber LED accent, hard-cut motion).

Memorable moment: the NOW SERVING board flips with a hard rotation when a match lands, and an organ about to expire blinks red on its ticket.

Unresolved decisions: none material; optional future seeding of demo data is deliberately omitted.
