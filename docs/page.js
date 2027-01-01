/* F8: the key goes down, the clip on it is saved to the shelf, and the next one starts. */
(function () {
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches || !!(navigator.connection && navigator.connection.saveData);
  var cap = document.querySelector('.cap'), screen = cap.querySelector('.screen'), video = screen.querySelector('video');
  var toast = cap.querySelector('.toast'), shelf = document.querySelector('.shelf'), key = document.querySelector('.row .on');
  var btn = document.querySelector('.pause'), clips = ['canyon', 'city', 'space'], at = 0, off = calm, seen = true, auto = true, hide, next;

  function play() {
    if (off || !seen || document.hidden) return video.pause();
    if (!video.getAttribute('src')) video.src = 'media/' + clips[at] + '.mp4';
    var p = video.play(); if (p) p.catch(function () {});
  }
  function save() {
    var pic = 'media/' + clips[at] + '.jpg';
    if (video.readyState > 1) {
      var c = document.createElement('canvas'); c.width = 320; c.height = 180;
      c.getContext('2d').drawImage(video, 0, 0, 320, 180); pic = c.toDataURL('image/jpeg', .75);
    }
    var li = document.createElement('li'), img = document.createElement('img');
    img.src = pic; img.alt = ''; li.appendChild(img); li.className = 'got';
    shelf.insertBefore(li, shelf.firstChild); shelf.removeChild(shelf.lastElementChild);
    cap.classList.add('down'); key.classList.add('down');
    setTimeout(function () { cap.classList.remove('down'); key.classList.remove('down'); }, 190);
    screen.classList.remove('shot'); void screen.offsetWidth; screen.classList.add('shot');
    toast.classList.add('on'); clearTimeout(hide); hide = setTimeout(function () { toast.classList.remove('on'); }, 1800);
    clearTimeout(next); next = setTimeout(function () {
      at = (at + 1) % clips.length;
      video.poster = 'media/' + clips[at] + '.jpg'; video.removeAttribute('src'); video.load(); play();
    }, 900);
  }
  function press() { auto = false; save(); }
  cap.onclick = press;
  document.addEventListener('keydown', function (e) { if (e.key === 'F8' && seen && !e.repeat) { e.preventDefault(); press(); } });
  setInterval(function () { if (auto && seen && !off && !document.hidden) save(); }, 4200);
  if (window.IntersectionObserver) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; play(); }, { threshold: .2 }).observe(cap);
  document.addEventListener('visibilitychange', play);
  if (!calm) {
    btn.hidden = false;
    btn.onclick = function () { off = !off; btn.setAttribute('aria-pressed', off); btn.textContent = off ? 'Play motion' : 'Pause motion'; play(); };
  }
  play();
})();
