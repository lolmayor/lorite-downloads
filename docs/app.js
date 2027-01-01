/* Point the Download buttons at the newest release's setup file. The links already work without this. */
// A phone or tablet can't run the Windows setup: offer the page's address instead.
// An iPad says it is a Mac, so touch gives it away. A Windows PC with a touch screen keeps the download.
var ua = navigator.userAgent;
var handheld = /Android|iPhone|iPad|iPod|Windows Phone|OpenHarmony|Mobi/.test(ua) ||
  (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ||
  (/X11; (Linux|CrOS)/.test(ua) && navigator.maxTouchPoints > 1);
if (handheld) [].forEach.call(document.querySelectorAll('a.dl'), function (a) {
  var url = 'https://lorite.web.app/', nav = a.classList.contains('small'), said;
  function button(text, cls, tap) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = cls; b.textContent = text; b.onclick = tap;
    a.parentNode.insertBefore(b, a);
    return b;
  }
  function tell(text, label) {
    // The header button has no line of its own: say it there briefly, and in full in the line under the top buttons.
    (said || document.querySelector('p.pc')).textContent = text;
    if (!said) {
      label.textContent = text.indexOf('Link copied') === 0 ? 'Link copied' : 'Copy failed';
      setTimeout(function () { label.textContent = 'Send to PC'; }, 2500);
    }
  }
  function copy(b) {
    var no = function () { tell('Could not copy. On your PC, type lorite.web.app', b); };
    if (!navigator.clipboard) return no();
    navigator.clipboard.writeText(url).then(function () { tell('Link copied. Open it on your Windows PC.', b); }, no);
  }
  function send(b) {
    if (!navigator.share) return copy(b);
    navigator.share({ title: 'Lorite', url: url }).catch(function (e) { if (e.name !== 'AbortError') copy(b); });
  }
  if (nav) button('Send to PC', 'btn small', function () { send(this); });
  else {
    said = document.createElement('p');
    said.className = 'pc'; said.setAttribute('role', 'status'); said.textContent = 'Lorite is for Windows PCs.';
    var row = a.parentNode;
    row.classList.add('pcrow');
    if (navigator.share) button('Send link to my PC', 'btn', function () { send(this); });
    button('Copy link', navigator.share ? 'btn ghost' : 'btn', function () { copy(this); });
    row.parentNode.insertBefore(said, row.nextSibling);
  }
  a.parentNode.removeChild(a);
});
var step = handheld && document.querySelector('.get ol li');
if (step) step.textContent = 'On your Windows PC, open lorite.web.app and download';
if (window.fetch) fetch('https://api.github.com/repos/lolmayor/lorite-downloads/releases/latest')
  .then(function (r) { return r.ok ? r.json() : Promise.reject(); })
  .then(function (j) {
    var f = (j.assets || []).filter(function (x) { return /^Lorite-Setup-[0-9.]+\.exe$/.test(x.name); })[0];
    var at = 'https://github.com/lolmayor/lorite-downloads/releases/download/';
    if (f && f.browser_download_url.indexOf(at) === 0)
      [].forEach.call(document.querySelectorAll('.dl'), function (a) { a.href = f.browser_download_url; });
  })
  .catch(function () {});
