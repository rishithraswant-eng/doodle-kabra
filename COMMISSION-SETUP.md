# Commission enquiries and capture signup

- Commission enquiries use `/api/commission`, forwarding through FormSubmit. Set `COMMISSION_TO_EMAIL` privately in Vercel production settings and redeploy. Never put the inbox address in the public JavaScript.
- The recipient must activate the FormSubmit email once. Check Spam too. Until activation, enquiries return an error and preserve the visitor's input. After activation, submit a test and verify actual inbox delivery before treating delivery as confirmed.
- Change the environment value when connecting the client's studio inbox. The new recipient may need activation.
- No website database is added. FormSubmit retains delivery copies for up to 30 days. Commission enquiries do not subscribe visitors to Kit.
- Capture requests newsletter signup through the existing single-opt-in Kit form, then downloads the existing local black Polaroid. A successful signup is remembered in that browser. Closing signup leaves the drawing intact and does not download. Drawings are never sent to Kit or the enquiry endpoint.
- Kit branding is retained for the free plan. No paid plan was purchased.
- Checks: `node commission-check.cjs`, `node capture-signup-check.cjs`, `node performance-check.cjs`.
- In-memory enquiry throttling is best effort per serverless instance; it is not a durable global rate limiter.
