(function () {
  // The clips in the demo: name.mp4 and name.jpg in media/. REEL is the one at the top of the page.
  var REEL = { file: 'reel' };
  var CLIPS = [
    { file: 'val1', title: '4K', game: 'Valorant', when: '2026-12-29 21-40-00', secs: 8 },
    { file: 'ace', title: 'Ace', game: 'Valorant', when: '2026-12-30 19-05-12', secs: 12, cut: 46 },
    { file: 'round', title: 'Round won', game: 'Valorant', when: '2026-12-30 18-22-40', secs: 45 },
    { file: 'round', title: 'Round won', game: 'Valorant', when: '2026-12-30 18-30-00', secs: 45, where: 'edited', edited: true },
    { file: 'round-short', title: 'Round won - edited', game: 'Valorant', when: '2026-12-30 18-22-40', secs: 16, where: 'edited', edited: true },
    { file: 'csgo', title: 'No scope', game: 'CS:GO', when: '2026-12-29 17-12-44', secs: 4 },
    { file: 'fort', title: 'Flying truck', game: 'Fortnite', when: '2026-12-29 20-15-31', secs: 5, where: 'trash' },
    { file: 'val2', title: 'Stupid play', game: 'Valorant', when: '2026-12-29 16-05-10', secs: 4, where: 'trash' }
  ];
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches || !!(navigator.connection && navigator.connection.saveData);
  var still = calm; // true: nothing starts playing by itself
  function $(s, root) { return (root || document).querySelector(s); }
  function $$(s) { return [].slice.call(document.querySelectorAll(s)); }
  function make(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function src(c) { return 'media/' + c.file + '.mp4'; }
  function pic(c) { return window.CDN + 'media/' + c.file + '.jpg'; }
  /* a picture set from here that doesn't show an error by itself: try it, and use this site's copy if it fails */
  function far(file, use) { var i = new Image(); i.onload = function () { use(i.src); }; i.onerror = function () { i.onerror = null; i.src = file; }; i.src = window.CDN + file; }
  function name(c) { return c.title; }
  function time(s) { s = Math.round(s); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function play(v) { var p = v.play(); if (p) p.catch(function () {}); }

  var key = 'F8', seconds = 60, sounds = true;
  var clips = CLIPS.map(function (c) { return { file: c.file, title: c.title, game: c.game, when: c.when, secs: c.secs, cut: c.cut, edited: c.edited, where: c.where || 'clips' }; });
  var tab = 'clips', chosen; // show() picks the first one

  /* the chime is made here, and only a click or the save key plays it */
  var ac, last = 0;
  function chime() {
    var A = window.AudioContext || window.webkitAudioContext; if (!A || !sounds) return;
    ac = ac || new A(); if (ac.state === 'suspended') ac.resume();
    [880, 1318.5].forEach(function (f, i) {
      var o = ac.createOscillator(), g = ac.createGain(), at = ac.currentTime + i * 0.11;
      o.frequency.value = f; g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(0.18, at + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.7);
      o.connect(g); g.connect(ac.destination); o.start(at); o.stop(at + 0.75);
    });
  }

  /* top of the page: the game, the last minute and the key */
  var game = $('.game'), video = $('.game video'), ago = $('.ago'), toast = $('.toast');
  var strip = $('.strip'), cursor = $('.cursor'), f8 = $('.f8');
  var seen = true, back = 0, hide;

  /* The hosting sends whole files even when a part is asked for, and a browser can't skip in those.
     So a video is fetched once and played from memory. */
  var got = {};
  function whole(file, done, part) {
    function get(from) { return fetch(from).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      var total = +r.headers.get('content-length'), n = 0, bits = [];
      if (!part || !total || !r.body) return r.blob();
      var from = r.body.getReader();
      return from.read().then(function more(x) {
        if (x.done) return new Blob(bits, { type: 'video/mp4' });
        bits.push(x.value); n += x.value.length; part(Math.min(99, Math.round(n / total * 100)));
        return from.read().then(more);
      });
    }); }
    got[file] = got[file] || get(window.CDN + file).catch(function () { return get(file); }).then(function (b) { return URL.createObjectURL(b); });
    got[file].then(done, function () { delete got[file]; done(file); }); // if that fails, play it the plain way
  }
  function load(v, file, then) {
    v.setAttribute('data-file', file);
    v.preload = 'auto';
    whole(file, function (url) {
      if (v.getAttribute('data-file') !== file) return; // another clip was picked meanwhile
      if (v.getAttribute('src') !== url) v.src = url;
      if (then) then();
    });
  }
  far('media/' + REEL.file + '.jpg', function (u) { video.poster = u; });
  far('media/strip.jpg', function (u) { $('.strip').style.backgroundImage = 'url("' + u + '")'; });
  far('media/how.jpg', function (u) { $('.how').poster = u; });

  function run() {
    function off() { return still || !seen || document.hidden || back; }
    if (off()) return video.pause();
    load(video, src(REEL), function () { if (!off()) play(video); });
  }
  function look(s) { // s = seconds before now
    back = Math.min(60, Math.max(0, Math.round(s)));
    cursor.style.left = (100 - back / 60 * 100) + '%';
    ago.textContent = back ? back + ' s ago' : '';
    strip.setAttribute('aria-valuenow', back);
    strip.setAttribute('aria-valuetext', back ? back + ' seconds ago' : 'now');
    if (!back) return run();
    load(video, src(REEL));
    video.pause();
    if (video.duration) video.currentTime = (1 - back / 60) * (video.duration - 0.05);
  }
  video.addEventListener('loadedmetadata', function () { if (back) look(back); });
  function at(e) { var r = strip.getBoundingClientRect(); look((1 - (e.clientX - r.left) / r.width) * 60); }
  strip.addEventListener('pointermove', at);
  strip.addEventListener('pointerdown', at);
  strip.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse' && document.activeElement !== strip) look(0); });
  strip.addEventListener('pointercancel', function () { look(0); });
  strip.addEventListener('blur', function () { look(0); });
  strip.addEventListener('keydown', function (e) {
    var to = { ArrowLeft: back + 5, ArrowDown: back + 5, ArrowRight: back - 5, ArrowUp: back - 5, Home: 60, End: 0 }[e.key];
    if (to !== undefined) { e.preventDefault(); look(to); }
  });

  function save() {
    if (Date.now() - last < 700) return; last = Date.now(); // one press, one clip
    var d = new Date();
    function two(n) { return ('0' + n).slice(-2); }
    var c = { file: CLIPS[0].file, title: 'New clip', game: CLIPS[0].game, secs: seconds, where: 'clips',
      when: d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()) + ' ' + two(d.getHours()) + '-' + two(d.getMinutes()) + '-' + two(d.getSeconds()) };
    clips.unshift(c);
    var editing = !edit.hidden;
    if (!editing) { chosen = c; tab = 'clips'; query.value = ''; pick.value = ''; order.value = 'new'; show(); }
    chime();
    pop(c.game, true); f8.classList.add('down');
    status.textContent = 'Saved ' + name(c) + (editing ? '. Your edit is still open.' : '. It is first in the list.');
    setTimeout(function () { f8.classList.remove('down'); }, 180);
  }
  function pop(where, said) { // the app's "Clip saved" pop-up; only a save of your own is read out
    toast.setAttribute('aria-live', said ? 'polite' : 'off');
    $('b', toast).textContent = 'Clip saved'; $('span', toast).textContent = where;
    toast.classList.add('on'); clearTimeout(hide); hide = setTimeout(function () { toast.classList.remove('on'); }, 2400);
  }
  var BEST = 5, before = 0; // seconds into the reel where the round is won
  video.addEventListener('timeupdate', function () {
    var t = video.currentTime;
    if (!back && !video.paused && before < BEST && t >= BEST) pop('Valorant', false);
    before = t;
  });
  function once(e) { if (e.repeat && e.key === 'Enter') e.preventDefault(); }
  f8.addEventListener('keydown', once); $('.save').addEventListener('keydown', once);
  f8.addEventListener('click', save);
  game.addEventListener('click', save);

  /* the copy of the clips window */
  var win = $('.win'), wall = $('.wall'), side = $('.side'), status = $('.status');
  var list = $('.v-list'), edit = $('.v-edit'), set = $('.v-set');
  var pick = $('.gamepick'), query = $('.search input'), order = $('.order');
  var winSeen = false;

  pick.appendChild(make('option', '', 'All games')).value = '';
  clips.forEach(function (c, i) { if (!clips.slice(0, i).some(function (d) { return d.game === c.game; })) pick.appendChild(make('option', '', c.game)); });

  function shown() {
    var q = query.value.trim().toLowerCase();
    var out = clips.filter(function (c) {
      return c.where === tab && (!pick.value || c.game === pick.value) && (!q || (name(c) + ' ' + c.game).toLowerCase().indexOf(q) >= 0);
    });
    out.sort(function (a, b) {
      if (order.value === 'name') return name(a).localeCompare(name(b));
      return (a.when < b.when ? 1 : a.when > b.when ? -1 : 0) * (order.value === 'old' ? -1 : 1);
    });
    return out;
  }
  /* a highlight that slides to the chosen button */
  function glide(box) {
    var b = box && box.querySelector('[aria-pressed=true]');
    if (!b || !b.offsetWidth) return; // hidden: nothing to measure
    [['--x', b.offsetLeft], ['--y', b.offsetTop], ['--w', b.offsetWidth], ['--h', b.offsetHeight]].forEach(function (v) { box.style.setProperty(v[0], v[1] + 'px'); });
    box.classList.add('glides'); // after the numbers, so nothing slides in on first sight
  }
  function glides() { glide($('.tabs')); glide($('.zooms')); }
  addEventListener('resize', glides);
  if (document.fonts) document.fonts.ready.then(glides);
  function enter(view) { view.classList.remove('enter'); void view.offsetWidth; view.classList.add('enter'); } // a page that fades and rises in

  /* A card that plays or is pointed at: its video, a bar along the foot and "where / how long". */
  var thrifty = !!(navigator.connection && navigator.connection.saveData);
  function card(t, c) {
    var v = $('video', t);
    if (v) return v;
    v = make('video'); v.muted = v.loop = true; v.setAttribute('playsinline', '');
    var bar = make('em', 'pbar'), fill = make('i'), len = $('span i', t);
    bar.appendChild(fill); t.appendChild(v); t.appendChild(bar);
    var k = c.kept || { a: 0, b: 100, speed: 1 }; // a saved copy shows only what was kept, at its speed
    v.defaultPlaybackRate = v.playbackRate = k.speed;
    v.from = function () { return k.a / 100 * v.duration; };
    v.span = function () { return (k.b - k.a) / 100 * v.duration; };
    v.mark = function () {
      if (!v.duration) return;
      var at = Math.max(0, v.currentTime - v.from()), all = v.span() / k.speed;
      fill.style.width = Math.min(1, at / v.span()) * 100 + '%';
      len.textContent = time(Math.min(all, at / k.speed)) + ' / ' + time(all);
    };
    v.addEventListener('loadedmetadata', function () { v.currentTime = v.from(); });
    v.addEventListener('timeupdate', function () {
      if (!v.paused && (v.currentTime >= v.from() + v.span() || v.currentTime < v.from() - 0.1)) v.currentTime = v.from();
      v.mark();
    });
    v.done = function () { v.remove(); bar.remove(); len.textContent = time(c.secs); };
    load(v, src(c));
    return v;
  }
  function preview() { // only the chosen tile moves by itself
    $$('.tile video').forEach(function (v) { v.done(); });
    var t = $('.tile[aria-current=true]');
    if (!t || still || !winSeen || list.hidden || document.hidden) return;
    var v = card(t, chosen);
    v.autoplay = true; play(v);
  }
  /* the mouse over a card goes through the clip, with a line where you are */
  function scrub(t, c) {
    var line, wait, f = 0;
    function go() {
      var v = $('video', t);
      if (!v || !v.duration) return;
      v.currentTime = v.from() + f * (v.span() - 0.05); v.mark();
    }
    t.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch' || thrifty) return;
      var r = t.getBoundingClientRect();
      f = Math.min(1, Math.max(0, (e.clientX - r.left - 2) / (r.width - 4)));
      if (!line) {
        line = make('u', 'at'); t.appendChild(line);
        wait = setTimeout(function () {
          var v = card(t, c); v.autoplay = false; v.pause();
          v.addEventListener('loadeddata', function () { v.pause(); go(); });
          go();
        }, 120);
      }
      line.style.left = f * 100 + '%';
      go();
    });
    t.addEventListener('pointerleave', function () {
      if (!line) return;
      clearTimeout(wait); line.remove(); line = null;
      var v = $('video', t); if (v) v.done();
      if (t.getAttribute('aria-current') === 'true') preview();
    });
  }
  function show() {
    $$('.tabs button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-tab') === tab)); });
    glide($('.tabs'));
    list.hidden = tab === 'settings'; set.hidden = tab !== 'settings'; edit.hidden = true;
    stop();
    $('video', edit).pause();
    if (tab === 'settings') return;
    var all = shown();
    if (all.indexOf(chosen) < 0) chosen = all[0];
    wall.textContent = '';
    wall.appendChild(make('p', 'day', (tab === 'trash' ? 'In the Trash' : tab === 'edited' ? 'Your edits' : 'Your clips') + ', ' + all.length));
    if (!all.length) {
      var why = query.value || pick.value ? 'No clips match. Clear the search or pick All games.'
        : tab === 'edited' ? 'Nothing here yet. Open a clip, press Edit clip, then Save as new copy.'
        : tab === 'trash' ? 'The Trash is empty.' : 'No clips yet. Press ' + key + ' to save one.';
      wall.appendChild(make('p', 'none', why));
    }
    all.forEach(function (c) {
      var t = make('button', 'tile'); t.type = 'button'; t.setAttribute('aria-current', String(c === chosen));
      t.setAttribute('aria-label', name(c) + ', ' + time(c.secs));
      var i = make('img'); i.src = pic(c); i.alt = ''; i.loading = 'lazy'; t.appendChild(i);
      var s = make('span'); s.appendChild(make('b', '', name(c))); s.appendChild(make('i', '', time(c.secs))); t.appendChild(s);
      t.addEventListener('click', function () { chosen = c; status.textContent = ''; show(); var n = $('.tile[aria-current=true]'); if (n) n.focus({ preventScroll: true }); });
      scrub(t, c);
      wall.appendChild(t);
    });
    side.hidden = !chosen;
    if (chosen) {
      $('img', side).src = pic(chosen);
      $('h3', side).textContent = name(chosen);
      $('.meta', side).textContent = chosen.game + ', ' + time(chosen.secs);
      $$('.side [data-act]').forEach(function (b) {
        var a = b.getAttribute('data-act');
        b.hidden = tab === 'trash' ? a !== 'restore' : a === 'restore';
      });
    }
    preview();
  }

  function home() { var t = $('.tile[aria-current=true]') || $('.tabs [aria-pressed=true]'); t.focus({ preventScroll: true }); }
  $('.tabs').addEventListener('click', function (e) {
    var t = e.target.getAttribute('data-tab'); if (!t) return;
    var other = t !== tab || !edit.hidden;
    tab = t; status.textContent = ''; show();
    if (other) enter(tab === 'settings' ? set : list);
  });
  $('.save').addEventListener('click', save);
  pick.addEventListener('change', show); order.addEventListener('change', show); query.addEventListener('input', show);

  side.addEventListener('click', function (e) {
    var a = e.target.getAttribute('data-act'); if (!a || !chosen) return;
    if (a === 'edit') return open();
    if (a === 'share') status.textContent = 'In the app, Share makes a link or opens YouTube. This demo uploads nothing.';
    if (a === 'discord') status.textContent = 'In the app, this copies a version under 20 MB that you can paste into Discord.';
    if (a === 'delete') { chosen.where = 'trash'; status.textContent = 'Moved to the Trash. Open Trash to put it back.'; show(); }
    if (a === 'restore') { chosen.where = chosen.edited ? 'edited' : 'clips'; status.textContent = 'Put back.'; show(); home(); }
  });

  /* editing */
  var ev = $('video', edit), frame = $('.frame'), words = $('.words'), text = $('.text');
  var from = $('.in'), to = $('.out'), zoom = 1, speed = 1;
  var seek0 = $('.seek'), clock = $('.clock'), pp = $('.pp'), mark = $('.frame .at');
  var held = false, dragging = false, was = 0, sliding;
  function part() { return { a: from.value / 100, b: to.value / 100 }; }
  function labels() { var all = chosen.full || chosen.secs; $('.from').textContent = time(part().a * all); $('.to').textContent = time(part().b * all); }
  function seek(f) { if (ev.duration) { was = f; ev.currentTime = f * (ev.duration - 0.05); } }
  function stop() { cancelAnimationFrame(sliding); sliding = 0; } // the start handle stops moving by itself
  function moving() { return !still && !held && !edit.hidden && winSeen && !document.hidden; }
  function tick() { // the bar and the clock follow the video
    if (ev.duration) {
      var f = ev.currentTime / ev.duration;
      if (!dragging) seek0.value = Math.round(f * 1000);
      seek0.style.setProperty('--p', seek0.value / 10 + '%');
      clock.textContent = time(ev.currentTime) + ' / ' + time(ev.duration);
      seek0.setAttribute('aria-valuetext', clock.textContent);
    }
    pp.classList.toggle('on', !ev.paused);
    pp.setAttribute('aria-label', ev.paused ? 'Play' : 'Pause');
    if (!edit.hidden && !ev.paused) requestAnimationFrame(tick);
  }
  ['play', 'pause', 'seeked', 'loadedmetadata'].forEach(function (n) { ev.addEventListener(n, tick); });
  pp.addEventListener('click', function () { held = !ev.paused; if (held) ev.pause(); else play(ev); });
  var resume = false;
  function drop() { if (!dragging) return; dragging = false; mark.hidden = true; if (resume) play(ev); }
  seek0.addEventListener('pointerdown', function () { dragging = true; resume = !ev.paused; ev.pause(); });
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  seek0.addEventListener('input', function () { seek(seek0.value / 1000); mark.style.left = seek0.value / 10 + '%'; tick(); });
  seek0.addEventListener('pointermove', function (e) { // the line on the picture shows where a press would go
    var r = seek0.getBoundingClientRect();
    mark.style.left = (dragging ? seek0.value / 10 : Math.min(100, Math.max(0, (e.clientX - r.left) / r.width * 100))) + '%';
    mark.hidden = false;
  });
  seek0.addEventListener('pointerleave', function () { if (!dragging) mark.hidden = true; });
  function speedTo(s) {
    speed = s; ev.defaultPlaybackRate = ev.playbackRate = s;
    $$('.speeds button').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-s') === s)); });
  }
  $('.speeds').addEventListener('click', function (e) { var s = e.target.getAttribute('data-s'); if (s) speedTo(+s); });
  function shorten(at) { // the demo of cutting: the start slides to where the good part begins
    var t0;
    function step(now) {
      t0 = t0 || now;
      var k = Math.min(1, (now - t0) / 1100);
      from.value = Math.round(at * k * (2 - k)); labels(); seek(part().a);
      if (k < 1) sliding = requestAnimationFrame(step);
      else status.textContent = 'Shortened. Press Save as new copy to keep it.';
    }
    if (still) { from.value = at; labels(); seek(part().a); status.textContent = 'Shortened. Press Save as new copy to keep it.'; return; }
    status.textContent = 'Watch the start move: this cuts the clip down to its best part.';
    sliding = requestAnimationFrame(function () { setTimeout(function () { if (sliding) sliding = requestAnimationFrame(step); }, 700); });
  }
  function zoomTo(z) {
    zoom = z; ev.style.transform = 'scale(' + z + ')';
    $$('.zooms button').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-z') === z)); });
    glide($('.zooms'));
  }
  function toggle(b, on) { b.setAttribute('aria-pressed', String(on)); }
  function open() {
    list.hidden = true; edit.hidden = false; preview(); enter(edit);
    var k = chosen.kept || { a: 0, b: 100, words: '', zoom: 1 };
    from.value = k.a; to.value = k.b; text.value = words.textContent = k.words; zoomTo(k.zoom);
    frame.classList.toggle('tall', !!k.tall); toggle($('.tall'), !!k.tall); toggle($('.mute'), !!k.mute);
    stop(); speedTo(k.speed || 1); held = false; was = 0; seek0.value = 0; seek0.style.setProperty('--p', '0%'); clock.textContent = '0:00 / ' + time(chosen.full || chosen.secs); mark.hidden = true; tick();
    var now = chosen; far('media/' + now.file + '.jpg', function (u) { if (chosen === now) ev.poster = u; }); ev.removeAttribute('src'); ev.load(); load(ev, src(chosen), function () { if (moving()) play(ev); });
    labels(); status.textContent = 'Editing ' + name(chosen); text.focus({ preventScroll: true });
    if (chosen.cut && !chosen.kept) shorten(chosen.cut);
  }
  ev.addEventListener('loadedmetadata', function () { seek(part().a); });
  from.addEventListener('input', function () { stop(); if (+from.value > to.value - 5) from.value = to.value - 5; labels(); seek(part().a); });
  to.addEventListener('input', function () { stop(); if (+to.value < +from.value + 5) to.value = +from.value + 5; labels(); seek(part().b); });
  ev.addEventListener('timeupdate', function () { // play only the part that is kept
    if (!ev.duration || ev.paused) return;
    var f = ev.currentTime / ev.duration, p = part();
    // back to the start at the end of the kept part, but leave a place you jumped to alone
    if ((was <= p.b && f > p.b) || (f < was - 0.5 && f < p.a)) seek(p.a); else was = f;
  });
  text.addEventListener('input', function () { words.textContent = text.value; });
  $('.zooms').addEventListener('click', function (e) { var z = e.target.getAttribute('data-z'); if (z) zoomTo(+z); });
  $('.tall').addEventListener('click', function () { toggle(this, frame.classList.toggle('tall')); });
  $('.mute').addEventListener('click', function () { toggle(this, this.getAttribute('aria-pressed') !== 'true'); status.textContent = this.getAttribute('aria-pressed') === 'true' ? 'The copy will have no sound.' : 'The copy keeps its sound.'; });
  $('.back').addEventListener('click', function () { status.textContent = ''; show(); home(); });
  $('.keep').addEventListener('click', function () {
    var p = part();
    var c = { file: chosen.file, title: chosen.title + ' - edited', game: chosen.game, when: chosen.when, secs: Math.max(1, (p.b - p.a) * (chosen.full || chosen.secs) / speed), full: chosen.full || chosen.secs, where: 'edited', edited: true,
      kept: { a: +from.value, b: +to.value, words: text.value, zoom: zoom, speed: speed, tall: frame.classList.contains('tall'), mute: $('.mute').getAttribute('aria-pressed') === 'true' } };
    clips.unshift(c); chosen = c; tab = 'edited'; query.value = ''; pick.value = '';
    stop(); show(); home(); status.textContent = 'Saved as a new copy. The first clip is unchanged.';
  });

  /* settings */
  $('.len').addEventListener('change', function () { seconds = +this.value; status.textContent = 'New clips will be ' + time(seconds) + ' long.'; });
  $('.savekey').addEventListener('change', function () {
    key = this.value; $$('.keyname').forEach(function (e) { e.textContent = key; });
    status.textContent = 'The save key is now ' + key + '.';
  });
  $('.chimes').addEventListener('change', function () { sounds = this.checked; });
  addEventListener('keydown', function (e) {
    if (e.key === key && (seen || winSeen) && !e.repeat) { e.preventDefault(); save(); }
  });

  /* clip size: (quality + sound) x seconds */
  var LEN = [10, 30, 60, 120, 180, 300], Q = [2, 5, 8, 10, 15, 20, 25, 30, 40, 50];
  var sl = $('.s-len'), sq = $('.s-q');
  function size() {
    var s = LEN[sl.value], q = Q[sq.value], mb = (q + 0.2) * s / 8, most = (50.2 * 300) / 8;
    var said = s < 60 ? s + ' seconds' : s === 60 ? '1 minute' : s / 60 + ' minutes';
    $('.o-len').textContent = said; $('.o-q').textContent = q + ' Mbit';
    sl.setAttribute('aria-valuetext', said); sq.setAttribute('aria-valuetext', q + ' Mbit');
    $('.mb').textContent = 'about ' + (mb >= 1000 ? (mb / 1000).toFixed(1) + ' GB' : Math.round(mb) + ' MB');
    // square root, so that a short clip still shows as a bar
    $('.m-clip').style.width = Math.sqrt(mb / most) * 100 + '%';
    $('.m-copy').style.width = Math.sqrt(Math.min(mb, 20) / most) * 100 + '%';
  }
  sl.addEventListener('input', size); sq.addEventListener('input', size); size();

  /* the how-to video is big, so it is only fetched when someone presses play */
  var how = $('.how'), howSaid = $('.how-load'), howState = 0, howSeen = true;
  var HOW = how.getAttribute('src');
  how.addEventListener('play', function () {
    if (howState === 2) return;
    how.pause();
    if (howState) return;
    how.removeAttribute('src'); how.load(); // stop the plain download, or it is fetched twice
    howState = 1; howSaid.textContent = 'Loading the video...';
    whole(HOW, function (url) {
      howState = 2; howSaid.textContent = '';
      how.src = url;
      if (howSeen && !document.hidden) play(how);
    }, function (n) { howSaid.textContent = 'Loading the video, ' + n + '%'; });
  });

  /* nothing keeps playing off screen */
  if (window.IntersectionObserver) {
    new IntersectionObserver(function (e) { seen = e[0].isIntersecting; run(); }).observe($('.hero'));
    new IntersectionObserver(function (e) {
      winSeen = e[0].isIntersecting; preview();
      if (!winSeen) ev.pause(); else if (moving()) play(ev);
    }).observe(win);
    new IntersectionObserver(function (e) { howSeen = e[0].isIntersecting; if (!howSeen) how.pause(); }).observe(how);
  }
  document.addEventListener('visibilitychange', function () {
    run(); preview(); if (document.hidden) ev.pause(); else if (moving()) play(ev);
  });
  var pause = $('.pause');
  if (!calm) pause.hidden = false;
  pause.addEventListener('click', function () {
    still = !still; pause.textContent = still ? 'Play motion' : 'Pause motion';
    run(); preview(); if (still) ev.pause(); else if (moving()) play(ev);
  });

  show(); run();
})();
