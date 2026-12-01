(() => {
  const hero = document.querySelector('.landing');
  const heading = hero?.querySelector('h1');
  const motion = matchMedia('(prefers-reduced-motion: no-preference) and (any-hover: hover)');
  if (!heading || typeof Element.prototype.animate !== 'function') return;

  const icons = ['cursor', 'tea', 'code', 'notebook', 'browser', 'coffee',
    'pen', 'terminal', 'swatches', 'keyboard', 'puzzle'];
  const copy = [...hero.querySelectorAll('.landing-inner p, .landing-inner a')];
  const layer = document.createElement('div');
  layer.className = 'hero-sticker-layer';
  layer.setAttribute('aria-hidden', 'true');
  hero.append(layer);

  const active = new Map();
  let index = 0;
  let lastPoint;
  let frame = 0;
  let pointer;
  let sprite;

  function clearTrail() {
    cancelAnimationFrame(frame);
    frame = 0;
    for (const [sticker, entry] of active) {
      entry.animation.cancel();
      sticker.remove();
    }
    active.clear();
    lastPoint = undefined;
  }

  function textBounds(element) {
    const range = document.createRange();
    range.selectNodeContents(element);
    return range.getBoundingClientRect();
  }

  function nearestSpace(point, bounds, title, size) {
    const radius = size / 2 + 7;
    const gap = radius + 11;
    const protectedCopy = copy.map(element => element.matches('a')
      ? element.getBoundingClientRect() : textBounds(element));
    const obstacles = [title, ...protectedCopy];
    const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
    const left = title.left - gap;
    const right = title.right + gap;
    const above = title.top - gap;
    const below = title.bottom + gap;
    const alongTitle = clamp(point.y, title.top - 18, title.bottom + 18);
    const fence = [clamp(point.x, title.left, title.right)];

    for (const area of protectedCopy) {
      fence.push(area.left - gap, area.right + gap);
    }

    const candidates = [
      { x: Math.min(point.x - 12, left), y: alongTitle, dx: -6, dy: 0 },
      { x: Math.max(point.x + 12, right), y: alongTitle, dx: 6, dy: 0 },
    ];
    for (const x of fence) {
      candidates.push({ x, y: above, dx: 0, dy: -6 }, { x, y: below, dx: 0, dy: 6 });
    }

    return candidates
      .filter(({ x, y }) =>
        x >= bounds.left + gap && x <= bounds.right - gap &&
        y >= bounds.top + gap && y <= bounds.bottom - gap &&
        obstacles.every(rect => x <= rect.left - gap || x >= rect.right + gap ||
          y <= rect.top - gap || y >= rect.bottom + gap) &&
        [...active.values()].every(previous => Math.hypot(x - previous.x, y - previous.y) >= size * .62))
      .sort((first, second) => Math.hypot(first.x - point.x, first.y - point.y) -
        Math.hypot(second.x - point.x, second.y - point.y))[0];
  }

  function drawSticker(time) {
    frame = 0;
    if (!motion.matches) return;

    const title = textBounds(heading);
    const bounds = hero.getBoundingClientRect();
    const horizontalBand = Math.min(106, bounds.width * .10);
    const { x, y } = pointer;
    if (x < title.left - horizontalBand || x > title.right + horizontalBand ||
      y < title.top - 45 || y > title.bottom + 45) {
      clearTrail();
      return;
    }

    if (active.size >= 3 || (lastPoint && (time - lastPoint.time < 115 ||
      Math.hypot(x - lastPoint.x, y - lastPoint.y) < 44))) return;

    const sizes = [1, .88, .96, .82];
    const size = Math.round(Math.min(92, Math.max(54, bounds.width * .067)) * sizes[index % sizes.length]);
    const position = nearestSpace(pointer, bounds, title, size);
    if (!position) return;

    const sticker = document.createElement('span');
    sticker.className = 'hero-sticker';
    sticker.style.setProperty('--sticker-size', size + 'px');
    sticker.style.left = (position.x - bounds.left) + 'px';
    sticker.style.top = (position.y - bounds.top) + 'px';

    const art = document.createElement('span');
    art.className = 'hero-sticker-art';
    art.dataset.icon = icons[index % icons.length];
    sticker.append(art);
    layer.append(sticker);

    const animation = sticker.animate([
      { opacity: 0, transform: 'scale(.84)', offset: 0 },
      { opacity: 1, transform: 'scale(1)', offset: .2 },
      { opacity: .88, transform: 'scale(1)', offset: .45 },
      { opacity: 0, transform: 'translate(' + position.dx + 'px,' + position.dy + 'px) scale(.96)' },
    ], { duration: 760, easing: 'ease-out' });
    active.set(sticker, { x: position.x, y: position.y, animation });
    animation.onfinish = () => {
      active.delete(sticker);
      sticker.remove();
    };
    lastPoint = { x, y, time };
    index += 1;
  }

  hero.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || !motion.matches) return;
    if (!sprite) {
      sprite = new Image();
      sprite.src = new URL('assets/hero-stickers.webp', document.baseURI).href;
    }
    pointer = { x: event.clientX, y: event.clientY };
    if (!frame) frame = requestAnimationFrame(drawSticker);
  }, { passive: true });
  hero.addEventListener('pointerleave', clearTrail);
  hero.addEventListener('pointercancel', clearTrail);
  motion.addEventListener('change', clearTrail);
  window.addEventListener('resize', clearTrail);
  window.addEventListener('scroll', clearTrail, { passive: true });
})();
