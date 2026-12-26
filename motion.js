'use strict';

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const spin = $('#spin');
const model = $('.model');
const angle = $('#angle');
const sheets = [0, 1, 2].map(n => 'media/knight-' + n + '.webp');
let frame = 0;
let drag = null;

function setupSheets() {
  for (const url of sheets.slice(1)) {
    const image = new Image();
    image.src = url;
  }
}
function rotate(target) {
  frame = (target % 24 + 24) % 24;
  const x = frame % 4;
  const y = Math.floor(frame % 8 / 4);
  model.style.backgroundImage = 'url(' + sheets[Math.floor(frame / 8)] + ')';
  model.style.backgroundPosition = (x * 100 / 3) + '% ' + y * 100 + '%';
  const degrees = (60 + frame * 15) % 360;
  $('#azimuth').textContent = String(degrees).padStart(3, '0') + '°';
  if (!drag) angle.textContent = degrees + ' degrees';
}
spin.tabIndex = 0;
spin.setAttribute('aria-label','Knight turntable. Drag or use the left and right arrow keys. Home resets the view.');
spin.addEventListener('keydown', e => {
  if (!['ArrowLeft', 'ArrowRight', 'Home'].includes(e.key)) return;
  e.preventDefault();
  rotate(e.key === 'Home' ? 0 : frame + (e.key === 'ArrowLeft' ? -1 : 1));
});
spin.addEventListener('pointerdown', e => {
  if (e.button !== 0 || !e.isPrimary) return;
  spin.setPointerCapture(e.pointerId);
  drag = { start:e.clientX, frame, id:e.pointerId, step:spin.clientWidth / 21 };
});
spin.addEventListener('pointermove', e => {
  if (e.pointerId === drag?.id) rotate(drag.frame + Math.round((e.clientX - drag.start) / drag.step));
});
spin.addEventListener('lostpointercapture', e => {
  if (e.pointerId === drag?.id) {
    drag = null;
    rotate(frame);
  }
});
$$('[data-turn]').forEach(button => button.addEventListener('click', () => rotate(frame + Number(button.dataset.turn))));
$('#reset').addEventListener('click', () => rotate(0));
window.addEventListener('load', setupSheets, {once:true});

const studies = $$('.experiment');
const switches = $$('[data-study]');
const panels = new Map(studies.map(panel => [panel.id,panel]));
let active;
function select(id) {
  if (!panels.has(id)) return;
  active = panels.get(id);
  for (const panel of studies) {
    panel.hidden = panel !== active;
    if (panel.hidden) panel.querySelector('video').pause();
  }
  for (const button of switches) button.setAttribute('aria-pressed',String(button.dataset.study === id));
}
function play(video, time) {
  if (video.error) return;
  if (Number.isFinite(time)) video.currentTime = time;
  video.play().catch(() => { video.controls = true; });
}
for (const panel of studies) {
  const video = panel.querySelector('video');
  const player = panel.querySelector('.player');
  const start = panel.querySelector('.start');
  const cues = [...panel.querySelectorAll('[data-at]')];
  function fallback() {
    if (player.classList.contains('failed')) return;
    player.classList.add('failed');
    const link = document.createElement('a');
    link.href = video.src;
    link.textContent = 'Open the recording directly';
    player.append(link);
  }
  video.addEventListener('error', fallback);
  if (video.error) fallback();
  start.addEventListener('click', () => {
    play(video);
    video.focus({preventScroll:true});
  });
  video.addEventListener('play', () => {
    player.classList.add('started');
    for (const other of $$('video')) if (other !== video) other.pause();
  });
  video.addEventListener('ended', () => {
    player.classList.remove('started');
    cues.forEach(cue => cue.classList.remove('current'));
  });
  video.addEventListener('timeupdate', () => {
    cues.forEach((cue, i) => {
      const t = video.currentTime;
      const here = !video.ended && t >= Number(cue.dataset.at) && (!cues[i+1] || t < Number(cues[i+1].dataset.at));
      cue.classList.toggle('current',here);
    });
  });
  for (const cue of cues) cue.addEventListener('click', e => {
    e.preventDefault();
    play(video, Number(cue.dataset.at));
    if (player.getBoundingClientRect().top < 0) player.scrollIntoView({block:'center'});
  });
}
for (const button of switches) {
  button.setAttribute('aria-controls',button.dataset.study);
  button.addEventListener('click', () => {
    select(button.dataset.study);
    if (location.protocol !== 'file:') history.replaceState(null, '', '#' + active.id);
  });
}
$('#watch').addEventListener('click', () => play(active.querySelector('video')));
function handleHash(){
  const target = location.hash.slice(1);
  if (!panels.has(target)) return;
  select(target);
  $('#studies').scrollIntoView({behavior:'instant'});
}
select('ferry');
document.documentElement.classList.add('ready');
handleHash();
window.addEventListener('hashchange',handleHash);
