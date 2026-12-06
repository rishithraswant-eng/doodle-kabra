# The Doodle Dispatch prototype

The website's newsletter dialog loads Kit's native form `754275ff21` only when opened.
Public share URL: https://rishith-raswant.kit.com/754275ff21

Subscribers are managed in Rishith's Kit test account, not in a website database. Single opt-in is enabled through Auto-confirm new subscribers. Kit's form email is ON and repurposed as an automatic welcome/first-issue email. Do not turn that email off: it would stop automatic first-issue delivery. Keep Kit's unsubscribe links and mandatory branding in all emails.

The invitation appears after 25 seconds AND scrolling at least 80% of one screen, avoiding the initial animation and focused drawing controls. The floating button and homepage invitation open it manually. A dismissal is remembered on that browser for seven days. A successful form submission suppresses future automatic prompts. Only this preference is stored locally; email addresses are not stored in browser storage.

`/dispatch` is a noindex prototype newspaper, with links to the original public stories and supplied portfolio photography. It is an archive selection, not a claim that the events occurred this month. Instagram profile scraping was unavailable; the issue links the official Instagram visual diary, uses the client's supplied artwork photo, and summarizes accessible public LinkedIn posts plus the school's own event account. Client editorial approval remains pending.

Run `node update-dispatch.cjs` to rebuild the newspaper, `issue-00-email.html`, and `issue-00-kit-block.html`. Paste the block file as source in a native Kit HTML block (type `/`, choose HTML block, activate Edit with Enter, paste into the HTML source modal, Save). Do not paste source into the ordinary email body or send it as a file attachment. Kit supplies its actual unsubscribe and address footer. Publishing a web issue does not automatically schedule an email.

Monthly delivery uses a new Kit Broadcast for each approved issue, targeting confirmed subscribers of this specific form. Review audience and content, then send or schedule it. No recurring generic bot or paid automation sequence has been enabled. Before client launch, migrate the form to the client's Kit account and authenticate their sending domain. Current personal-Gmail tests landed in Spam; inbox placement is not guaranteed.

New subscribers receive the current prototype automatically once via Kit's native form email. Existing subscribers do not automatically receive old broadcasts or re-trigger a first-time welcome by submitting the same address again. Resend to a specific existing subscriber only when authorized. Update the welcome issue when a new approved edition is ready; monthly broadcasts remain a separate editorial action.

## Test checklist

- Open/close via launcher, inline button, Escape, and backdrop; restore focus.
- Confirm native Kit form loads, displays mandatory branding, and handles invalid input.
- Submit a controlled fresh test address through the website, then verify its Kit form membership and immediate Confirmed status without an email-confirmation click.
- Send the prototype only to the authorized test recipients; inspect Kit delivery and ask the recipient to verify inbox placement.
- Inspect popup and newspaper at narrow phone, large phone, tablet, desktop, and dark theme. Reduced motion removes the entrance animation.

Initial sending tests: [primary test address] confirmed and received a real broadcast; [secondary test address] received a preview. Both reported Spam. These tests predate the website popup integration and do not prove that new flow works.

## Live verification, 5 December 2026

- Production deployment `dpl_73hxxEZbkaQSoVNh3Nznz1cNoush` reported READY, aliased to https://doodle-kabra.vercel.app.
- `/dispatch` renders the masthead, client-supplied photograph, three sourced archive stories, drawing prompt, and social links.
- Native Kit form action verified in the live popup: `https://app.kit.com/forms/10288539/subscriptions`.
- Live popup submission with `[secondary test address]` returned “Success! Now check your email to confirm your subscription.” Confirmation click remains a recipient action.
- Popup at an observed 320×710 CSS-pixel viewport stayed within the screen, with no horizontal document overflow. Larger phone and desktop layouts were inspected. This is responsive browser testing, not physical iPhone/Android hardware certification.
- Empty email was invalid; mandatory Kit branding remained visible. Homepage inline invitation and floating launcher opened the dialog. Escape dismissed it and restored focus to the inline invitation.
- Native form/script load is deferred until first opening. Reduced-motion CSS disables the entrance animation. Existing particle/performance regression check passed 200 repeated-throw scenarios.
- New Kit newspaper draft: `27479401`, subject “The Doodle Dispatch | Issue 00 — the sketchbook edition”. Kit's mobile email preview rendered the masthead and story headings, real newspaper link, and unsubscribe/branding footer. The email is a readable digest linking to the full illustrated web newspaper; it is not the separate table-based HTML artifact pasted verbatim.
- Kit reported the new preview SENT to `[secondary test address]`. Recipient receipt/placement for this new issue is not yet confirmed.
- Draft `27479019` is a superseded formatting experiment and must not be sent. Use `27479401` for the actual prototype.
- Follow-up verification: the secondary test address became Confirmed and its Forms tab showed membership in “Doodle Kabra — newsletter signup test”.
- Broadcast `27479401` was sent to exactly two confirmed subscribers, using two exact Email Address conditions joined by ANY/OR. The newsletter-site publishing option remained off. Kit's success dialog reported “sent to 2 subscribers”.
- The secondary test subscriber's email timeline subsequently reported Delivered for this broadcast. Inbox versus Spam placement is still a recipient-side check; the email footer's actual unsubscribe flow has not been exercised. The superseded draft was renamed “Superseded formatting test — do not send”.

## Single opt-in and full-email rollout, 6 December 2026

- User requested single opt-in. Kit form `10288539` now has Send confirmation email unchecked; Kit explicitly states that subscribers will be auto-confirmed. Success copy: “You're in! The next Doodle Dispatch will arrive in your inbox. No confirmation needed.”
- Popup and web-issue copy now describe immediate signup. The landing-page “Scroll to wander” link was removed.
- Commit `d6bea55` was deployed to production as `dpl_Fq4vq4mRdwM7D8HK1yaxKcVqq97B`; the Vercel CLI reported READY and the main production alias was verified in the browser.
- A fresh plus-address alias belonging to an authorized test inbox was submitted through the deployed popup. Without opening or clicking any confirmation email, the success message appeared and Kit showed the new subscriber as Confirmed immediately. No personal test addresses are recorded in this repository.
- The current full newspaper broadcast is `27486443`, subject “The Doodle Dispatch | Issue 00 — full newspaper edition”. A native Kit HTML block contains the actual complete newspaper: masthead, portfolio photograph, all three archive stories, doodle activity, mascot, social links, and optional browser-view link. Kit supplies the unsubscribe and branding footer outside that block.
- Desktop and mobile previews rendered the full HTML; the portfolio photo, mascot, and Kit footer image loaded. The portfolio photo scaled from 560px on desktop to approximately 267px in Kit's mobile preview.
- Broadcast audience was restricted to two exact authorized test email addresses joined with ANY/OR, with no all-subscribers condition. The final review and send-success dialog showed exactly two recipients. Unrelated subscribers and the fresh alias were excluded.
- Kit's secondary-test-recipient timeline reported Delivered, Opened, and Clicked for the full newspaper broadcast. Open/click tracking is only Kit's reported signal and does not prove human engagement or Inbox placement.

## Automatic first-issue fix, 6 December 2026

- A user reported that a new signup had not received the newspaper. Cause: the earlier implementation collected subscribers and sent test broadcasts, but did not connect an automatic first-issue email.
- Kit form settings now have BOTH Send confirmation email and Auto-confirm new subscribers checked. This retains single opt-in while using the form's native once-per-new-subscriber message to deliver the full illustrated newspaper automatically. No paid sequence or external bot is required for this first-issue send.
- Subject: “Welcome to The Doodle Dispatch — your first newspaper”. The default confirmation request was removed and replaced with a native HTML block containing the complete newspaper plus a welcome introduction.
- Kit's source editor requires its built-in confirmation-link block even with auto-confirm on. That visible optional button is labelled “View newspaper online” and its redirect goes to the public `/dispatch` page. No click is required to activate the subscriber or read the newspaper in the email.
- Success copy: “You're in! Your first Doodle Dispatch is on its way. Check your inbox. No confirmation click needed.” Kit's public embed can take a few minutes to refresh its cached wording.
- A fresh alias belonging to an authorized test inbox was submitted through the live website. Kit immediately showed Confirmed, automatically recorded the welcome email, and reported Delivered (with an Opened event). No manual preview or broadcast send was used for that test, and no confirmation link was clicked.
- The user elected to perform their own next inbox test. No catch-up email was sent to any unidentified subscriber.
