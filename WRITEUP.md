# Chakna Club: thought process

## Design direction

I wanted the store to feel like a loud, happy corner tapri, not a dashboard. So:

- **Theme:** snacks for chai time. Namkeen, mithai, achaar, biscuits and the chai itself.
- **Look:** a printed-poster feel. Cream "paper" with a dot texture, thick ink outlines, hard offset shadows, and a palette taken from the kitchen: haldi yellow, mirchi red and pudina green.
- **Type:** Bricolage Grotesque for headings and body (chunky and a bit quirky), JetBrains Mono for prices and coupon codes so numbers line up and feel like a receipt.
- **Product art:** each product is an emoji "sticker" on its own colour instead of a stock photo. It's consistent, loads instantly and can never show a broken image.
- **Motion:** small and purposeful. The bag count bumps when it changes, cards tilt on hover, the variant sheet slides up, the empty bag jar wobbles and the success tick draws itself. All of it turns off with `prefers-reduced-motion`.
- **Voice:** errors and empty states talk like a person. "Your bag is emptier than a Monday tiffin", "Hmm, NOPE isn't one of ours".

## Key decisions

- **One function for money.** `computeTotals()` in `src/lib/pricing.ts` is the only place totals are calculated. The bag, coupons and checkout all call it, so they can't disagree. It is a pure function with unit tests.
- **Coupons are stored by code, not by value.** The store keeps `"SNACK15"`, and the discount is recalculated from the current bag every time. A stale discount can't survive a quantity change.
- **Coupons that stop qualifying are removed, with a message.** Silently showing ₹0 off would confuse people; keeping an invalid coupon would be wrong.
- **Free delivery is judged after the coupon.** It matches what the shopper actually pays for items. The trade-off is that applying a coupon can bring back the ₹49 fee, which the bag explains with the "Add ₹X more" nudge.
- **COD is disabled, not hidden,** above ₹5,000, with the reason shown, so nobody wonders where it went.
- **The bag is emptied when the order is placed,** not only on "Continue shopping". Otherwise the back button could take you to checkout and pay for the same bag twice. The order is saved separately, so a refresh on the success page still works.
- **Native `<dialog>` for the variant sheet.** It gives focus trapping, Escape to close and focus return for free.
- **Payment is fully mocked.** No card data is stored; the success page only keeps "Visa card ending 1111".

## Accessibility

Every input has a label, errors are linked with `aria-describedby`, the bag count and status messages are announced with `aria-live`, focus rings are always visible, tap targets are at least 44px, and the whole flow works with the keyboard alone. Category filters use `aria-pressed`.

## Trade-offs

- Emoji art instead of real photos: faster and reliable, but less realistic.
- All variants of a product cost the same. Real stores often price sizes differently; that would need a price per variant.
- No real API, so the loading state is a short simulated delay.
- Validation is format-level (Luhn, UPI pattern, expiry in the future). A real gateway would verify the details.

## What I'd improve with more time

- Per-variant prices and stock, with "only 2 left" states.
- Undo after removing an item, and a wishlist.
- Component tests for the bag and checkout (React Testing Library) and an end-to-end test of the full flow.
- Saved cards (masked) and remembering the last payment method.
- A delivery slot picker on checkout.

## How I built it

_(Edit this to say honestly how you worked, for example which parts you used an AI assistant for and what you changed after reviewing it.)_
