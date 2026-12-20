# Chakna Club ☕

A five-screen shopping flow for an imaginary Indian snack shop: **listing → bag → coupons → checkout → success**.
Built for the Quickeee Software Development Intern assignment.

- **Live:** https://chakna-club-g89w.vercel.app
- **Video:** _add the link here_
- **Write-up:** [WRITEUP.md](WRITEUP.md)

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # unit tests for pricing and validators
npm run build    # type-check + production build into dist/
```

Needs Node 22.12 or newer.

## Stack and why

| Choice | Why |
|---|---|
| **React + TypeScript + Vite** | Fast to build, and types catch mistakes in money maths and coupon shapes. |
| **React Router** | Each screen gets a real URL, so refresh and the back button behave. |
| **Zustand + `persist`** | A tiny store (about 80 lines) with no boilerplate. `persist` saves the bag, coupon and last order in localStorage, so they survive a refresh. |
| **Plain CSS with design tokens** | No UI kit, so the look is my own. All colours, borders and shadows are variables at the top of `styles.css`. |
| **Vitest** | Unit tests for the pricing rules and form validators. |

No backend: products, coupons and banks live in `src/data/`, and payment is a timer.

## Project structure

```
src/
  data/        products, coupons, banks (mock data)
  lib/         pricing.ts (all money maths), validators.ts, format.ts (₹ formatting) + tests
  store/       bagStore.ts (bag + coupon), checkoutStore.ts (addresses + last order)
  components/  Header, ProductCard, VariantSheet, QtyStepper, PriceBreakdown, AddressSection, PaymentSection…
  pages/       ListingPage, BagPage, CouponsPage, CheckoutPage, SuccessPage
```

Data, state and UI are kept apart. Pages read state from the stores and money from `computeTotals()`; they never do their own maths.

## Pricing rules

All of these live in `src/lib/pricing.ts` and are covered by tests.

1. **Subtotal** is the sum of selling prices. **Discount on MRP** is total MRP minus subtotal.
2. **Coupons** apply to the subtotal. Flat coupons take off their amount (never more than the subtotal). Percentage coupons take `round(subtotal × %)`, capped at the coupon's maximum.
3. A coupon needs **subtotal ≥ minimum order** and must not be past its expiry date (valid until the end of that day).
4. **Delivery** is free when the subtotal **after the coupon** is ₹999 or more, otherwise ₹49. I chose "after coupon" because that is what the shopper actually pays for the items.
5. **Amount payable** = subtotal − coupon + delivery.
6. **Cash on delivery** is only offered when the amount payable is under ₹5,000. Otherwise it is shown disabled with the reason.
7. If the bag changes and the applied coupon stops qualifying, it is **removed automatically** and the bag says why.
8. Changing an item's variant to one already in the bag **merges** the two lines.

## Things to try

- Apply `SNACK15` with about ₹1,000 in the bag, then remove an item: the coupon drops off with a message.
- Type `DIWALI300` in the coupon box: it is expired.
- Pay by card with `4111 1111 1111 1111` (Visa), `5555 5555 5555 4444` (Mastercard) or `6074 8200 0000 0009` (RuPay).
- Pay by UPI with `fail@upi` to see the failure and retry path.
- Refresh on any screen, including success: nothing is lost.

## How AI was used

AI tools were allowed for this assignment, so here is exactly where I used them.

**Where AI helped**
- Turning the brief into a build plan and a list of pricing rules to decide on.
- Writing the first version of the code: the components, pages, stores, styles and the unit tests.
- Running the flow in a headless browser at 360px and 1440px to catch layout bugs, and drafting this README and the write-up.

**My part**
- _Fill this in with what you did yourself, for example: chose the store theme and pricing rules, reviewed every file, ran and tested the app locally, and the changes you made after reviewing._

I've read every file and can explain each line, especially `src/lib/pricing.ts` and `src/lib/validators.ts`.

## Screenshots

| Screen | Mobile (360px) | Desktop (1440px) |
|---|---|---|
| Listing | ![](docs/screenshots/1-listing-mobile.png) | ![](docs/screenshots/1-listing-desktop.png) |
| Variant sheet | ![](docs/screenshots/1b-variant-sheet-mobile.png) | ![](docs/screenshots/1b-variant-sheet-desktop.png) |
| Bag | ![](docs/screenshots/2-bag-mobile.png) | ![](docs/screenshots/2-bag-desktop.png) |
| Empty bag | ![](docs/screenshots/2b-empty-bag-mobile.png) | ![](docs/screenshots/2b-empty-bag-desktop.png) |
| Coupons | ![](docs/screenshots/3-coupons-mobile.png) | ![](docs/screenshots/3-coupons-desktop.png) |
| Checkout | ![](docs/screenshots/4-checkout-mobile.png) | ![](docs/screenshots/4-checkout-desktop.png) |
| Success | ![](docs/screenshots/5-success-mobile.png) | ![](docs/screenshots/5-success-desktop.png) |
