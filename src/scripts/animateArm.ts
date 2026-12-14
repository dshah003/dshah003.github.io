type Point = { x: number; y: number };

const base = { x: 134, y: 281 };
const home = { x: 324, y: 183 };
const tray = { x: 234, y: 296 };
const upperLength = 160;
const forearmLength = 124;
const gripOffset = 59;

function ease(t: number) {
  const p = Math.max(0, Math.min(1, t));
  return p * p * (3 - 2 * p);
}

// Move vertically at pickup and release, clearing the browser rim in between.
function arc(from: Point, to: Point, time: number, lift: number): Point {
  const t = ease(time);
  return {
    x: from.x + (to.x - from.x) * ease(t),
    y: from.y + (to.y - from.y) * t - 4 * lift * t * (1 - t),
  };
}

export function animateArm(figure: HTMLElement) {
  const button = figure.querySelector('button')!;
  const part = (id: string) => figure.querySelector<SVGGraphicsElement>(`#${id}`)!;
  const upper = part('upper-arm');
  const forearm = part('forearm');
  const elbow = part('elbow');
  const wrist = part('wrist');
  const left = part('left-jaw');
  const right = part('right-jaw');
  const sparks = part('sparks');
  const lines = part('copy-lines').querySelectorAll('path');
  const success = part('success');
  const tiles = Array.from(figure.querySelectorAll<SVGGElement>('[data-tile]'), element => {
    const { e: x, f: y } = element.transform.baseVal.getItem(0).matrix;
    return { element, x, y };
  });

  // Solve the elbow-up triangle for the wrist, keeping both links rigid.
  function pose(grip: Point, open: number) {
    const dx = grip.x - base.x;
    const dy = grip.y - gripOffset - base.y;
    const d = Math.hypot(dx, dy);
    const cos = (d ** 2 + upperLength ** 2 - forearmLength ** 2) / (2 * d * upperLength);
    const shoulder = Math.atan2(dy, dx) - Math.acos(cos);
    const ex = upperLength * Math.cos(shoulder);
    const ey = upperLength * Math.sin(shoulder);
    const bend = Math.atan2(dy - ey, dx - ex);
    const pivot = `translate(${base.x + ex} ${base.y + ey})`;
    upper.setAttribute('transform', `translate(${base.x} ${base.y}) rotate(${shoulder * 180 / Math.PI})`);
    forearm.setAttribute('transform', `${pivot} rotate(${bend * 180 / Math.PI})`);
    elbow.setAttribute('transform', pivot);
    wrist.setAttribute('transform', `translate(${grip.x} ${grip.y - gripOffset})`);
    left.setAttribute('transform', `translate(${-5 * open})`);
    right.setAttribute('transform', `translate(${5 * open})`);
  }

  // Seconds from the start of each delivery.
  const grab = 0.98;
  const lift = 1.14;
  const land = 2.49;
  const delivery = 2.8;
  const finish = tiles.length * delivery;
  const duration = finish + 2.7;

  function draw(seconds: number) {
    const index = Math.min(Math.floor(seconds / delivery), tiles.length - 1);
    const t = seconds - index * delivery;
    const target = tiles[index];
    const previous = tiles[index - 1] ?? home;
    const returning = seconds - finish;
    let grip: Point;
    if (returning >= 0) {
      grip = arc(target, home, returning / 0.92, 35);
    } else if (t < lift) {
      grip = arc(previous, tray, t / grab, index ? 88 : 26);
    } else {
      grip = arc(tray, target, (t - lift) / (land - lift), 98);
    }

    const close = ease((t - grab) / (lift - grab)) - ease((t - land) / 0.18);
    // Two little claw clicks after the arm returns home.
    const clickTime = Math.min(1, Math.max(0, (returning - 1) / 0.62));
    pose(grip, 1 - close - Math.sin(2 * Math.PI * clickTime) ** 2);

    const fade = ease((duration - seconds) / 0.38);
    tiles.forEach((tile, i) => {
      const age = seconds - i * delivery;
      const position = age < lift ? tray : age < land ? grip : tile;
      tile.element.setAttribute('transform', `translate(${position.x} ${position.y})`);
      tile.element.style.opacity = String(ease(age / 0.24) * fade);
      lines[i].setAttribute('transform', `scale(${ease((age - land) / 0.38) * fade} 1)`);
    });

    const burst = ease((t - land) / (delivery - land));
    sparks.setAttribute('transform', `translate(${target.x} ${target.y + 16}) scale(${1 + burst * 0.45})`);
    sparks.style.opacity = String(Math.sin(Math.PI * burst));
    success.style.opacity = String(ease(returning / 0.4) * fade);
  }

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reduced.matches;
  let visible = false;
  let frame = 0;
  let elapsed = 0;
  let last = 0;

  function tick(now: number) {
    elapsed = (elapsed + Math.max(0, now - last) / 1000) % duration;
    last = now;
    draw(elapsed);
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    cancelAnimationFrame(frame);
    button.classList.toggle('paused', paused);
    button.setAttribute('aria-label', paused ? 'Play arm animation' : 'Pause arm animation');
    if (!paused && visible && !document.hidden) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  button.hidden = false;
  button.addEventListener('click', () => {
    paused = !paused;
    sync();
  });
  reduced.addEventListener('change', () => {
    paused = reduced.matches;
    elapsed = 0;
    if (paused) draw(finish + 2);
    sync();
  });
  document.addEventListener('visibilitychange', sync);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(figure);
  sync();
}
