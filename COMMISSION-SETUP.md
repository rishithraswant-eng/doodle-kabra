# Commission enquiries and capture signup

Commission uses FormSubmit's documented browser AJAX integration. Vercel server-to-server forwarding returned HTTP 403, so enquiries go directly from the visitor's browser to FormSubmit instead.

Setup still required: activate the FormSubmit email sent to the requested test inbox. Copy the random form identifier from the activated form setup into the private Vercel production environment variable `COMMISSION_FORM_ID`, then redeploy. Do not use the email address as this value. The public identifier is intended for embedding; the recipient inbox is not exposed. Submit a live test and verify inbox delivery after activation before considering delivery confirmed.

`COMMISSION_TO_EMAIL` contains the requested inbox in Vercel for setup reference only; it is not used by the website routing endpoint. Change the recipient through FormSubmit when connecting the client's inbox, and replace the public form identifier if necessary.

No website database is added. FormSubmit retains delivery copies for up to 30 days. Commission enquiries do not subscribe visitors to Kit. Input stays in the form on failure.

Capture requires a successful single-opt-in Kit signup before downloading the local black Polaroid. A fresh successful signup is required once per loaded drawing page. Old saved subscription flags are not trusted. Closing signup leaves the drawing intact. Drawings are never sent to Kit or FormSubmit. Kit free-plan branding is retained; no paid plan was purchased.

Checks: `node commission-check.cjs`, `node capture-signup-check.cjs`, `node performance-check.cjs`.
