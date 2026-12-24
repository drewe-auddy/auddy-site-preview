'use strict';
/* Keep the plug on the earcup as the portrait shifts inside the play mark.
   All cord positions share the illustration's 600-unit coordinate system. */
function initListeningPortrait(hero, signal) {
  const art = hero.querySelector('.auddy-listening');
  if (!art || !('IntersectionObserver' in window)) return;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const cord = art.querySelector('.auddy-cord');
  const jack = art.querySelector('.auddy-jack');
  const originalCord = cord.getAttribute('d');
  const primaryPointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  let targetX = 0;
  let targetY = 0;
  let x = 0;
  let y = 0;
  let frame = 0;
  let inView = true;
  let distance = 1;
  let start = 0;
  let heroWidth = 1;

  function measure() {
    const box = hero.getBoundingClientRect();
    start = box.top + window.scrollY;
    distance = box.height;
    heroWidth = box.width;
    requestDraw();
  }
  function requestDraw() {
    if (!frame && inView && !motion.matches) frame = requestAnimationFrame(draw);
  }
  function draw() {
    frame = 0;
    if (!inView || motion.matches) return;
    const progress = Math.max(0, Math.min(1, window.scrollY / (start + distance * 0.88)));
    const travel = progress * progress * (3 - 2 * progress);
    x += (targetX - x) * 0.12;
    y += (targetY - y) * 0.12;
    const dx = x * 10;
    const dy = y * 6 + travel * 6;
    hero.style.setProperty('--auddy-paper-drift', distance * travel * 0.22 + 'px');
    art.style.setProperty('--auddy-art-drift', travel * 5 + '%');
    art.style.setProperty('--auddy-play-turn', -travel * 5 + 'deg');
    art.style.setProperty('--auddy-portrait-scale', String(1.035 + travel * 0.12));
    art.style.setProperty('--auddy-look-x', (dx / 570) * 100 + '%');
    art.style.setProperty('--auddy-look-y', (dy / 570) * 100 + '%');
    jack.setAttribute('transform', 'translate(' + dx + ' ' + dy + ')');
    // The return loop opens as the section scrolls away.
    const loopX = 533 + x * 23 + 48 * travel;
    const loopY = 461 + y * 20 - 67 * travel;
    cord.setAttribute(
      'd',
      'M' +
        (342 + dx) +
        ' ' +
        (261 + dy) +
        'C' +
        (332 + dx) +
        ' 304 334 406 395 464' +
        'C445 511 ' +
        (loopX + 3) +
        ' ' +
        (loopY + 60) +
        ' ' +
        (loopX + 25) +
        ' ' +
        loopY +
        'c14 -41 -43 -53 -52 -2' +
        'C' +
        (loopX - 37) +
        ' ' +
        (loopY + 52) +
        ' 596 575 730 ' +
        (536 - travel * 22) +
        'C805 514 910 460 1150 460',
    );
    if (Math.abs(targetX - x) + Math.abs(targetY - y) > 0.002) requestDraw();
  }
  function resetPointer() {
    targetX = 0;
    targetY = 0;
    requestDraw();
  }
  hero.addEventListener(
    'pointermove',
    (event) => {
      if (motion.matches || !primaryPointer.matches) return;
      targetX = (event.clientX - window.innerWidth / 2) / (heroWidth / 2);
      targetY = ((event.clientY + window.scrollY - start) / distance) * 2 - 1;
      requestDraw();
    },
    { signal },
  );
  hero.addEventListener('pointerleave', resetPointer, { signal });
  window.addEventListener('scroll', requestDraw, { passive: true, signal });
  window.addEventListener('resize', measure, { signal });
  motion.addEventListener(
    'change',
    () => {
      if (motion.matches) {
        hero.style.removeProperty('--auddy-paper-drift');
        for (const key of [
          '--auddy-art-drift',
          '--auddy-look-x',
          '--auddy-look-y',
          '--auddy-play-turn',
          '--auddy-portrait-scale',
        ])
          art.style.removeProperty(key);
        cord.setAttribute('d', originalCord);
        jack.removeAttribute('transform');
      } else {
        measure();
      }
    },
    { signal },
  );
  const observer = new IntersectionObserver((entries) => {
    inView = entries[0].isIntersecting;
    if (inView) measure();
  });
  observer.observe(hero);
  signal?.addEventListener(
    'abort',
    () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    },
    { once: true },
  );
  measure();
}
