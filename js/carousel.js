/*
 * Latoyá carousels: About Us photos and guest reviews.
 * Direction: warm, unhurried, tactile. Editorial motion tokens (expo-out, 900ms slides).
 * - Drag with a mouse, swipe with a finger, arrow keys, dots, prev/next buttons.
 * - Endless loop (one clone each side), autoplay that pauses on hover, drag, focus,
 *   when off screen or when the tab is hidden. No autoplay under reduced motion.
 * - Only transform and opacity animate. Without JS the page keeps its old CSS version.
 */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';

  function carousel(root, track, { interval = 5000, label = 'Slides', dotLabel = i => `Slide ${i + 1}` } = {}) {
    const slides = [...track.children];
    const n = slides.length;
    if (n < 2) return;
    root.classList.add('is-carousel');
    root.setAttribute('role', 'region');
    root.setAttribute('aria-roledescription', 'carousel');
    root.setAttribute('aria-label', label);
    root.tabIndex = 0;
    slides.forEach((s, i) => { s.setAttribute('aria-roledescription', 'slide'); s.setAttribute('aria-label', `${i + 1} of ${n}`); });

    // Clones for a seamless loop
    const first = slides[0].cloneNode(true), last = slides[n - 1].cloneNode(true);
    [first, last].forEach(c => { c.setAttribute('aria-hidden', 'true'); c.removeAttribute('aria-label'); c.querySelectorAll('img').forEach(i => i.loading = 'lazy'); });
    track.append(first); track.prepend(last);
    track.querySelectorAll('img').forEach(i => { i.draggable = false; });

    // Controls
    const ui = document.createElement('div');
    ui.className = 'carousel-ui';
    ui.innerHTML = `<button type="button" class="carousel-btn prev" aria-label="Previous">&#8592;</button>
      <div class="carousel-dots">${slides.map((_, i) => `<button type="button" class="carousel-dot" aria-label="${dotLabel(i)}"></button>`).join('')}</div>
      <button type="button" class="carousel-btn next" aria-label="Next">&#8594;</button>`;
    root.after(ui);
    const dots = [...ui.querySelectorAll('.carousel-dot')];

    let pos = 1;            // position in the track including the leading clone
    let width = root.getBoundingClientRect().width;
    let dragging = false, startX = 0, startY = 0, dx = 0, lastX = 0, lastT = 0, vel = 0, locked = null, moved = false;
    let timer = null, visible = true, hovered = false, focused = false;

    const set = (x, animate) => {
      track.style.transition = animate ? `transform ${reduce ? 200 : 900}ms ${EASE}` : 'none';
      track.style.transform = `translate3d(${x}px,0,0)`;
    };
    const real = () => (pos - 1 + n) % n;
    const paint = () => {
      dots.forEach((d, i) => d.setAttribute('aria-current', i === real() ? 'true' : 'false'));
      [...track.children].forEach((s, i) => s.classList.toggle('is-active', i === pos));
    };
    const go = (p, animate = true) => { pos = p; set(-pos * width, animate); paint(); };
    track.addEventListener('transitionend', e => {
      if (e.target !== track) return;
      if (pos === 0) go(n, false);
      else if (pos === n + 1) go(1, false);
    });
    const next = () => go(pos + 1), prev = () => go(pos - 1);

    // Autoplay
    const stop = () => { clearInterval(timer); timer = null; };
    const start = () => {
      stop();
      if (reduce || !visible || hovered || focused || dragging || document.hidden) return;
      timer = setInterval(next, interval);
    };
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; start(); }, { threshold: 0.25 }).observe(root);
    document.addEventListener('visibilitychange', start);
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
      root.addEventListener('pointerenter', () => { hovered = true; start(); });
      root.addEventListener('pointerleave', () => { hovered = false; start(); });
    }
    root.addEventListener('focusin', () => { focused = true; start(); });
    root.addEventListener('focusout', () => { focused = false; start(); });

    // Drag and swipe (horizontal only; vertical swipes keep scrolling the page)
    root.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      dragging = true; locked = null; moved = false;
      startX = lastX = e.clientX; startY = e.clientY; lastT = e.timeStamp; dx = 0; vel = 0;
      width = root.getBoundingClientRect().width;
      // freeze where the track is right now, even mid-animation
      const m = new DOMMatrix(getComputedStyle(track).transform);
      track.style.transition = 'none'; track.style.transform = `translate3d(${m.m41}px,0,0)`;
      pos = Math.min(n + 1, Math.max(0, Math.round(-m.m41 / width)));
      dx = m.m41 + pos * width;
      startX -= dx;
      stop();
    });
    root.addEventListener('pointermove', e => {
      if (!dragging) return;
      const mx = e.clientX - startX, my = e.clientY - startY;
      if (locked === null && Math.abs(mx) + Math.abs(my) > 6) {
        locked = Math.abs(mx) > Math.abs(my) ? 'x' : 'y';
        if (locked === 'x') { root.setPointerCapture(e.pointerId); root.classList.add('is-dragging'); }
      }
      if (locked !== 'x') return;
      moved = true;
      const dt = Math.max(1, e.timeStamp - lastT);
      vel = (e.clientX - lastX) / dt; lastX = e.clientX; lastT = e.timeStamp;
      let off = mx;
      if (pos <= 0 && off > 0 || pos >= n + 1 && off < 0) off *= 0.35; // soft edge
      dx = off;
      track.style.transform = `translate3d(${-pos * width + dx}px,0,0)`;
    });
    const end = () => {
      if (!dragging) return;
      dragging = false; root.classList.remove('is-dragging');
      const flick = Math.abs(vel) > 0.45;
      if (dx < -width * 0.18 || (flick && vel < 0)) go(pos + 1);
      else if (dx > width * 0.18 || (flick && vel > 0)) go(pos - 1);
      else go(pos);
      locked = null; start();
    };
    root.addEventListener('pointerup', end);
    root.addEventListener('pointercancel', end);
    root.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);

    // Buttons, dots, keys
    ui.querySelector('.prev').addEventListener('click', () => { prev(); start(); });
    ui.querySelector('.next').addEventListener('click', () => { next(); start(); });
    dots.forEach((d, i) => d.addEventListener('click', () => { go(i + 1); start(); }));
    root.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); next(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
    });

    addEventListener('resize', () => { width = root.getBoundingClientRect().width; go(pos, false); });
    go(1, false); start();
  }

  document.addEventListener('DOMContentLoaded', () => {
    // About Us photos. The last <img> repeats the first for the old CSS loop; the carousel loops on its own.
    const aboutBox = document.querySelector('.slider-container');
    const about = aboutBox && aboutBox.querySelector('.about-slider');
    if (about) {
      const imgs = [...about.querySelectorAll('img')];
      if (imgs.length > 1 && imgs[imgs.length - 1].getAttribute('src') === imgs[0].getAttribute('src')) imgs[imgs.length - 1].remove();
      carousel(aboutBox, about, { interval: 4500, label: 'Photos of Latoyá', dotLabel: i => `Photo ${i + 1}` });
    }

    // Reviews
    const rev = document.querySelector('.reviews-container');
    if (rev) {
      const track = document.createElement('div');
      track.className = 'reviews-track';
      [...rev.querySelectorAll('.review-card')].forEach(c => { c.classList.remove('active'); track.append(c); });
      rev.append(track);
      carousel(rev, track, { interval: 5500, label: 'Guest reviews', dotLabel: i => `Review ${i + 1}` });
    }
  });
})();
