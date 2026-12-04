// Sentence player: highlight the sentence being spoken, tap a sentence to jump to it,
// loop one sentence, change speed, hide the Chinese (page text and video subtitles).
(() => {
  const video = document.querySelector('video');
  const rows = [...document.querySelectorAll('.cue')];
  if (!video || !rows.length) return;
  const cues = rows.map((el) => ({ el, start: +el.dataset.start, end: +el.dataset.end }));
  const loopBtn = document.getElementById('loop');
  const zhBtn = document.getElementById('zh');
  let now = -1;
  let looping = false;

  const at = (t) => cues.findIndex((c, i) => t >= c.start && t < (cues[i + 1] ? cues[i + 1].start : Infinity));

  function show(i) {
    if (i === now) return;
    if (now >= 0) cues[now].el.classList.remove('now');
    now = i;
    if (i < 0) return;
    cues[i].el.classList.add('now');
    const r = cues[i].el.getBoundingClientRect();
    if (!video.paused && (r.top < 0 || r.bottom > innerHeight)) cues[i].el.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }

  video.addEventListener('timeupdate', () => {
    const t = video.currentTime;
    if (looping && now >= 0 && t >= cues[now].end) { video.currentTime = cues[now].start; return; }
    show(at(t));
  });

  rows.forEach((el, i) => el.addEventListener('click', () => {
    video.currentTime = cues[i].start;
    show(i);
    video.play().catch(() => {});
  }));

  loopBtn.addEventListener('click', () => {
    looping = !looping;
    loopBtn.setAttribute('aria-pressed', String(looping));
    if (looping && now < 0) show(Math.max(0, at(video.currentTime)));
  });

  document.querySelectorAll('[data-rate]').forEach((b) => b.addEventListener('click', () => {
    video.playbackRate = +b.dataset.rate;
    document.querySelectorAll('[data-rate]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  }));

  function setZh(on) {
    document.body.classList.toggle('no-zh', !on);
    zhBtn.setAttribute('aria-pressed', String(on));
    for (const tr of video.textTracks) tr.mode = (tr.language === 'zh') === on ? 'showing' : 'disabled';
  }
  zhBtn.addEventListener('click', () => setZh(zhBtn.getAttribute('aria-pressed') !== 'true'));
})();
