'use strict';
function initAuddyPage(navigate, signal) {
  const picker = document.querySelector('#pgsel');
  picker.addEventListener('change', () => navigate(picker.value));

  const footer = document.querySelector('footer');
  const hero = document.querySelector('.auddy-page-H .auddy-homehero');
  const review = picker.closest('.auddy-review');
  const narrow = window.matchMedia('(max-width:860px)');
  const front = hero || document.querySelector('.auddy-answer-intro');
  const header = document.querySelector('header');
  function placeReview() {
    if (!footer || !review) return;
    footer.after(review);
  }
  placeReview();
  const printAction = document.querySelector('[data-print-guide]');
  if (printAction) {
    printAction.hidden = false;
    printAction.addEventListener('click', () => window.print());
  }
  const guide = document.querySelector('[data-roadmap]');
  if (guide) {
    const key = 'auddy-guide-' + guide.dataset.roadmap;
    const boxes = Array.from(guide.querySelectorAll('input[type=checkbox]'));
    const counter = guide.querySelector('output');
    const bar = guide.querySelector('progress');
    const sync = () => {
      const ready = boxes.filter((b) => b.checked).length;
      counter.textContent = ready + ' of ' + boxes.length + ' steps complete';
      bar.value = ready;
      try {
        sessionStorage.setItem(key, JSON.stringify(boxes.map((b) => b.checked)));
      } catch {}
    };
    try {
      const values = JSON.parse(sessionStorage.getItem(key));
      if (Array.isArray(values)) boxes.forEach((b, i) => (b.checked = values[i] === true));
    } catch {}
    boxes.forEach((b) => b.addEventListener('change', sync));
    sync();
  }
  if (front) {
    if (hero && typeof initListeningPortrait === 'function') initListeningPortrait(hero, signal);
    if (!hero && typeof initAnswers === 'function') initAnswers(signal);
  }

  const primary = document.querySelector('#primarynav');
  const toggle = document.querySelector('.auddy-mobiletoggle');
  const menus = [...primary.querySelectorAll('details')];
  const mobile = narrow;
  document.documentElement.classList.add('auddy-jsnav');
  toggle.hidden = false;
  function closeMenus(except) {
    menus.forEach((menu) => {
      if (menu !== except) menu.open = false;
    });
  }
  function mobileOpen(open) {
    primary.classList.toggle('auddy-mobileopen', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Close' : 'Menu';
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Menu');
    if (!open) closeMenus();
  }
  toggle.addEventListener('click', () => mobileOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  menus.forEach((menu) => {
    menu.querySelector('summary').addEventListener('click', () => closeMenus(menu));
    menu.addEventListener('toggle', () => {
      if (menu.open) closeMenus(menu);
    });
  });
  document.addEventListener(
    'click',
    (event) => {
      if (!header.contains(event.target)) mobileOpen(false);
      if (primary.contains(event.target) && event.target.closest('a')) mobileOpen(false);
    },
    { signal },
  );
  header.addEventListener('focusout', (event) => {
    if (event.relatedTarget && !header.contains(event.relatedTarget)) mobileOpen(false);
  });
  document.addEventListener(
    'keydown',
    (event) => {
      if (event.key !== 'Escape') return;
      const open = menus.find((menu) => menu.open);
      if (open) {
        open.open = false;
        open.querySelector('summary').focus();
      } else if (mobile.matches && primary.classList.contains('auddy-mobileopen')) {
        mobileOpen(false);
        toggle.focus();
      }
    },
    { signal },
  );
  mobile.addEventListener('change', () => mobileOpen(false), { signal });

  const journal = document.querySelector('[data-journal]');
  if (journal) {
    const controls = journal.querySelector('.aj-filters');
    const buttons = [...controls.querySelectorAll('[data-topic]')];
    const entries = [...journal.querySelectorAll('[data-topics]')];
    const status = journal.querySelector('[role="status"]');
    let key = 'all';
    const render = (selected) => {
      const current = buttons.find((b) => b.dataset.topic === selected) || buttons[0];
      key = current.dataset.topic;
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === current)));
      let total = 0;
      for (const node of entries) {
        const visible = key === 'all' || node.dataset.topics.split(' ').includes(key);
        node.hidden = !visible;
        const caption = node.querySelector('.aj-topic');
        if (!caption.dataset.original) caption.dataset.original = caption.textContent;
        caption.textContent = key === 'all' ? caption.dataset.original : current.textContent.trim();
        node.classList.toggle('aj-feature', visible && total === 0);
        if (visible) total++;
      }
      status.textContent =
        current.textContent.trim() + ', ' + total + (total === 1 ? ' article' : ' articles') + ', newest first';
    };
    const restore = () => {
      const match = location.hash.match(/(?:#|\/)topic-([a-z-]+)$/);
      render(match ? match[1] : 'all');
    };
    controls.hidden = false;
    buttons.forEach((b) =>
      b.addEventListener('click', () => {
        if (b.dataset.topic === key) return;
        render(b.dataset.topic);
        const hash = key === 'all' ? '' : '#' + b.id;
        try {
          history.pushState(null, '', location.pathname + location.search + hash);
        } catch {}
      }),
    );
    window.addEventListener('popstate', restore, { signal });
    window.addEventListener('hashchange', restore, { signal });
    restore();
  }
  const session = document.querySelector('[data-session]');
  if (session) {
    const button = session.querySelector('button');
    button.addEventListener('click', () => {
      const id = session.dataset.session;
      if (!/^[\w-]{11}$/.test(id)) return;
      if (location.protocol === 'file:') {
        window.open('https://www.youtube.com/watch?v=' + id, '_blank', 'noopener,noreferrer');
        return;
      }
      const player = document.createElement('iframe');
      player.title = document.querySelector('main h1').textContent;
      player.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1';
      player.referrerPolicy = 'strict-origin-when-cross-origin';
      player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      player.allowFullscreen = true;
      session.replaceChildren(player);
      player.focus();
    });
  }

  const tour = document.querySelector('.auddy-tourcontrols');
  if (tour) {
    const tabs = [...tour.querySelectorAll('button')];
    const panels = [...document.querySelectorAll('.auddy-tourpanel')];
    tour.setAttribute('role', 'tablist');
    tour.hidden = false;
    function showStep(index, focus = false) {
      tabs.forEach((tab, i) => {
        const selected = i === index;
        tab.setAttribute('aria-selected', String(selected));
        tab.tabIndex = selected ? 0 : -1;
        panels[i].hidden = !selected;
      });
      if (focus) tabs[index].focus();
    }
    tabs.forEach((tab, i) => {
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-controls', panels[i].id);
      panels[i].setAttribute('role', 'tabpanel');
      panels[i].setAttribute('aria-labelledby', tab.id);
      panels[i].tabIndex = 0;
      tab.addEventListener('click', () => showStep(i));
      tab.addEventListener('keydown', (event) => {
        const last = tabs.length - 1;
        const keys = {
          ArrowLeft: (i + last) % tabs.length,
          ArrowRight: (i + 1) % tabs.length,
          Home: 0,
          End: last,
        };
        if (Object.hasOwn(keys, event.key)) {
          event.preventDefault();
          showStep(keys[event.key], true);
        }
      });
    });
    showStep(0);
  }

  const calc = document.querySelector('.auddy-calc');
  if (calc) {
    const cost = document.querySelector('#cost');
    const ads = document.querySelector('#ads');
    const sponsor = document.querySelector('#sponsor');
    const net = document.querySelector('#net');
    const output = document.querySelector('#calcOut');
    const feedback = document.querySelector('#calcMsg');
    function compute() {
      const booked = (field) => (field.value === '' && !field.validity.badInput ? 0 : field.valueAsNumber);
      const values = [cost.valueAsNumber, booked(ads), booked(sponsor), net.valueAsNumber];
      if (!values.every(Number.isFinite) || values.some((n) => n < 0) || values[3] <= 0) {
        output.value = '—';
        feedback.textContent =
          'Enter non-negative costs and booked income, and a positive net amount per subscriber.';
        return;
      }
      const needed = Math.ceil(Math.max(0, values[0] - values[1] - values[2]) / values[3]);
      output.value = needed.toLocaleString('en-GB');
      feedback.textContent =
        needed === 0 ? 'additional subscribers needed to cover your costs' : 'paying subscribers to break even';
    }
    calc.addEventListener('input', compute);
    calc.addEventListener('submit', (event) => event.preventDefault());
  }

  const video = document.querySelector('[data-video-trigger]');
  if (video) {
    const region = video.closest('.auddy-videofigure');
    const frame = region.querySelector('.auddy-videoframe');
    const play = () => {
      if (location.protocol === 'file:') {
        window.open(video.href, '_blank', 'noopener,noreferrer');
        return;
      }
      let player = frame.querySelector('iframe');
      if (!player) {
        player = document.createElement('iframe');
        player.title = 'Auddy private platform overview';
        player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
        player.allowFullscreen = true;
        player.referrerPolicy = 'strict-origin-when-cross-origin';
        player.src = 'https://www.youtube-nocookie.com/embed/s9mqTmp-MHw?autoplay=1&rel=0';
        frame.replaceChildren(player);
      }
      player.focus();
    };
    video.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      play();
    });
    document.querySelector('[data-play-video]').addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      region.scrollIntoView({ block: 'nearest' });
      play();
    });
  }
}

const siteRoot = new URL('../../', document.currentScript.src);
initAuddyPage((path) => location.assign(new URL(path, siteRoot)));
