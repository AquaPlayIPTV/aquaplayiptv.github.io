/* Pictures open in a popup over the page (never a new tab): the large file, Left and Right between the pictures on the page,
   Escape or a click closes, focus goes into the popup and back to the picture. Without script a picture is just a picture. */
(function () {
  var pics = [].slice.call(document.querySelectorAll('img.shot, .dev img'));
  if (!pics.length) return;
  var dlg, img, cap, prev, next, opener = null, at = 0;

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
      '<button type="button" class="lb-prev" aria-label="Previous picture"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></button>' +
      '<figure><img class="lb-img" alt=""><figcaption></figcaption></figure>' +
      '<button type="button" class="lb-next" aria-label="Next picture"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></button>';
    document.body.appendChild(dlg);
    img = dlg.querySelector('.lb-img'); cap = dlg.querySelector('figcaption');
    prev = dlg.querySelector('.lb-prev'); next = dlg.querySelector('.lb-next');
    prev.style.display = next.style.display = pics.length > 1 ? '' : 'none';
    prev.addEventListener('click', function (e) { e.stopPropagation(); step(-1); });
    next.addEventListener('click', function (e) { e.stopPropagation(); step(1); });
    /* A click or tap anywhere but on the arrows closes it, the picture included. */
    dlg.addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    });
    dlg.addEventListener('close', function () {
      document.documentElement.classList.remove('lb-open');
      if (opener) opener.focus();
    });
  }

  function show(i) {
    at = (i + pics.length) % pics.length;
    var p = pics[at];
    img.src = big(p);
    img.alt = p.alt || '';
    cap.textContent = (p.alt || '') + (pics.length > 1 ? '  (' + (at + 1) + ' / ' + pics.length + ')' : '');
  }
  function step(d) { show(at + d); }

  function open(p) {
    if (!dlg) build();
    opener = p;
    show(pics.indexOf(p));
    document.documentElement.classList.add('lb-open');
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
  }

  pics.forEach(function (p) {
    p.classList.add('zoomable');
    p.tabIndex = 0;
    p.setAttribute('role', 'button');
    p.setAttribute('aria-label', 'Enlarge: ' + (p.alt || 'picture'));
    p.addEventListener('click', function () { open(p); });
    p.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(p); } });
  });
})();
