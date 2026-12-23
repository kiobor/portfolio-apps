# Trotto — research and flows (approved 2026-12-18)

## How three services handle it

Desk research on 2026-12-18 from search summaries of help and marketing pages. The pages themselves could
not be opened and the apps were not tried: **check each point in a browser before quoting it in a case
study.**

| | Rover | Wag! | Pawshake |
|---|---|---|---|
| Meet-and-greet | Free, optional for walks | Owners can chat first | Free, advised before booking |
| During / after a walk | Report card | GPS, messages, photos and video | Not found |
| Owner cancels | Policy set by each sitter (same day to 7 days) | Rules apply within 72 h | Walks: full refund until noon the day before, then 50% |
| Sitter cancels | Refund within 7 days of the start, plus a credit | Can cancel before the start | Team helps arrange other care, or refunds |

Sources: [Rover cancellations](https://support.rover.com/hc/en-us/articles/201173720-What-are-the-sitter-cancellation-policies),
[Wag! walking](https://wagwalking.com/dog-walking),
[Wag! cancellations](https://support.wagwalking.com/en_us/what-is-wags-cancellation-policy-pp-H1NWDICQq),
[Pawshake sitter cancellation](https://support.pawshake.com/hc/en-gb/articles/360041770231-Sitter-s-cancellation-policy).

## What Trotto tries to do better (hypotheses, not validated with users)

1. **A cancellation is a screen, not an email.** The owner sees at once a replacement who is free at that
   time, and can accept it or take the refund.
2. **One cancellation rule, shown before paying**, with the exact date and time until which it is free.
3. **The walk tells its own story:** a timeline (picked up, water, pee, poo, photo, home) instead of a
   bare map.
4. **The sitter sees what matters before accepting:** size, pulls on the lead, reacts to other dogs,
   medicines, how to get in.

## Owner flow

1. Home: my dog, next walk, "Book a walk".
2. Dog profile (first time): name, size, temperament, needs, entry instructions.
3. Search: day, time, length → sitters free then; filters for price, rating, dog size.
4. Sitter profile: experience, reviews, price, free meet-and-greet.
5. Review request: full price with fees, free-cancellation deadline, no card details.
6. Request sent → accepted, or declined with other sitters free at that time.
7. Live walk: status and timeline, drawn route.
8. Walk report: duration, distance, events, photos, note, rating.

## Sitter flow

1. Today: walks in order, new requests with time left to answer.
2. Request: dog card, place, time, earnings → accept or decline.
3. Walk: checklist → start → log events with one tap → end.
4. Report: note and photo → send.

## Edge paths

- Sitter cancels: replacement proposed, or refund.
- Owner cancels after the free deadline: cost shown before confirming.
- No sitter free: nearest free times.
- Request not answered in time: it expires and the owner is told.

## Demo note

A visible "Owner / Sitter" switch moves between the two sides; a walk is simulated in about a minute.

## Scope decisions

- Walks only in the first version. Sitting at home needs date ranges, overnight pricing and another report, so it would be a second booking model.
- The app uses `packages/ui`, like Nosh and Skylark.
- Payment is simulated and happens after the walk; only a late cancellation is charged before that.
- The sitter side has one home screen (Today), with no tab bar.

## Decisions made while building the owner flow (2026-12-18)

- No maximum-price filter and no dog-size switch, unlike the wireframes: sorting by price covers the first,
  and sitters who do not take the dog's size are simply not listed.
- A walk needs two hours' notice. The sitter has 24 hours to reply, and never later than two hours before.
- Free cancellation ends 24 hours before the walk; after that it costs half the total. For a walk closer
  than that, this is said before the request is sent. A started walk cannot be cancelled.
- The demo dog is already filled in, so there is no first-visit step.
- One sitter (Ines) always declines, so that path can be seen. The screen says so.

## Decisions made while building the live walk and the sitter side (2026-12-18)

- The sitter side plays whichever sitter was booked; there are no accounts.
- A walk can be run two ways: by hand from the sitter side, or replayed in a minute from the owner side.
- The owner's requests are still answered automatically. The sitter side has its own sample request (Rex) to
  try accepting and declining; the address is shown only after accepting.
- Once accepted, Rex is a walk like the others: checklist, log, report, or giving it up. It belongs to another
  owner (Paul), so it never shows on Sam's side. Added on 2026-12-23, after a phone test found a dead end there.
- One walk can be in progress at a time. A walk ended by mistake can be resumed until the report is sent.
- A walk the sitter gives up stays on the owner's home until it is replaced, dropped or its time passes. Only
  a free sitter who does not always decline is proposed.
- Calls are not real: the help screen says what would be dialled.
- The route and the photos are drawings.
