import '@fontsource-variable/fredoka/index.css';
import '@fontsource-variable/dm-sans/index.css';
import './style.css';
import {
  createIcons,
  Download,
  Dices,
  Microscope,
  Rotate3d,
  Check,
  Minus,
  Plus,
  FlaskConical,
  X,
  CircleHelp,
} from 'lucide';
import { sprite, motifs, colors, names } from './pattern';
import { makeView } from './view';

const $ = <T extends HTMLElement = HTMLElement>(s: string) =>
  document.querySelector<T>(s)!;
const spec = { motif: 0, color: 0, chaos: 62, seed: 0 };
const logo = `<svg width="64" height="64" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.1" stroke-linecap="round" stroke-linejoin="round"><path d="M37 33 51 9M24 28 16 6"/><g fill="#ffce54"><circle cx="52" cy="8" r="4"/><circle cx="16" cy="6" r="4"/></g><circle cx="30" cy="36" r="22" fill="#ff5255"/><path d="M9 33Q26 18 42 18M9 41Q25 25 48 24M13 49Q30 31 52 31M27 37Q37 42 43 53M20 43Q29 47 35 57M36 33Q44 37 49 46M21 53Q25 55 27 58M44 52Q49 59 59 52"/></svg>`;
$('#app').innerHTML = `
<header><div class="brand">${logo}<div>Knit <em>Happens</em><small>Ugly Christmas Sweater Lab</small></div></div>
<div class="tools"><button id="help" aria-label="How it works"><i data-lucide="circle-help"></i></button><button id="save"><i data-lucide="download"></i>Save PNG</button></div></header>
<div class="workspace">
<section aria-label="3D sweater preview">
<div class="stage">
${Array.from({ length: 10 }, (_, i) => `<span class="snow s${i}" aria-hidden="true">${i % 3 === 0 ? '❄' : '✦'}</span>`).join('')}
<span id="loading" role="status">Knitting the sweater…</span><canvas aria-label="Drag to rotate the sweater or pan when zoomed in"></canvas>
<div id="bugs" hidden></div></div>
<div class="navigation"><div class="zoom"><button id="minus" aria-label="Zoom out"><i data-lucide="minus"></i></button><button id="reset" title="Reset view">1×</button><button id="plus" aria-label="Zoom in"><i data-lucide="plus"></i></button></div>
<button id="micro"><i data-lucide="microscope"></i><span>Microscope</span></button></div>
<div class="hint"><i data-lucide="rotate-3d"></i><span>Drag to rotate</span></div>
</section>
<aside>
<h1><i data-lucide="flask-conical"></i>Mutation controls</h1>
<div class="row"><b>Motif</b><span id="name"></span></div>
<div class="motifs">${motifs.map((m, i) => `<button title="${m}" aria-label="${m}"><img src="${sprite(i).toDataURL()}" alt=""></button>`).join('')}</div>
<div class="row"><b>Yarn color</b></div>
<div class="colors">${colors.map((c, i) => `<button style="background:${c}" aria-label="${names[i]}" title="${names[i]}"><i data-lucide="check"></i></button>`).join('')}</div>
<div class="row"><label for="chaos">Chaos level</label><output for="chaos"></output></div>
<input id="chaos" type="range" min="0" max="100">
<div class="scale"><span>Festive</span><span>Unhinged</span></div>
<button id="mutate"><i data-lucide="dices"></i>Mutate sweater</button>
</aside></div>
<dialog><button id="close" aria-label="Close"><i data-lucide="x"></i></button><h2>Inside the lab</h2><p>Pick a souvenir from Japan and a yarn color. Turn up the chaos to grow extra patterns, or hit <b>Mutate sweater</b> for a surprise.</p><p>Drag to spin the sweater. Use + to inspect individual fibers, or open the microscope and tap a wriggling microbe to change the motif, dye the wool or scramble the pattern.</p><p>Save PNG captures the current view with a transparent background.</p></dialog>`;
const bugs = $('#bugs');
const actions = ['Change yarn color', 'Change motif', 'Change chaos level'];
bugs.innerHTML = actions
  .map(
    (label, i) =>
      `<button title="${label}" aria-label="${label}" style="--i:${i}"><svg viewBox="0 0 80 70" fill="none" stroke="#142f3c" stroke-width="3.4" stroke-linecap="round"><path d="M16 40Q1 39 5 53T2 64M23 18l-3-7m16 4 2-9m12 13 6-7m9 17 8-2m-6 15 8 3m-17 7 3 8m-19-9-2 8m-12-9-4 6"/><rect x="12" y="15" rx="18" width="56" height="37" fill="${['#ffcc39', '#ff8aac', '#74edb5'][i]}"/><path d="M27 29v4m24-4v4M36 36q4 5 8 0"/><path stroke="white" d="M21 25l4-3"/></svg></button>`,
  )
  .join('');
createIcons({
  icons: {
    Download,
    Dices,
    Microscope,
    Rotate3d,
    Check,
    Minus,
    Plus,
    FlaskConical,
    X,
    CircleHelp,
  },
});
$('#help').onclick = () => $<HTMLDialogElement>('dialog').showModal();
$('#close').onclick = () => $<HTMLDialogElement>('dialog').close();
const slider = $<HTMLInputElement>('#chaos');
const levels = [1, 2, 4, 8, 16, 32, 64];
let level = 0;
function sync() {
  $('#name').textContent = motifs[spec.motif]!;
  slider.value = String(spec.chaos);
  $('output').textContent = spec.chaos + '%';
  slider.style.setProperty('--chaos', slider.value + '%');
  for (const key of ['motif', 'color'] as const)
    document
      .querySelectorAll<HTMLButtonElement>('.' + key + 's button')
      .forEach((el, i) => {
        el.setAttribute('aria-pressed', String(i === spec[key]));
        el.onclick = () => {
          spec[key] = i;
          sync();
          view.change();
        };
      });
}
sync();
const waiting = document.querySelectorAll<HTMLButtonElement | HTMLInputElement>(
  '.workspace button, #save, #chaos',
);
waiting.forEach((control) => (control.disabled = true));
const view = await makeView($('canvas'), spec).catch((error) => {
  $('#loading').textContent =
    'Unable to load the wool. Check your connection and WebGL support, then reload.';
  throw error;
});
$('#loading').remove();
waiting.forEach((control) => (control.disabled = false));
function zoom(i: number, microscope = !bugs.hidden) {
  level = Math.max(0, Math.min(i, levels.length - 1));
  const micro = microscope && level >= 4;
  bugs.hidden = !micro;
  $('#reset').textContent = levels[level] + '×';
  $('#micro span').textContent = micro ? 'Exit microscope' : 'Microscope';
  $('#micro').setAttribute('aria-pressed', String(micro));
  $('.hint span').textContent = micro
    ? 'Tap a microbe to mutate · Drag to pan'
    : level
      ? 'Drag to pan'
      : 'Drag to rotate';
  $<HTMLButtonElement>('#minus').disabled = !level;
  $<HTMLButtonElement>('#plus').disabled = level === levels.length - 1;
  view.zoom(levels[level]!);
}
zoom(0);
$('#reset').onclick = () => zoom(0);
$('#plus').onclick = () => zoom(level + 1);
$('#minus').onclick = () => zoom(level - 1);
$('#micro').onclick = () => zoom(bugs.hidden ? Math.max(level, 5) : 0, true);
$('#save').onclick = () => view.save();
slider.oninput = () => {
  spec.chaos = +slider.value;
  sync();
  view.change(false);
};
function mutate(i = -1) {
  if (i === -1 || i === 0)
    spec.color = (spec.color + 1 + Math.floor(Math.random() * 5)) % 6;
  if (i === -1 || i === 1)
    spec.motif = (spec.motif + 1 + Math.floor(Math.random() * 3)) % 4;
  if (i === -1 || i === 2)
    spec.chaos = (spec.chaos + 26 + Math.floor(Math.random() * 50)) % 101;
  spec.seed++;
  sync();
  zoom(0);
  view.change();
}
$('#mutate').onclick = () => mutate();
bugs
  .querySelectorAll('button')
  .forEach((el, i) => (el.onclick = () => mutate(i)));
