(() => {
  const hero = document.querySelector('.landing');
  const heading = hero?.querySelector('h1');
  const motion = matchMedia('(prefers-reduced-motion: no-preference) and (any-hover: hover)');
  if (!heading || typeof Element.prototype.animate !== 'function') return;

  const icons = ['cursor', 'tea', 'code', 'notebook', 'browser', 'coffee',
    'pen', 'terminal', 'swatches', 'keyboard', 'puzzle'];
  const copy = [heading, ...hero.querySelectorAll('.landing-inner p, .landing-inner a')];
  const layer = document.createElement('div');
  layer.className = 'hero-sticker-layer';
  layer.setAttribute('aria-hidden', 'true');
  hero.append(layer);

  const active = new Map();
  const maxStickers = 8;
  let index = 0;
  let previous;
  let remaining = 0;
  let frame = 0;
  let pointer;
  let sprite;

  function preloadSprite() {
    if (!motion.matches || sprite) return;
    sprite = new Image();
    sprite.src = new URL('assets/hero-stickers.webp', document.baseURI).href;
  }

  function removeSticker(sticker) {
    active.get(sticker).cancel();
    active.delete(sticker);
    sticker.remove();
  }

  function clearTrail() {
    cancelAnimationFrame(frame);
    frame = 0;
    for (const sticker of active.keys()) removeSticker(sticker);
    previous = undefined;
    remaining = 0;
  }

  function textAreas() {
    const range = document.createRange();
    return copy.flatMap(element => {
      if (element.matches('a')) return [element.getBoundingClientRect()];
      range.selectNodeContents(element);
      return [...range.getClientRects()];
    });
  }

  function addSticker(x, y, size, areas) {
    if (active.size >= maxStickers) removeSticker(active.keys().next().value);
    const radius = size / 2;
    const overText = areas.some(rect => x + radius > rect.left && x - radius < rect.right &&
      y + radius > rect.top && y - radius < rect.bottom);
    const opacity = overText ? .58 : .96;
    const sticker = document.createElement('span');
    sticker.className = 'hero-sticker';
    sticker.style.setProperty('--sticker-size', size + 'px');
    sticker.style.left = x + 'px';
    sticker.style.top = y + 'px';

    const art = document.createElement('span');
    art.className = 'hero-sticker-art';
    art.dataset.icon = icons[index % icons.length];
    sticker.append(art);
    layer.append(sticker);
    index += 1;

    const animation = sticker.animate([
      { opacity: opacity * .82, transform: 'scale(.9)', offset: 0 },
      { opacity, transform: 'scale(1)', offset: .12 },
      { opacity: opacity * .72, transform: 'scale(1)', offset: .4 },
      { opacity: 0, transform: 'scale(.91)', offset: 1 },
    ], { duration: 610, easing: 'ease-out' });
    active.set(sticker, animation);
    animation.onfinish = () => removeSticker(sticker);
  }

  function drawTrail() {
    frame = 0;
    const bounds = hero.getBoundingClientRect();
    const side = Math.min(136, Math.max(22, Math.round(bounds.width * .07)));
    const edge = 22;
    const point = { x: pointer.x - bounds.left, y: pointer.y - bounds.top };
    if (!motion.matches || point.x < side || point.x > bounds.width - side ||
      point.y < edge || point.y > bounds.height - edge) {
      clearTrail();
      return;
    }

    const baseSize = Math.round(Math.min(66, Math.max(48, bounds.width * .055)));
    const size = Math.ceil(baseSize * 1.4);
    const step = 60;
    if (!previous) {
      // Keep the stickers inside the same inset that activates the effect.
      layer.style.clipPath = 'inset(' + edge + 'px ' + side + 'px)';
      addSticker(point.x, point.y, size, textAreas().map(toLocal));
      previous = point;
      remaining = step;
      return;
    }

    const dx = point.x - previous.x;
    const dy = point.y - previous.y;
    const distance = Math.hypot(dx, dy);
    if (distance >= remaining) {
      // Fill gaps between pointer samples. For a fast jump, keep the newest stamps.
      const count = 1 + Math.floor((distance - remaining) / step);
      const areas = textAreas().map(toLocal);
      for (let stamp = Math.max(0, count - maxStickers); stamp < count; stamp += 1) {
        const progress = (remaining + stamp * step) / distance;
        addSticker(previous.x + dx * progress, previous.y + dy * progress, size, areas);
      }
      remaining += count * step;
    }
    remaining -= distance;
    previous = point;

    function toLocal(rect) {
      return { left: rect.left - bounds.left, right: rect.right - bounds.left,
        top: rect.top - bounds.top, bottom: rect.bottom - bounds.top };
    }
  }

  preloadSprite();
  hero.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || !motion.matches) return;
    preloadSprite();
    pointer = { x: event.clientX, y: event.clientY };
    if (!frame) frame = requestAnimationFrame(drawTrail);
  }, { passive: true });
  hero.addEventListener('pointerleave', clearTrail);
  hero.addEventListener('pointercancel', clearTrail);
  motion.addEventListener('change', clearTrail);
  window.addEventListener('resize', clearTrail);
  window.addEventListener('scroll', clearTrail, { passive: true });
})();
