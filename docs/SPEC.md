# My Husky Pet — v1 Spec

> Status: **Approved** (2026-12-12)
> Date: 2026-12-12

## Purpose

A personal "pet therapy" web app that helps me get out of a **freeze** response and
release **body tension** during stress or panic moments, by bringing me back to the
present moment — the way being with a dog does.

## Who it's for

- **Me only.** No accounts, no server, no data leaves the device.

## Design principles

1. **Zero decisions at first.** When frozen, making choices is hard. The app opens
   straight into the calming scene — no menus, no buttons required.
2. **Present moment.** Dogs live in the now; the husky pulls attention back to the present.
3. **No responsibilities.** The husky has no needs — no hunger, sadness, streaks or guilt.
   It is always happy to see me. The app only gives, never asks.
4. **Gentle, slow, calm.** No fast or busy visuals. Long, slow exhales.

## Background (from discussion)

| Question | Answer | Design implication |
| --- | --- | --- |
| What does a stress moment feel like? | Freezing up, tension over the body | Zero-decision start; slow breathing; small physical movement (petting) to "unfreeze" |
| Where / which device? | Sometimes phone, sometimes laptop | Responsive, installable PWA, works offline |
| Why a husky / dog? | Dogs make me joyful and forget about the future | Husky's role = bring me back to the present |
| What should the husky do? | Be there + guide + interact | One flow: a → b → c (see below) |
| Sound? | Yes — a happy little husky "awoo" | Sound on, plus a mute button |
| Should the pet have needs? | No responsibilities | Always happy, no guilt mechanics |
| What has helped before? | Deep breathing, music, cold water | Breathing guide, calm music, cold-water nudge |
| Just for me or others? | Me only | Local-only, no login |
| Stack? | Vite + React | See Tech section |
| Visual style? | Soft and cute (kawaii / sticker style) to start | Rounded, simple illustration |

## User flow

1. **The husky is there.** On open, a cute husky is sitting in a quiet, soft snowy scene (facing me, fluffy tail curled around its front paws),
   breathing slowly. Nothing to do.
2. **Breathe with it.** The session **starts with the "Breathe with me" button** (the husky
   joyfully invites me first; it never starts on its own; touching the husky only pets it). The husky breathes in the **4-7-8** pattern: in 4s, hold 7s,
   out 8s (19s per breath). A session is **6 breaths (~2 minutes)**, and the husky does
   every breath with me. A subtle "in… hold… out…" hint is shown. I can stop at any time.
   **After the 6th breath**, the husky celebrates a little (happy wiggle + "awoo"), then
   settles down and rests with me.
3. **Pet it.** Stroke the husky with a finger, or just move the mouse over it. Blue hearts
   float up, it makes happy sounds, and it reacts to where and how I pet it (leans in,
   relaxes, wags its tail). The **first touch** triggers a happy little **"awoo"** (this also
   unlocks browser audio).
4. **Gentle nudge.** After the breathing session ends (after the celebration), an
   optional, dismissible card appears:
   "❄️ Let's splash some cold water?" Never pushy.

## Features (v1)

- Snowy, calm scene with a soft, cute husky (SVG illustration)
- 4-7-8 breathing session (6 breaths, ~2 min): the husky's breathing animation is the guide
- Petting interaction (touch + mouse) with happy reactions (lean in, tail wag)
- "Awoo" sound on first touch
- Soft calm background music, generated in-browser (Web Audio), toggle on/off
- Mute button for quiet/public settings
- Cold-water suggestion card after the breathing session ends
- Installable PWA, works offline, on phone and laptop

## Tech

- **Vite + React + TypeScript**
- **Tailwind CSS** — layout and styling
- **Motion** (formerly Framer Motion) — breathing, tail wag, petting reactions
- **vite-plugin-pwa** — installable + offline
- **Web Audio API** — generated calm music and sounds (offline, no copyright issues)
- No heavy component library (MUI etc.)

## Success criteria

- Opens to the calming scene in **one tap**, with no decisions required.
- During a real freeze moment, I feel noticeably calmer within ~2 minutes.
- Check with image of the husky to see the action of the husky, not just implement it and check the code or having the test only.
  - Husky looks great and joyful
  - Breathing gives 2 minutes sessions and husky do with me.
  - The husky will beg you for pet or breathing with it with smiles and joyful.
    - Joyful invitations only: tail wags, head tilts, a paw reaching toward me.
      Never sad or disappointed if I ignore it (keeps the "no responsibilities" rule).

## Note

This is a personal coping tool, not a replacement for professional support. A possible
later addition: a small "reach out" button with a trusted person's contact or a crisis line.

## Open questions for review

- Breathing pace: is ~4s in / ~6s out comfortable, or should it be adjustable?
  - May be 4, 7, 8 first as a fixed choice (can have other choices later)
  - **Decided:** 4-7-8, 6 breaths (~2 min) per session
- Music: on by default, or off by default?
  - off by default
- Cold-water nudge timing: after how many minutes?
  - after 20 mins
  - **Decided:** show it after the breathing session ends instead (20 mins would rarely be reached)
- TypeScript vs plain JavaScript?
  - TypeScript
