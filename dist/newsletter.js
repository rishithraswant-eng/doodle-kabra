(() => {
  'use strict';
  const KEY = 'dk-dispatch-v1';
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (_) { return {}; } };
  const write = value => { try { localStorage.setItem(KEY, JSON.stringify(value)); } catch (_) {} };
  const icon = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 10h24v17H4zM4 10l12 9 12-9M10 5h12M13 2h6"/></svg>';
  const launcher = document.createElement('button');
  launcher.type = 'button'; launcher.className = 'dispatch-launcher';
  launcher.setAttribute('aria-haspopup', 'dialog'); launcher.setAttribute('aria-controls', 'dispatch-dialog');
  launcher.innerHTML = icon + '<span>The Doodle Dispatch</span><span aria-hidden="true">↗</span>';
  document.body.append(launcher);
  const dialog = document.createElement('dialog');
  dialog.id = 'dispatch-dialog'; dialog.className = 'dispatch-dialog';
  dialog.setAttribute('aria-labelledby', 'dispatch-title');
  dialog.innerHTML = `<button type="button" class="dispatch-close" aria-label="Close newsletter signup">×</button>
    <div class="dispatch-illustration" aria-hidden="true"><div class="dispatch-mini-paper"><span>THE DOODLE DISPATCH</span><b>A little good mail.</b><i>✳ &nbsp; stories worth scribbling about</i><div></div></div><img src="assets/mascot-person.webp" alt="" width="660" height="900"></div>
    <div class="dispatch-copy"><span class="dispatch-eyebrow">FROM OUR SKETCHBOOK TO YOUR INBOX</span><h2 id="dispatch-title">A little more<br><em>imagination.</em></h2>
    <p>Your first newspaper, straight to your inbox. Studio stories, creative collaborations & a doodle break—then a fresh issue each month.</p>
    <a class="dispatch-preview" href="dispatch.html">Peek inside the first issue <span aria-hidden="true">↗</span></a>
    <div id="dispatch-form" class="dispatch-form"><p class="dispatch-loading" role="status">Opening the sketchbook…</p></div>
    <p class="dispatch-consent">By subscribing, you agree to receive The Doodle Dispatch by email. You’re subscribed as soon as you sign up. Unsubscribe whenever you like.</p>
    <p class="dispatch-test-note">Prototype signup · emails are managed by the website team’s Kit test account.</p></div>`;
  document.body.append(dialog);
  let loaded = false, script, observer, lastFocus;
  const mount = dialog.querySelector('#dispatch-form');
  function loadForm() {
    if (loaded) return;
    loaded = true;
    script = document.createElement('script'); script.async = true;
    script.dataset.uid = '754275ff21'; script.src = 'https://rishith-raswant.kit.com/754275ff21/index.js';
    const fallback = () => {
      if (mount.querySelector('form')) return;
      mount.innerHTML = '<p class="dispatch-fallback">The signup form could not load. <a href="https://rishith-raswant.kit.com/754275ff21" target="_blank" rel="noopener">Open the secure signup form ↗</a></p>';
    };
    script.onerror = fallback;
    observer = new MutationObserver(() => {
      const form = mount.querySelector('form');
      if (form) {
        mount.querySelector('.dispatch-loading')?.remove();
        form.querySelector('input[type="email"]')?.setAttribute('aria-label', 'Your email address');
        const submit = form.querySelector('button[type="submit"] > span');
        if (submit && submit.textContent !== 'Send me a little imagination') submit.textContent = 'Send me a little imagination';
      }
      const success = mount.querySelector('.formkit-alert-success');
      if (success && success.textContent.trim() && getComputedStyle(success).display !== 'none' && !success.hidden) {
        write({ subscribed: true }); observer.disconnect();
      }
    });
    observer.observe(mount, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'hidden', 'class'] });
    mount.append(script); setTimeout(fallback, 15000);
  }
  function open() {
    if (dialog.open || document.querySelector('dialog[open]')) return;
    lastFocus = document.activeElement;
    dialog.showModal(); document.documentElement.classList.add('dispatch-open');
    loadForm();
  }
  function close() { dialog.close(); }
  dialog.querySelector('.dispatch-close').addEventListener('click', close);
  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('dispatch-open');
    if (!read().subscribed) write({ dismissedUntil: Date.now() + 7 * 86400000 });
    lastFocus?.focus({ preventScroll: true });
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) close();
  });
  launcher.addEventListener('click', open);
  document.querySelectorAll('[data-open-dispatch]').forEach(button => button.addEventListener('click', open));
  // Show the invitation only after time AND meaningful exploration. No exit-intent tracking.
  let ready = false, explored = false, prompted = false;
  function maybeOpen() {
    const state = read();
    if (!ready || !explored || prompted || state.subscribed || state.dismissedUntil > Date.now() || document.hidden || document.querySelector('dialog[open]')) return;
    if (document.querySelector('.drawing-popover:not([hidden])') || document.activeElement?.closest('.drawing-window, input, textarea, [contenteditable]')) return;
    prompted = true; open();
  }
  setTimeout(() => { ready = true; maybeOpen(); }, 25000);
  addEventListener('scroll', () => {
    if (scrollY > innerHeight * .8) explored = true;
    maybeOpen();
  }, { passive: true });
  document.addEventListener('visibilitychange', maybeOpen);
})();
