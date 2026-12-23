(() => {
  'use strict';

  const KEY = 'mentorpath.v1';
  const VIEWS = ['home', 'mentor', 'mentee', 'steps', 'match'];

  const STEPS = [
    {
      title: 'First meeting',
      note: 'Give information over several meetings. Do not cover it all at once.',
      items: [
        'Sit with the new member. Explain each part of the meeting as it happens: business, Table Topics, speeches, evaluation.',
        'Explain the club customs and procedures: awards, events and special activities.',
        'Help the new member sign up: ask the Vice President Education for an early Ice Breaker, and a club committee.',
        'Help with the Ice Breaker: talk about ideas, offer structure tips, listen to a practice run and give feedback.'
      ]
    },
    {
      title: 'Next meeting',
      note: 'The first weeks matter most. Your mentee must feel the benefit now.',
      items: [
        'Show the club resources: the club library, the Toastmasters magazine, district conferences and officer roles.',
        'Give positive feedback. Compliment your mentee on their progress.',
        'Explain member responsibilities: helping the club and its members, not only giving speeches.',
        'Help with the next speech and other roles. Use the last evaluation to improve the next speech.'
      ]
    },
    {
      title: 'Over time',
      note: 'These steps build a leader, not just a speaker.',
      items: [
        'Tell how you have benefited. Share your goals and how the program helped you.',
        'Invite your mentee to contests, conferences and other club meetings.',
        'Acknowledge progress. Ask for time at a club meeting to mention it.',
        'Explain officer duties. Help your mentee choose a club office and a good time to serve.',
        'Explain speech contests: the types, the Area, Division, District and International levels, and readiness.',
        'Describe the Toastmasters organization and the leadership chances beyond the club.'
      ]
    }
  ];

  /* ---------- state ---------- */
  let state = { checks: {}, requests: [] };
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        state.checks = parsed.checks && typeof parsed.checks === 'object' ? parsed.checks : {};
        state.requests = Array.isArray(parsed.requests) ? parsed.requests : [];
      }
    }
  } catch (e) {
    /* private mode: keep memory-only state */
  }

  function persist() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
      /* ignore */
    }
  }

  /* ---------- helpers ---------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const toastEl = $('#toast');
  let toastTimer = 0;
  function toast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
  }

  function setBar(fillEl, barEl, value, max) {
    const pct = max ? Math.round((value / max) * 100) : 0;
    fillEl.style.width = pct + '%';
    barEl.setAttribute('aria-valuenow', String(value));
    return pct;
  }

  /* ---------- steps ---------- */
  const stepsList = $('#stepsList');
  const stepsTotal = STEPS.reduce((sum, phase) => sum + phase.items.length, 0);
  const phaseCountEls = [];

  STEPS.forEach((phase, pi) => {
    const details = document.createElement('details');
    details.className = 'phase';
    if (pi === 0) details.open = true;

    const summary = document.createElement('summary');
    const title = document.createElement('span');
    title.className = 'phase-title';
    title.textContent = 'Step ' + (pi + 1) + ': ' + phase.title;
    const count = document.createElement('span');
    count.className = 'phase-count';
    summary.append(title, count);

    const note = document.createElement('p');
    note.className = 'phase-note';
    note.textContent = phase.note;

    const items = document.createElement('div');
    items.className = 'phase-items';
    phase.items.forEach((text, ii) => {
      const id = 'step-' + pi + '-' + ii;
      const label = document.createElement('label');
      label.className = 'check';
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.id = id;
      input.setAttribute('data-check', '');
      input.setAttribute('data-group', 'steps');
      input.checked = !!state.checks[id];
      const box = document.createElement('span');
      box.className = 'box';
      box.setAttribute('aria-hidden', 'true');
      const textEl = document.createElement('span');
      textEl.className = 'check-text';
      textEl.textContent = text;
      label.append(input, box, textEl);
      items.append(label);
    });

    details.append(summary, note, items);
    stepsList.append(details);
    phaseCountEls.push({ count, details, pi });
  });

  function updateSteps() {
    const ids = STEPS.map((phase, pi) => phase.items.map((_, ii) => 'step-' + pi + '-' + ii));
    let done = 0;
    ids.forEach((group, pi) => {
      const phaseDone = group.filter((id) => state.checks[id]).length;
      done += phaseDone;
      const entry = phaseCountEls[pi];
      entry.count.textContent = phaseDone + '/' + group.length;
      entry.count.classList.toggle('done', phaseDone === group.length);
    });

    const pct = setBar($('#stepsFill'), $('#stepsBar'), done, stepsTotal);
    $('#stepsText').textContent = done + ' of ' + stepsTotal;
    $('#stepsChip').textContent = 'Steps ' + pct + '%';

    let message = 'Start with the first meeting.';
    if (done === stepsTotal) message = 'All steps done. Your mentee can now work alone.';
    else if (done >= 10) message = 'Nearly there. Keep going with the long-term steps.';
    else if (done >= 4) message = 'Good start. Add the long-term steps when you can.';
    else if (done > 0) message = 'You started. Do the next one this week.';
    $('#stepsNote').textContent = message;

    return done;
  }

  /* ---------- mentor readiness ---------- */
  function updateReady() {
    const boxes = $$('[data-check][data-group="ready"]');
    const done = boxes.filter((box) => box.checked).length;
    const pct = setBar($('#readyFill'), $('#readyBar'), done, boxes.length);
    $('#readyText').textContent = done + ' of ' + boxes.length;
    $('#readyText').dataset.pct = pct;

    let message;
    if (done === boxes.length) message = 'You ticked every quality. Talk to the Vice President Education.';
    else if (done >= 8) message = 'You are close. Grow the rest with your club.';
    else if (done >= 5) message = 'A good base. Ask an older mentor to help you.';
    else if (done > 0) message = 'A start. Read each quality again in a few months.';
    else message = 'Tick the qualities you have today.';
    $('#readyNote').textContent = message;
  }

  /* ---------- requests ---------- */
  const requestList = $('#requestList');

  function renderRequests() {
    requestList.innerHTML = '';
    if (!state.requests.length) {
      const empty = document.createElement('p');
      empty.className = 'empty';
      empty.textContent = 'No requests yet. Fill in the form above to make one.';
      requestList.append(empty);
      return;
    }

    state.requests.forEach((request) => {
      const card = document.createElement('article');
      card.className = 'request';

      const heading = document.createElement('h3');
      heading.textContent = request.name;

      const meta = document.createElement('p');
      meta.className = 'meta';
      const bits = [];
      if (request.club) bits.push(request.club);
      if (request.time) bits.push(request.time);
      if (request.contact) bits.push(request.contact);
      meta.textContent = bits.join(' · ');

      const tags = document.createElement('div');
      tags.className = 'tags';
      const roleTag = document.createElement('span');
      roleTag.className = 'tag role';
      roleTag.textContent = request.role;
      tags.append(roleTag);
      (request.goals || []).forEach((goal) => {
        const tag = document.createElement('span');
        tag.className = 'tag';
        tag.textContent = goal;
        tags.append(tag);
      });

      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'btn btn-ghost btn-small';
      remove.textContent = 'Remove';
      remove.addEventListener('click', () => {
        state.requests = state.requests.filter((item) => item.id !== request.id);
        persist();
        renderRequests();
        toast('Request removed');
      });

      card.append(heading, meta, tags, remove);
      requestList.append(card);
    });
  }

  /* ---------- checks ---------- */
  document.addEventListener('change', (event) => {
    const input = event.target;
    if (!input.matches || !input.matches('input[data-check]')) return;

    if (input.checked) state.checks[input.id] = true;
    else delete state.checks[input.id];
    persist();

    if (input.dataset.group === 'steps') updateSteps();
    else if (input.dataset.group === 'ready') updateReady();
  });

  $('#resetSteps').addEventListener('click', () => {
    Object.keys(state.checks).forEach((id) => {
      if (id.indexOf('step-') === 0) delete state.checks[id];
    });
    $$('[data-check][data-group="steps"]').forEach((box) => { box.checked = false; });
    persist();
    updateSteps();
    toast('All ticks cleared');
  });

  /* ---------- form ---------- */
  const form = $('#matchForm');

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const contact = String(data.get('contact') || '').trim();

    const nameError = $('#nameError');
    const contactError = $('#contactError');
    nameError.hidden = !!name;
    contactError.hidden = !!contact;
    if (!name) { $('#name').focus(); return; }
    if (!contact) { $('#contact').focus(); return; }

    const goals = data.getAll('goals').map(String);

    state.requests.push({
      id: 'r' + Date.now(),
      name: name,
      club: String(data.get('club') || '').trim(),
      role: String(data.get('role') || 'Find a mentor'),
      goals: goals,
      time: String(data.get('time') || '').trim(),
      contact: contact
    });
    persist();
    renderRequests();
    form.reset();
    nameError.hidden = true;
    contactError.hidden = true;
    toast('Request saved. Give it to your Vice President Education.');
    $('#requestList').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  /* ---------- text size ---------- */
  const SIZE_KEY = 'mentorpath.textscale';
  const SIZES = [0.85, 0.95, 1, 1.1, 1.25, 1.4];
  let sizeIndex = 2;
  try {
    const saved = parseFloat(localStorage.getItem(SIZE_KEY));
    const found = SIZES.indexOf(saved);
    if (found !== -1) sizeIndex = found;
  } catch (e) {
    /* ignore */
  }

  const fontDown = $('#fontDown');
  const fontUp = $('#fontUp');

  function applyTextSize() {
    document.documentElement.style.setProperty('--text-scale', String(SIZES[sizeIndex]));
    fontDown.disabled = sizeIndex === 0;
    fontUp.disabled = sizeIndex === SIZES.length - 1;
    try {
      localStorage.setItem(SIZE_KEY, String(SIZES[sizeIndex]));
    } catch (e) {
      /* ignore */
    }
  }

  fontDown.addEventListener('click', () => {
    if (sizeIndex > 0) { sizeIndex -= 1; applyTextSize(); toast('Text size: ' + Math.round(SIZES[sizeIndex] * 100) + '%'); }
  });
  fontUp.addEventListener('click', () => {
    if (sizeIndex < SIZES.length - 1) { sizeIndex += 1; applyTextSize(); toast('Text size: ' + Math.round(SIZES[sizeIndex] * 100) + '%'); }
  });

  /* ---------- share ---------- */
  const shareUrl = location.origin + location.pathname;
  const shareTitle = 'MentorPath · Club mentoring';
  const shareText = 'A simple club mentoring guide: what a mentor does, how to mentor, and how to ask for a mentor.';
  const encUrl = encodeURIComponent(shareUrl);
  const encText = encodeURIComponent(shareText);

  $('#shareWhatsApp').href = 'https://wa.me/?text=' + encodeURIComponent(shareText + ' ' + shareUrl);
  $('#shareTelegram').href = 'https://t.me/share/url?url=' + encUrl + '&text=' + encText;
  $('#shareX').href = 'https://twitter.com/intent/tweet?url=' + encUrl + '&text=' + encText;
  $('#shareLinkedIn').href = 'https://www.linkedin.com/sharing/share-offsite/?url=' + encUrl;

  const shareNative = $('#shareNative');
  if (navigator.share) {
    shareNative.addEventListener('click', () => {
      navigator.share({ title: shareTitle, text: shareText, url: shareUrl }).catch(() => {});
    });
  } else {
    shareNative.hidden = true;
  }

  $('#shareCopy').addEventListener('click', () => {
    const done = () => toast('Link copied');
    const fallback = () => {
      const box = document.createElement('textarea');
      box.value = shareUrl;
      box.setAttribute('readonly', '');
      box.style.position = 'fixed';
      box.style.opacity = '0';
      document.body.append(box);
      box.select();
      try { document.execCommand('copy'); done(); } catch (e) { toast('Copy failed. Select the address bar.'); }
      box.remove();
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(shareUrl).then(done, fallback);
    } else {
      fallback();
    }
  });

  /* ---------- routing ---------- */
  const tabs = $$('.tab');

  function show(view, updateHash) {
    if (VIEWS.indexOf(view) === -1) view = 'home';
    VIEWS.forEach((name) => {
      const section = document.getElementById(name);
      if (section) section.hidden = name !== view;
    });
    tabs.forEach((tab) => {
      const active = tab.dataset.view === view;
      if (active) tab.setAttribute('aria-current', 'page');
      else tab.removeAttribute('aria-current');
    });
    if (updateHash && location.hash !== '#' + view) {
      history.replaceState(null, '', '#' + view);
    }
    window.scrollTo(0, 0);
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => show(tab.dataset.view, true));
  });

  $$('[data-goto]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      show(link.dataset.goto, true);
    });
  });

  window.addEventListener('hashchange', () => {
    show(location.hash.replace('#', ''), false);
  });

  /* ---------- start ---------- */
  applyTextSize();
  updateSteps();
  updateReady();
  renderRequests();
  show(location.hash.replace('#', '') || 'home', false);
})();
