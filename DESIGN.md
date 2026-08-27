---
name: Queue Bank
description: Live transplant queues — every line is a real queue
colors:
  ink: "#101418"
  coal: "#171d24"
  rail: "#232b34"
  line: "#2f3944"
  led: "#ffd23f"
  paper: "#f8fafc"
  dim: "#8a93a0"
  alert: "#e11d48"
  ok: "#2dd4a7"
typography:
  display:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontWeight: 800
    lineHeight: 1.1
  body:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Martian Mono, ui-monospace, monospace"
    fontWeight: 700
    letterSpacing: "0.2em"
rounded:
  sm: "4px"
  md: "8px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.led}"
    textColor: "#141005"
    rounded: "{rounded.sm}"
    padding: "14px 20px"
  button-secondary:
    backgroundColor: "{colors.rail}"
    textColor: "{colors.paper}"
    rounded: "{rounded.sm}"
    padding: "12px 20px"
  input:
    backgroundColor: "{colors.coal}"
    textColor: "{colors.paper}"
    rounded: "{rounded.sm}"
    padding: "8px 12px"
  ticket:
    backgroundColor: "#fdfdf9"
    textColor: "#11151a"
    rounded: "{rounded.sm}"
    padding: "12px 16px"
---

# Design System: Queue Bank

## Overview

**Creative North Star: "The Turn Bank"**

A transplant matching simulator built as the public queuing room of a hospital: a black counter hall lit by one amber LED board that announces who is being served, paper tickets clipped to the rails for every waiting patient and every perishable organ, and a manual clock the teller alone advances. The queues are the facade: nothing about FIFO, priority, or time-to-live is hidden in tables — it is written in the order the tickets hang.

Density is operational, not decorative: every element earns its place by helping the visitor see state at a glance. The ground stays near-black so the amber board reads as the only light source in the room. Motion is mechanical, never smooth-gliding: LED segments swap, the now-serving board flips with a hard four-step rotation, an expiring organ blinks on its ticket like a failing lamp. Contrast belongs to the instrument: amber for what the clock decides, paper white for what the visitor entered, red for what is about to be lost. Confirmed visual rejections: clinical-dashboard pastel panels, soft glassmorphism, neon-on-black terminal clichés, and any smooth animation between queue states.

**Key Characteristics:**
- One dominant light source (amber LED) on a near-black ground.
- Paper tickets as the only "card" shape, with punched perforations.
- Manual, stepwise time: every hour is a decision, never a timer.
- Hard-cut motion (steps, flips, blinks) instead of eased glides.

## Colors

The palette is a single-room scene: a dark counter hall, one amber instrument light, paper documents, and one emergency red.

### Primary
- **Led Amber** (#ffd23f): the instrument light. Owns the now-serving board, the clock, the active policy, match events, and the primary action button. Never backgrounds; it is light, not paint.

### Secondary
- **Alert Red** (#e11d48): the alarm register. Expiry countdowns, renege events, validation errors. Used sparingly and always blinking or status-bound.

### Tertiary
- **Signal Green** (#2dd4a7): policy changes that took effect. Only the policy confirmation line and success messages.

### Neutral
- **Bank Ink** (#101418): the counter hall. Page ground and ticket perforation holes.
- **Coal** (#171d24): secondary surfaces — panels, input backgrounds.
- **Rail** (#232b34): raised chrome-less controls, idle tabs, scrollbar thumbs.
- **Line** (#2f3944): borders between rails.
- **Paper** (#f8fafc): primary text, what the visitor entered.
- **Dim** (#8a93a0): secondary text, labels, metadata.

### Named Rules
**The One Light Rule.** Amber never covers more than a small share of any viewport: it appears on the board, the clock, counters, and the primary action — and nowhere else. Its rarity is what makes the board read as a light source.

**The Paper Rule.** Every listable item is a paper ticket, never a glass card and never a soft-shadowed rounded rectangle. Tickets carry punched perforations on both edges.

## Typography

**Display Font:** Archivo (with ui-sans-serif fallback)
**Body Font:** Archivo (with ui-sans-serif fallback)
**Label/Mono Font:** Martian Mono (with ui-monospace fallback)

**Character:** A workhorse grotesque that speaks like the lettering on a service-counter sign — straight, wide-set, unafraid of weight — paired with a technical mono that carries every number, identifier, and label as if stamped on a ticket. No serif warmth, no futuristic terminal romance.

### Hierarchy
- **Display** (800, 3rem–4.5rem, 1.1): the live clock and the now-serving match on the LED board. Mono, amber, always glowing.
- **Title** (700, 1.125rem, 1.3): section headings in the counter — PATIENT LINE, ORGAN LINE, EVENT LOG. Mono, uppercase, letterspaced.
- **Body** (400, 0.875–1rem, 1.5, max 65–75ch): explanatory lines under headings.
- **Label** (700, 0.625–0.75rem, letter-spacing 0.2em, uppercase): metadata, ticket captions, tiny counter labels. Mono, dim unless urgent.

### Named Rules
**The Number Rule.** Every number (clock, patience, expiry, counters) is set in Martian Mono — never in the grotesque. Numbers are measurements, and measurements are stamped.

## Layout

A full-height app shell: header, tab rail, scrollable main, and a fixed counter footer with the live event ticker. Content sits in a `max-w-6xl` column.

- Board view: one wide LED panel (now serving + rail metadata) beside a counter grid; below, two equal rails — the patient line (FIFO) and the organ line (TTL) — stacking as numbered tickets.
- Register, Policy: single centered column (`max-w-2xl`).
- Breakpoints: at `md` (768px) the two rails become two columns; at `lg` (1024px) the LED panel widens beside the counter stack. Denser rails never shrink type; they wrap whole tickets.
- Spacing rhythm: tight groups (8–16px), generous separation between sections (24–32px), more space above a heading than below it.

## Elevation & Depth

Depth is physical room, not layer cake: the LED board glows from behind its glass, tickets sit on the rail with a soft drop shadow, and everything else is flat tonal layering on the ink ground. No floating cards, no halo shadows.

### Shadow Vocabulary
- **Ticket drop** (`box-shadow: 0 1px 0 rgba(255,255,255,0.7) inset, 0 6px 14px rgba(0,0,0,0.45)`): the only object shadow; reserved for paper tickets.
- **Board glow** (`box-shadow: 0 0 0 1px rgba(0,0,0,0.6), 0 0 34px rgba(255,210,63,0.18) inset, 0 14px 40px rgba(0,0,0,0.55)`): the LED board's inner phosphor bloom.

### Named Rules
**The Flat Counter Rule.** Surfaces are flat at rest. Shadows appear only on paper (ticket drop) and light (board glow); a zero-offset colored halo anywhere else is decoration, not depth.

## Shapes

Sharp but settled corners, 4px on controls and 8px on panels, are the counter's whole form language. The recurring silhouette is the perforated ticket: a 4px-cornered paper strip with two 10px punched holes on its left and right edges at mid-height. No gradients other than the ticket's paper sheen and the board's scanline texture; no clipped geometry, no organic cutouts.

### Named Rules
**The No-Smooth Rule.** No eased glides: states change by segment swap (120ms steps), board flip (420ms, 4 steps), or lamp blink (900ms steps). Respect `prefers-reduced-motion`.

## Components

### Buttons
- **Shape:** 4px corners, mono face, bold, letterspaced uppercase.
- **Primary (Run Match / Add to Line):** amber fill (#ffd23f), ink text (#141005); hover raises brightness, focus-visible ring is amber.
- **Secondary (Step Clock / tabs):** rail fill (#232b34), paper text; hover raises to line, focus-visible ring amber. The primary action never sits without the counter footer's ticker nearby.

### Tabs
- **Style:** mono, bold, letterspaced; active is amber fill with ink text, idle is rail fill with dim text. They sit on a rail under the header and scroll horizontally on small screens.

### Inputs / Fields
- **Style:** coal fill, line border, mono text; placeholder dim, never under 4.5:1 contrast.
- **Focus:** border shifts to amber plus an amber focus-visible ring; caret is amber.
- **Error:** message strip with alert-red border and text naming the problem and the fix.

### Tickets
- **Corner Style:** 4px.
- **Background:** paper gradient (#fdfdf9 → #f0f1ea), ink text; occlusion holes at both edges.
- **Shadow:** ticket drop only.
- **Internal padding:** 12px 16px. Urgent state: the patience/expiry line turns alert red and blinks.

### LED Board
- **Style:** dark amber-graded glass with faint vertical scanlines, thin amber border, inner phosphor glow.
- **Content:** the now-serving match (patient ← organ) at display scale in amber; when the roll has no live match it dims to a ghost value.

### Counter
- **Style:** rail-bordered coal tile; big mono number, tiny letterspaced label beneath.

## Do's and Don'ts

### Do:
- **Do** let the amber LED own the now-serving board, the clock, and the primary action — nowhere else.
- **Do** render every waiting patient and organ as a paper ticket with punched holes.
- **Do** advance time in discrete user steps; the clock never ticks on its own.
- **Do** keep every listable number in Martian Mono.
- **Do** respect the four-step flip and the segment swap; settle motion under `prefers-reduced-motion`.

### Don't:
- **Don't** use glass, blur, or pastel clinical-dashboard panels; this room is ink, paper, and one light.
- **Don't** glide or ease between queue states; a change snaps, flips, or blinks.
- **Don't** put amber on backgrounds or large fills.
- **Don't** use glyph emoji as icons; the one arrow (←) on the board is content, not an icon system.
- **Don't** hide queue mechanics; if a line, an expiry, or a priority cannot be read at a glance, the surface failed.