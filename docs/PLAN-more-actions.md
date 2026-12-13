# Plan — More husky actions (v1.1)

> Status: **Implemented** (2026-12-13)
> Date: 2026-12-13

## Goal

Make the husky feel alive by giving it many more reactions when I touch or hover over it,
and more ways to invite me to play. It keeps v1's rules: always joyful, never sad, calm first.

## Decisions

| Question | Decision |
| --- | --- |
| What decides the touch reaction? | **Where** I touch + **how** I touch + **random variety** among matching reactions |
| Body zones | Head/ears, chin/cheeks, chest/belly, paws/tail |
| Gestures | Quick tap/boop, slow long stroke, press and hold still, fast rubbing |
| New invitations | Play bow, head-tilt "woo?", bounce/hop (plus the existing paw lift) |
| Belly flop (lying on its back) | **Later.** A belly rub gets a happy wiggle and melting eyes for now |
| Mouse | **Moving over the husky = petting** (like v1: hearts, happy sounds, same zone/gesture reactions as touch); a resting mouse = notice (eyes follow); click = tap; holding the button = press-and-hold. *(Changed 2026-12-13 from "hover = notice, drag = pet".)* |
| While petted | Invitations (and the run) pause; touch reactions never move the whole husky; a new body part counts after ~0.2 s on it. *(Added 2026-12-13.)* |
| Starting the breathing session | **"Breathe with me" button** (tapping the husky only pets it). *(Added 2026-12-13.)* |
| During the breathing session | **Only soft reactions** (eyes close, lean in, gentle tail). No bounces, wiggles or yips |

## Architecture: `animations/` folder with a parent class

```
src/components/husky/animations/
  HuskyAction.ts        # abstract parent class
  registry.ts           # all actions + picks which one runs
  types.ts              # MotionInput, PartMotion, Zone, Gesture, ...
  base/                 # today's moods, ported as subclasses
    Idle.ts  Breathing.ts  Celebrating.ts  Resting.ts
  touch/
    HeadScratch.ts  ChinRub.ts  BellyWiggle.ts  PawShake.ts  TailLook.ts
    Boop.ts  EarTwitch.ts  Melt.ts  Nuzzle.ts  PlayfulWiggle.ts
  invite/
    PawLift.ts  PlayBow.ts  HeadTiltWoo.ts  Bounce.ts
  hover/
    Notice.ts
```

### `HuskyAction` (parent class)

- `id`, `priority` (higher wins a part), `matches(i)`
- `pose(i)`: returns only the parts the action moves (`Partial<HuskyPose>`); the rest are left to lower layers
- `group` + `weight`: actions in a group compete; one is picked with a seeded **shuffle bag**
  (each action `weight` times per round), so every variant gets its turn before any repeats
- `soft`: allowed during the breathing session
- `locks`: parts kept whatever the priority (Breathing locks `body` and `root`, so no touch breaks the rhythm)
- `onStart(i)`: called once when the action becomes active (sounds); 4 s cooldown per action

Parts: `root` (whole husky), `body`, `head`, `earL`, `earR`, `tail`, `leg`, `pads`, `hind`, `eyes`, `look`, `mouth`.

### Registry

- Starts from Idle's full pose, then each active action (low to high priority) overwrites the parts it sets,
  then locked parts are applied.
- Filters to soft actions during breathing; picks one action per group by the group's seed
  (`seeds.tap` changes on every press, `seeds.invite` every 9 s while inviting).
- **Adding a new action = one subclass + one line in the registry.**

### Actions built

| Layer | Actions |
| --- | --- |
| Moods | Idle, Resting, Breathing, Celebrating |
| Invite (group) | PawLift, PlayBow, HeadTiltWoo, Bounce, HopRun (stands up off its haunches and trots out left, across, back: diagonal steps, body bob, lean, head leads) |
| "Let's play" button | PlayRun (subclass of HopRun: one lap, above the moods) |
| Hover | Notice (eyes + head follow the cursor, ears perk) |
| Touch, generic | Petting |
| By gesture | Melt (slow stroke; deeper after 3 s), Nuzzle (hold), PlayfulWiggle (fast rub) |
| By zone | HeadScratch (+ hind paw thump), ChinRub, BellyWiggle, PawShake, TailLook |
| Paw follows my hand | PawReach: mouse or finger over either front leg lifts that paw (pads showing) and it follows the pointer up/down and a little sideways; pauses invitations |
| Tap | Boop (nose: cross-eyed + sneeze, always), tap group: EarTwitch (head), HeadBob, HappyBlink |

### Input detection (`src/hooks/useTouchGesture.ts`, zones in `husky/zones.ts`)

- **Zone**: hit-test the pointer position against zone rectangles in SVG coordinates (head, chin, chest, front paws, tail).
- **Gesture**:
  - tap: released in under 250 ms with little movement
  - hold: pressed for over 600 ms with little movement
  - slow stroke: moving at low speed
  - fast rub: high speed and many direction changes
- **Hover** (mouse not pressed) gives only `notice` plus the look direction.

## New art needed (small)

- Separate **ears** so they can perk up, flatten and twitch (today they belong to the head drawing)
- **Crossed eyes** for the boop, and a **sneeze** mouth
- A **front pose** for the play bow (front body lowered, rump up). Transforms on the existing parts may be enough; check with screenshots

## Steps

1. **Refactor only**: move `animations.ts` into the folder, port today's moods into `HuskyAction`
   subclasses and add the registry. **No change in behavior**, checked with before/after screenshots.
2. Gesture and zone detection hook, plus the new mouse model (hover = notice, drag = pet).
3. Ears as their own part, plus the new eye and mouth kinds.
4. Touch actions, one zone at a time, each checked with screenshots.
5. Invitation variants (play bow, head-tilt woo, bounce) rotating randomly with the paw lift.
6. Breathing-session soft filter, plus a final pass on the whole app with screenshots on phone and laptop sizes.

## Later

- Belly flop: rolls onto its back after a long belly rub (needs a new lying-down drawing)
- Toy/ball invitation and throwing
- Petting build-up over time (wag → lean → eyes close → flop)
