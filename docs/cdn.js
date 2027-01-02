/* Pictures, videos and fonts come from a free Cloudflare site, because this host's daily limit is small.
   If one fails, this site's own copy is used. */
window.CDN = 'https://lorite.pages.dev/';
addEventListener('error', function (e) {
  var t = e.target;
  if (t.tagName === 'IMG' && t.src.indexOf(window.CDN) === 0) t.src = t.src.slice(window.CDN.length);
}, true);
