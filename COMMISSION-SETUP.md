# Commission enquiries and capture signup

Commission uses FormSubmit's documented browser AJAX integration. Vercel server-to-server forwarding returned HTTP 403, so enquiries go directly from the visitor's browser to FormSubmit instead.

The test inbox has been activated and its public form identifier connected in the private Vercel production variable `COMMISSION_FORM_ID`. A live browser enquiry test was accepted by FormSubmit. The recipient confirmed inbox receipt during the original activation test. The identifier is intended for embedding; the recipient inbox is not exposed. When changing inboxes, activate the new recipient, replace the identifier in Vercel and redeploy.

`COMMISSION_TO_EMAIL` contains the requested inbox in Vercel for setup reference only; it is not used by the website routing endpoint. Change the recipient through FormSubmit when connecting the client's inbox, and replace the public form identifier if necessary.

No website database is added. FormSubmit retains delivery copies for up to 30 days. Commission enquiries do not subscribe visitors to Kit. Input stays in the form on failure.

Capture requires a successful single-opt-in Kit signup before downloading the local black Polaroid. A fresh successful signup is required once per loaded drawing page. Old saved subscription flags are not trusted. Closing signup leaves the drawing intact. Drawings are never sent to Kit or FormSubmit. Kit free-plan branding is retained; no paid plan was purchased.

Checks: `node commission-check.cjs`, `node capture-signup-check.cjs`, `node performance-check.cjs`.

Live capture checks passed: an old saved subscription flag does not bypass the popup; cancelling leaves the download unavailable; successful native Kit signup closes the popup and creates the black Polaroid.

## Delivery outage and recovery (7 December 2026)

Production routing is configured correctly. FormSubmit returned HTTP 521 during investigation: its origin service was unavailable. This external outage cannot be repaired through site code. Browser delivery may also fail because of connectivity, throttling, filtering or provider changes. A successful provider response means acceptance, not guaranteed inbox placement.

The form now distinguishes outages, rejection, throttling and unknown outcomes; keeps all input on failure; offers a copyable brief and a prefilled email-app fallback to the configured recipient. The fallback opens a draft, and the visitor must press Send in their email app. It requires an email app/account. The recipient is returned by the routing endpoint for this public contact action; no private recipient is hardcoded in repository files. No personal details or drafts are persisted in browser storage or a website database. Refreshing or closing the page still loses the draft.

No automatic retry is performed: a timed-out request may have been accepted, so blind retries risk duplicates. Normal form delivery remains dependent on FormSubmit recovering. Long-term automatic resilience requires a separately configured authenticated email provider or durable queue; neither is silently provisioned.

Checks: `node commission-delivery-check.cjs` covers HTTP 521/503, malformed responses, throttling, rejection, acceptance, ambiguous network failure and avoiding duplicate retries.
