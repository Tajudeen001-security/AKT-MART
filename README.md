# AKT MART

A responsive mall discovery website and AKT Rewards front-end prototype.

## Current experience

- AKT MART brand homepage using the supplied mall logo
- Mall discovery categories and responsive navigation
- QR campaign entry point at `https://akt-mart.vercel.app/?source=akt-qr&campaign=welcome`
- AKT Rewards registration and customer-feedback interface
- Purchase information fields, staff-service rating and satisfaction survey
- Reward preview showing a ₦5 welcome benefit and a ₦10 next-purchase benefit
- Mobile and desktop layouts, keyboard-accessible dialogs and form validation

## Technology

- HTML
- CSS
- Vanilla JavaScript
- No framework or build step required

## Run locally

Open `index.html` in a browser, or run:

```bash
npx serve .
```

## Important: rewards prototype status

The QR code opens the public website with a campaign query parameter. The browser detects that parameter and opens the rewards form.

**The current form is a front-end preview only.** It does not send or persist customer details. A secure backend and database are required before collecting real names, phone numbers, email addresses, purchase details, staff ratings, issuing redeemable rewards, or managing customer accounts. A static QR URL alone also cannot prove that a visitor physically scanned a printed code; production reward eligibility needs server-side campaign validation, purchase verification and one-time redemption controls.

The sample ₦5 and ₦10 values are illustrative and must be approved in AKT MART's reward rules before launch.

## Brand assets

The supplied `IMG-20261211-WA0033.jpg` logo remains the official brand image.

© 2026 AKT MART
