# Plan — More husky actions (v1.1)

> Status: **Draft for review**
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
| Mouse | **Hover = notice** (eyes/head follow the cursor, ears perk up, gentle wag); **click-drag = pet**; click = tap; holding the button = press-and-hold. Same as touch |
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

- `id`
- `matches(ctx)`: when this action applies (mood, zone, gesture, in session or not)
- `priority`: a more specific action wins (zone + gesture beats zone only beats gesture only)
- `weight`: chance of being picked among matches with the same priority (gives the random variety)
- `soft`: whether the action is calm enough to run during the breathing session
- `duration` / `loop`
- `sound?()`: optional voice to play when the action starts
- One method per body part: `head()`, `body()`, `tail()`, `leg()`, `pads()`, `eyes()`, `mouth()`, `ears()`.
  By default each one returns "keep the base pose", so a subclass only overrides the parts it moves.

### Registry

- Holds every action. Given the context (mood, zone, gesture, petting time), it returns
  the action to play. It filters to soft actions during breathing and picks randomly by weight.
- `Husky.tsx` asks the active action for each part's motion. It no longer calls the
  `xxxMotion()` functions directly.
- **Adding a new action = one subclass + one line in the registry.**

### Input detection (`useTouchGesture` hook)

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
