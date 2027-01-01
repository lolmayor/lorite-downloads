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

  // the chime is made here, and only a click or the F8 key plays it
  var ac;
  var last = 0;
  function chime() {
    if (Date.now() - last < 150) return; last = Date.now();
    var A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    ac = ac || new A(); if (ac.state === 'suspended') ac.resume();
    [880, 1318.5].forEach(function (f, i) {
      var o = ac.createOscillator(), g = ac.createGain(), at = ac.currentTime + i * 0.11;
      o.frequency.value = f; g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(0.18, at + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.7);
      o.connect(g); g.connect(ac.destination); o.start(at); o.stop(at + 0.75);
    });
  }
  function pressed() { clearTimeout(auto); chime(); save(); }

  function save() {
    key.classList.add('down'); saved.classList.add('on');
    setTimeout(function () { key.classList.remove('down'); }, 220);
    clearTimeout(hide); hide = setTimeout(function () { saved.classList.remove('on'); }, 2400);
  }
  key.addEventListener('click', pressed);
  addEventListener('keydown', function (e) { if (e.key === 'F8' && seen && !e.repeat) { e.preventDefault(); pressed(); } });

  screen.addEventListener('click', pressed);

  // click a clip in the app window and it plays; click again and it stops
  var clips = [].slice.call(document.querySelectorAll('.clip'));
  function stop(c) {
    var v = c.querySelector('video'); if (v) v.remove();
    c.setAttribute('aria-pressed', 'false');
  }
  clips.forEach(function (c) {
    c.addEventListener('click', function () {
      if (c.querySelector('video')) return stop(c);
      clips.forEach(stop); // one at a time
      var v = document.createElement('video');
      v.muted = v.loop = v.autoplay = true; v.setAttribute('playsinline', ''); v.src = c.getAttribute('data-src');
      c.appendChild(v); c.setAttribute('aria-pressed', 'true');
      var p = v.play(); if (p) p.catch(function () {});
    });
  });

  // click the last minute and the clip opens under it
  var hit = document.querySelector('.hit'), player = document.querySelector('.player'), mine = player.querySelector('video');
  hit.addEventListener('click', function () {
    var show = player.hidden;
    hit.querySelector('.badge').textContent = show ? 'Close the clip' : 'Play the clip';
    player.hidden = !show; hit.setAttribute('aria-expanded', String(show));
    if (!show) return mine.pause();
    if (!mine.getAttribute('src')) mine.src = mine.getAttribute('data-src');
    var p = mine.play(); if (p) p.catch(function () {});
    player.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
  });

  // try the edits on the layers
  var words = document.querySelector('.l-words p'), zoom = document.querySelector('.l-zoom'), sound = document.querySelector('.l-sound');
  var said = ['NO WAY', 'CLUTCH', 'SO CLOSE', 'GG'], w = 0, z = 2;
  document.querySelector('.try').addEventListener('click', function (e) {
    var b = e.target, what = b.getAttribute('data-try');
    if (what === 'words') { w = (w + 1) % said.length; words.textContent = said[w]; }
    if (what === 'zoom') { z = z === 4 ? 1 : z * 2; zoom.setAttribute('data-zoom', z); b.textContent = 'Zoom: ' + z + 'x'; }
    if (what === 'sound') {
      var m = sound.classList.toggle('muted');
      b.setAttribute('aria-pressed', String(m)); b.textContent = m ? 'Sound off' : 'Mute sound';
    }
  });

  if (window.IntersectionObserver) { // nothing keeps playing off screen
    new IntersectionObserver(function (e) { seen = e[0].isIntersecting; if (!calm) play(); }).observe(screen);
    new IntersectionObserver(function (e) { if (!e[0].isIntersecting) clips.forEach(stop); }).observe(document.querySelector('.library'));
    new IntersectionObserver(function (e) { if (!e[0].isIntersecting) mine.pause(); }).observe(document.querySelector('.minute'));
  }

  if (calm) return; // everything stays flat and still

  function play() {
    if (off || !seen || document.hidden) return video.pause();
    if (!video.getAttribute('src')) video.src = video.getAttribute('data-src');
    var p = video.play(); if (p) p.catch(function () {});
  }
  if (window.IntersectionObserver) {
    new IntersectionObserver(function (e) { tl.classList.toggle('run', e[0].isIntersecting); }, { threshold: .3 }).observe(tl);
  }
  document.addEventListener('visibilitychange', play);
  btn.hidden = false;
  btn.onclick = function () {
    off = !off; if (off) clips.forEach(stop);
    btn.textContent = off ? 'Play motion' : 'Pause motion';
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
