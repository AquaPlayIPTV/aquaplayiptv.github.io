/* Pictures open in a popup over the page (never a new tab): the large file, one picture at a time (no stepping to the next),
   Escape, the close button or a click anywhere closes, focus goes into the popup and back to the picture.
   Focus goes back to the picture only when the keyboard (or a remote) was used: after a tap or a mouse click it is
   let go, so a phone draws no focus ring around the picture (owner, 11 Dec 2026).
   Without script a picture is just a picture. */
(function () {
  var pics = [].slice.call(document.querySelectorAll('img.shot, .dev img'));
  if (!pics.length) return;
  var dlg, img, cap, opener = null, byKey = false;

  /* The widest file the picture offers (its srcset), else the one it shows. */
  function big(p) {
    var best = p.getAttribute('src'), w = 0;
    (p.getAttribute('srcset') || '').split(',').forEach(function (c) {
      var t = c.trim().split(/\s+/), n = parseInt(t[1], 10) || 0;
      if (t[0] && n >= w) { w = n; best = t[0]; }
    });
    return best;
  }

  function build() {
    dlg = document.createElement('dialog');
    dlg.className = 'lb';
    dlg.setAttribute('aria-label', 'Picture');
    dlg.innerHTML = '<button type="button" class="lb-x" aria-label="Close" autofocus><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>' +
      '<figure><img class="lb-img" alt=""><figcaption></figcaption></figure>';
    document.body.appendChild(dlg);
    img = dlg.querySelector('.lb-img'); cap = dlg.querySelector('figcaption');
    /* A click or tap anywhere closes it, the picture included. Enter or Space on the close button is a click with
       detail 0, which leaves byKey as the key press set it. */
    dlg.addEventListener('keydown', function () { byKey = true; });
    dlg.addEventListener('click', function (e) { if (e.detail) byKey = false; dlg.close(); });
    /* The picture shows only once its own file has arrived, so a second picture never flashes the one before it. */
    img.addEventListener('load', function () { img.classList.remove('lb-wait'); });
    dlg.addEventListener('close', function () {
      document.documentElement.classList.remove('lb-open');
      img.classList.add('lb-wait');
      img.removeAttribute('src');
      /* The browser may already have put focus back on the picture as the popup closed: let it go after a tap. */
      if (opener) { if (byKey) opener.focus(); else if (document.activeElement === opener) opener.blur(); }
    });
  }

  function open(p) {
    if (!dlg) build();
    opener = p;
    img.classList.add('lb-wait');
    img.removeAttribute('src');
    img.src = big(p);
    if (img.complete && img.naturalWidth) img.classList.remove('lb-wait');
    img.alt = p.alt || '';
    cap.textContent = p.alt || '';
    document.documentElement.classList.add('lb-open');
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
  }

  pics.forEach(function (p) {
    p.classList.add('zoomable');
    p.tabIndex = 0;
    p.setAttribute('role', 'button');
    p.setAttribute('aria-label', 'Enlarge: ' + (p.alt || 'picture'));
    p.addEventListener('click', function (e) { byKey = !e.detail; open(p); });
    p.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); byKey = true; open(p); } });
  });
})();
