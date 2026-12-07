# Commission enquiries and capture signup

## Current provider: Web3Forms

Commission enquiries use Web3Forms browser-side JSON submission to `https://api.web3forms.com/submit`. The public form identifier is configured in Vercel production as `WEB3FORMS_ACCESS_KEY`; the website reads routing configuration from `/api/commission`. The identifier is designed for client-side embedding, not a secret API credential. Free-plan server-to-server submission is not supported, so Vercel only supplies routing and receives no visitor details.

The existing form design and its name, email, optional mobile, project and short-message fields are retained. The visitor's email is used for Reply-To. Website enquiries do not subscribe anyone to the newsletter. No website database is introduced. Web3Forms handles submissions according to its own retention policy.

When changing recipients, create or update the form in the recipient's Web3Forms account, verify the inbox, update `WEB3FORMS_ACCESS_KEY` in Vercel and redeploy. `COMMISSION_TO_EMAIL` supplies the recipient for the optional email-app fallback; keep it aligned with the Web3Forms destination. The current test inbox is configured outside this repository.

## Delivery failures

FormSubmit returned HTTP 521 during investigation on 7 December 2026, including its actual POST sending endpoint. Web3Forms replaces this unavailable dependency. The legacy FormSubmit adapter remains available only when no Web3Forms identifier is configured; an invalid configured Web3Forms key fails closed rather than silently switching providers.

The form distinguishes outages, rejection, throttling and unknown outcomes. It keeps input in the current page on failure, provides a copyable brief and can open a prefilled email draft. The visitor must press Send in their email app. Refreshing or closing the page loses the draft; personal details are not persisted in browser storage or a website database.

There are no blind retries: an ambiguous timeout may already have been accepted, and retries can cause duplicate enquiries. A successful provider response means acceptance, not a guarantee of inbox placement. Provider outages and spam filtering remain possible.

## Newsletter capture

Capture requires successful single-opt-in Kit signup before downloading a local black Polaroid. A fresh successful signup is required once per loaded drawing page. Old saved subscription flags are not trusted. Closing signup leaves the drawing intact. Drawings are never sent to Kit, Web3Forms or FormSubmit. Kit free-plan branding remains; no paid plan was purchased.

## Checks

`node commission-check.cjs` verifies routing, provider precedence, invalid configuration rejection and the fallback address. `node commission-delivery-check.cjs` verifies Web3Forms field mapping, Reply-To, phone, honeypot, provider responses, malformed responses and duplicate-retry avoidance. `node capture-signup-check.cjs` checks the newsletter gate. `node performance-check.cjs` checks JavaScript syntax and leaf simulation.
