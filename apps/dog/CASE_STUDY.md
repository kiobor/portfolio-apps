# Trotto — case study

A dog walking app designed and built as a portfolio project, the third of the series. It has two sides, the
owner's and the sitter's, and one visible switch to move between them. People, reviews, prices and the
route are made up, but the flow is complete: find a sitter, request a walk, follow it live, read the report,
or cancel along the way.

## The problem

Booking a walk is easy. What makes it stressful is that **you hand your dog to a stranger and then you are
blind**. Two moments decide whether you trust the app:

- **When something goes wrong.** The sitter cancels, or you have to. The question is not "is there a
  policy" but "how much does this cost me, and what do I do now?".
- **During the walk.** A map with a dot says where the dog is. It does not say whether he drank or peed.

The sitter has the opposite problem: they take a dog they have never met, and need to know before accepting
whether it pulls, reacts to other dogs, or needs medicine.

## Goals and non-goals

**Goals**
- From the search to a walk request in under two minutes, with the cancellation rule and the total price
  visible *before* sending.
- A cancellation, by either side, that is a screen with a next step, not just a status.
- A walk that tells its own story (picked up, water, pee, poo, photo, back home) and ends with a report.
- A sitter who sees what matters about the dog before accepting.
- Accessible with a keyboard and a screen reader, on narrow screens, with reduced motion.
- Every screen survives a refresh.

**Non-goals**
- Real data, real payments, accounts, real calls or real GPS; push notifications; other languages.
- Sitting at home or overnight stays. They need date ranges, overnight pricing and a different report:
  that is a second booking model, so the first version is **walks only**.
- A native app.

**Anti-goals** (a failure even if everything "works")
- Skylark with a dog on it. Trotto has its own layout and its own two-sided flow.
- A map as the whole story of the walk.
- Collecting sensitive data. **There are no card details anywhere**; payment is simulated and happens after
  the walk.

## Design decisions

### 1. One cancellation rule, shown before sending
Free cancellation ends **24 hours before the walk**; after that it costs **half the total**. The request
screen shows the exact deadline and, if the walk is closer than 24 hours, says up front that it is already
inside the paid window. The same rule (`freeUntil`, `lateFee`) feeds the cancel screen, which shows the cost
before the person confirms. A started walk cannot be cancelled. There is no hidden state: the fee is a
function of the booking and of the clock.

### 2. A cancellation by the sitter is a screen
If the sitter gives up, the owner's home says so and offers someone else who is **free at the same time**:
only sitters who take the dog's size, are free then, and do not always decline. The alternative is to drop
the walk. It stays on the home until it is replaced, dropped or its time passes. Declined requests and "nobody
is free" work the same way: the screen lists the closest free times before and after the one asked for.

### 3. The walk tells its story
During the walk the owner sees a timeline of what happened, in the order it happened, plus time walked and
distance. The sitter logs each event with **one tap** (pee, poo, water, photo), with an undo for the last
one. At the end the sitter adds a note, sends the report, and the owner reads it, with the photos, and
rates the walk. The map is a
drawing, a supporting actor, not the answer.

### 4. The sitter sees the dog before saying yes
The request shows a dog card (size, pulls on the lead, reacts to other dogs, medicine, notes), the time,
the place and the earnings. The **address is shown only after accepting**. The card also shows
until when the sitter can answer.

### 5. Help is one tap away, and only while it matters
A "Need help now?" screen exists only for a walk in progress: it shows the last event of the walk and the
people and the vet to call. Opened outside a live walk, it sends the person back. In the demo nothing is
dialled, and the screen says so.

### 6. Honest time rules
- A walk needs **two hours' notice**, within the next 14 days, in half-hour steps.
- The sitter has 24 hours to reply, and never later than two hours before the walk.
- The same dog cannot have two walks at the same time.
- The demo is easy to follow: a sitter answers in six seconds, one sitter (Ines) always declines so the
  path can be seen, and she says so on screen.

### 7. Every state is designed
Request sent, accepted, declined, cancelled for free, cancelled with a fee, dropped by the sitter,
live, finished, "no walks yet", a sitter or a walk that does not exist, a page that does not exist, a sitter
not available at that time. Garbage in the address (an unknown day or time, a length that is not offered,
an unknown sort order) falls back to safe defaults and never crashes.

## What the tests cover

- **Unit and component tests: 47.** The logic that carries the rules is pure and tested on its own: price
  and fee, the free-cancellation deadline, the reply deadline, the status of a booking at a given moment,
  the overlap of two walks, which sitters are free, the closest free times, the progress of a walk.
  Component tests walk both sides from the first screen to the report.
- **Real browser: 23 tests**, on a phone-sized screen and one on desktop: booking by keyboard and keeping it
  after a reload, a walk run by the sitter and read by the owner, a replayed walk, the sitter giving up,
  the sample request accepted and declined.
- **axe on 16 screens and states** (WCAG 2.0 and 2.1 A and AA, plus best practices), with a check that
  nothing scrolls sideways at 320 px. They pass. I read that as "no problem a machine can detect", not as
  proof the app is accessible: axe cannot judge reading order, or whether a message makes sense when it is
  read aloud.
- Everything above passes on the current code (typecheck, lint, unit, browser). I have not recorded here
  the bugs found along the way, because I did not keep a list; the commit history is the only trace.

## How it is built

- **Reuses the design system of the series.** Like Nosh and Skylark, it uses `packages/ui`, not Terra UI;
  that was a choice, to keep the three apps comparable. The accent is its own, set by redefining the colour
  tokens.
- **State comes from the clock.** A booking does not store "pending" or "confirmed": `statusOf` derives it
  from the creation time, the walk time and the sitter. No timers to keep alive, and a refresh in the middle of a
  walk shows the right state. The replayed walk works the same way: its events and its end are computed
  from the time elapsed since it started, over a minute, whatever the length of the walk.
- **Logic apart from screens.** Prices, the rules of cancellation and reply, search and the walk script are
  small pure functions with their own tests.
- **One store, honestly persisted.** The dog, the bookings, the walk in progress and the answer to the sample
  request are saved in the browser through a safe wrapper, so the app still works if storage is blocked.
  There are no accounts: the sitter side plays whichever sitter was booked.
- **Focus.** When a screen changes without changing address and the button that had focus disappears, focus
  moves to the heading.

## Trade-offs and limits

- Everything is made up. Names, reviews and prices are invented, the route and the photos are drawings, and
  the calls are not real.
- The demo clock is not the real one: a sitter answers in six seconds and a walk is replayed in a minute,
  so the live parts can be seen. A real walk would last 30 to 60 minutes.
- The owner's requests are answered by the demo, not by a person. The sitter's own sample request (Rex) is
  the only one the sitter can accept or decline; once accepted, it can be walked and reported like any other.
- Payment is simulated and happens after the walk; only a late cancellation is charged before. There is no
  refund flow for a sitter cancelling, because nothing was charged yet.
- Walks only; no recurring walks, no groups, no tips.
- **Not checked yet:** a real phone, a screen reader (Orca, then NVDA), and Lighthouse on the live site.
  Until then, the accessibility claim stops at axe and the keyboard.
- **No comparison with other services.** My desk research on three existing walking services came from
  search summaries; I could not open their help pages to check it (three refused automated access, one came
  back empty), so I make no claim about what they do. These ideas are hypotheses, not findings, and nobody
  outside this project has tried them.

## What I would do next

1. Test with Orca and then NVDA on both sides, and fix what they find; then check on a real phone.
2. Run Lighthouse on the live demo, and write the numbers here.
3. Verify the competitors' policies by hand, in a browser, before comparing anything.
4. A real conversation with an owner and a sitter, to test the four hypotheses behind the design: that a
   cancellation should be a screen, that one rule should be visible before paying, that the walk should be a
   timeline, and that the sitter should see the dog before accepting.
5. Sitting at home, as a second booking model.
