(function () {
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches || !!(navigator.connection && navigator.connection.saveData);
  var video = document.querySelector('.screen video'), screen = document.querySelector('.screen');
  var key = document.querySelector('.key'), saved = document.querySelector('.saved'), tl = document.querySelector('.tl');
  var btn = document.querySelector('.pause'), off = false, seen = true, hide, auto;

  // sound bars for the editor's sound layer (same shape every visit)
  var svg = document.querySelector('.l-sound svg');
  for (var i = 0; i < 100; i++) {
    var h = 10 + Math.abs(Math.sin(i * 1.7) * Math.sin(i * 0.23)) * 160;
    var r = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    r.setAttribute('x', i * 6 + 1); r.setAttribute('width', 3);
    r.setAttribute('y', 90 - h / 2); r.setAttribute('height', h);
    svg.appendChild(r);
  }

  function save() {
    key.classList.add('down'); saved.classList.add('on');
    setTimeout(function () { key.classList.remove('down'); }, 220);
    clearTimeout(hide); hide = setTimeout(function () { saved.classList.remove('on'); }, 2400);
  }
  key.addEventListener('click', function () { clearTimeout(auto); save(); });
  addEventListener('keydown', function (e) { if (e.key === 'F8' && seen && !e.repeat) { e.preventDefault(); clearTimeout(auto); save(); } });

  if (calm) return; // everything stays flat and still

  function play() {
    if (off || !seen || document.hidden) return video.pause();
    if (!video.getAttribute('src')) video.src = video.getAttribute('data-src');
    var p = video.play(); if (p) p.catch(function () {});
  }
  if (window.IntersectionObserver) {
    new IntersectionObserver(function (e) { seen = e[0].isIntersecting; play(); }).observe(screen);
    new IntersectionObserver(function (e) { tl.classList.toggle('run', e[0].isIntersecting); }, { threshold: .3 }).observe(tl);
  }
  document.addEventListener('visibilitychange', play);
  btn.hidden = false;
  btn.onclick = function () {
    off = !off; btn.textContent = off ? 'Play motion' : 'Pause motion';
    document.body.classList.toggle('off', off); clearTimeout(auto); play();
  };
  auto = setTimeout(save, 1800);
  play();

  // --p goes 0 to 1 as each scene moves through the window
  var win = document.querySelector('.win'), edit = document.querySelector('.edit'), layers = document.querySelector('.layers');
  function clamp(x) { return Math.min(1, Math.max(0, x)); }
  function set(el, p) { el.style.setProperty('--p', p.toFixed(3)); }
  function draw() {
    var vh = innerHeight, e = edit.getBoundingClientRect();
    set(screen, clamp(scrollY / (vh * 0.6)));
    set(win, clamp((vh - win.getBoundingClientRect().top) / (vh * 0.9)));
    set(layers, innerWidth > 800 ? clamp(.5 + .5 * -e.top / ((e.height - vh) * .65))
                                 : clamp((vh - layers.getBoundingClientRect().top) / (vh * 0.7)));
  }
  addEventListener('scroll', draw, { passive: true });
  addEventListener('resize', draw);
  draw();
})();
