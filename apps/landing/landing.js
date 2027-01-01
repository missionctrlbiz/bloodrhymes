const hero = document.querySelector('.hero');
const walk = document.querySelector('.walk-grid');
const steps = [...document.querySelectorAll('[data-screen]')];
const shots = [...document.querySelectorAll('.screens img')];
const name = document.querySelector('#screen-name');
const meter = document.querySelector('#screen-progress');
const motion = matchMedia('(min-width: 861px) and (prefers-reduced-motion: no-preference)');
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
let frame = 0;
let active = -1;

function draw() {
  frame = 0;
  if (!motion.matches) return;
  const heroBox = hero.getBoundingClientRect();
  if (heroBox.bottom >= 0) {
    const offset = clamp(-heroBox.top, 0, heroBox.height);
    hero.style.setProperty('--plate-shift', offset * .16 + 'px');
    hero.style.setProperty('--frame-shift', offset * -.075 + 'px');
  }
  const focusLine = innerHeight * .53;
  const next = steps.reduce((index, step, i) => step.getBoundingClientRect().top <= focusLine ? i : index, 0);
  if (active !== next) {
    active = next;
    shots.forEach((shot, i) => shot.classList.toggle('visible', i === next));
    name.textContent = steps[next].querySelector('h3').textContent;
  }
  const bounds = walk.getBoundingClientRect();
  meter.style.transform = 'scaleX(' + clamp((focusLine - bounds.top) / bounds.height, 0, 1) + ')';
}
function schedule() {
  if (!frame && motion.matches) frame = requestAnimationFrame(draw);
}
function updateMotion() {
  document.documentElement.classList.toggle('motion', motion.matches);
  if (!motion.matches) {
    hero.style.removeProperty('--plate-shift');
    hero.style.removeProperty('--frame-shift');
  }
  schedule();
}
motion.addEventListener('change', updateMotion);
addEventListener('scroll', schedule, { passive: true });
addEventListener('resize', schedule, { passive: true });
updateMotion();
