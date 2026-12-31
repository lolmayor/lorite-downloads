/* Point the Download buttons at the newest release's setup file. The links already work without this. */
if (window.fetch) fetch('https://api.github.com/repos/lolmayor/lorite-downloads/releases/latest')
  .then(function (r) { return r.ok ? r.json() : Promise.reject(); })
  .then(function (j) {
    var f = (j.assets || []).filter(function (x) { return /^Lorite-Setup-[0-9.]+\.exe$/.test(x.name); })[0];
    var at = 'https://github.com/lolmayor/lorite-downloads/releases/download/';
    if (f && f.browser_download_url.indexOf(at) === 0)
      [].forEach.call(document.querySelectorAll('.dl'), function (a) { a.href = f.browser_download_url; });
  })
  .catch(function () {});
