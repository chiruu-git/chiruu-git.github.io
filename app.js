const filterButtons = [...document.querySelectorAll('[data-filter]')];
const cards = [...document.querySelectorAll('.project')];
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const activeMotion = new Set();
function animateElement(element, frames, options) {
  if (reduced.matches || typeof element.animate !== 'function') return null;
  const animation = element.animate(frames, options);
  activeMotion.add(animation);
  animation.finished.then(
    () => activeMotion.delete(animation),
    () => activeMotion.delete(animation)
  );
  return animation;
}
function clearMotion() {
  activeMotion.forEach(animation => animation.cancel());
  activeMotion.clear();
  document.querySelectorAll('.project-exit').forEach(node => node.remove());
}
function filterProjects(filter) {
  // Capture the current visual positions, including any in-flight movement.
  const before = new Map(cards.filter(card => !card.hidden).map(card => [card, card.getBoundingClientRect()]));
  clearMotion();
  const canAnimate = !reduced.matches && typeof Element.prototype.animate === 'function';
  if (canAnimate) {
    cards.forEach(card => {
      const rect = before.get(card);
      const leaving = filter !== 'all' && !card.dataset.category.split(' ').includes(filter);
      if (!rect || !leaving || rect.bottom < 0 || rect.top > window.innerHeight) return;
      // An inert, temporary visual copy lets the grid reflow immediately.
      const ghost = card.cloneNode(true);
      ghost.classList.add('project-exit');
      ghost.setAttribute('aria-hidden', 'true');
      ghost.setAttribute('inert', '');
      ghost.removeAttribute('id');
      Object.assign(ghost.style, {
        position: 'fixed', left: rect.left + 'px', top: rect.top + 'px',
        width: rect.width + 'px', height: rect.height + 'px',
        margin: '0', zIndex: '4', pointerEvents: 'none', transform: 'none'
      });
      document.body.append(ghost);
      const animation = animateElement(ghost, [
        {opacity: 1, transform: 'scale(1)'},
        {opacity: 0, transform: 'scale(.97)'}
      ], {duration: 160, easing: 'ease-out'});
      if (animation) animation.finished.then(() => ghost.remove(), () => ghost.remove());
      else ghost.remove();
    });
  }
  cards.forEach(card => {
    card.hidden = filter !== 'all' && !card.dataset.category.split(' ').includes(filter);
  });
  updateCount();
  if (!canAnimate) return;
  cards.filter(card => !card.hidden).forEach(card => {
    const previous = before.get(card);
    const next = card.getBoundingClientRect();
    if (next.bottom < 0 || next.top > window.innerHeight) return;
    if (!previous) {
      animateElement(card, [
        {opacity: 0, transform: 'translateY(10px) scale(.985)'},
        {opacity: 1, transform: 'translateY(0) scale(1)'}
      ], {duration: 260, easing: 'cubic-bezier(.2,.7,.2,1)'});
      return;
    }
    const x = previous.left - next.left;
    const y = previous.top - next.top;
    if (Math.abs(x) + Math.abs(y) > 1) {
      animateElement(card, [
        {transform: 'translate(' + x + 'px,' + y + 'px)'},
        {transform: 'translate(0,0)'}
      ], {duration: 300, easing: 'cubic-bezier(.2,.7,.2,1)'});
    }
  });
}
const projects = {
  amip: {
    title: 'Autonomous Meeting Intelligence Platform',
    label: '01 / MAJOR PROJECT · TEAM OF 4',
    description: 'A full-stack platform that turns uploaded or live meeting audio into structured, searchable meeting intelligence.',
    flow: ['Meeting audio', 'Transcription', 'Gemini analysis', 'Search & follow-up'],
    highlights: [
      'Extracts summaries, action items, decisions and risks with Pydantic validation.',
      'Tracks tasks and supports email minutes, reminders, calendar, GitHub and Jira integrations.',
      'Searches across meetings using ChromaDB and cites the meeting and timestamp.',
      'Redacts patterns matching passwords, API keys, card numbers and phone numbers before LLM processing.'
    ],
    url: 'https://github.com/chiruu-git/Meeting-Intelligence'
  },
  campus: {
    title: 'NIE Campus Connect',
    label: '02 / CAMPUS CHATBOT',
    description: 'A WhatsApp and web chatbot for student questions about timetables, faculty, clubs, hostels and admissions.',
    flow: ['Student question', 'Flask API', 'MySQL + Gemini', 'Answer'],
    highlights: ['Integrated Gemini for natural-language queries.', 'Connected campus data through a Flask REST API.', 'Supported WhatsApp through Twilio and a web interface.'],
    url: 'https://github.com/chiruu-git/NIECampusConnect'
  },
  rag: {
    title: 'Local RAG DOC',
    label: '03 / OFFLINE DOCUMENT Q&A',
    description: 'An offline document question-answering app using local models, with citations back to source pages.',
    flow: ['Documents', 'Chunk & embed', 'SQLite search', 'Cited answer'],
    highlights: ['Handles PDF, DOCX, TXT and Markdown files.', 'Uses Ollama, Qwen3 and Nomic-Embed-Text with NumPy cosine similarity.', 'Includes persistent chat history, relevance scores and SHA-256 duplicate detection.'],
    url: 'https://github.com/chiruu-git/ragDoc'
  },
  expense: {
    title: 'Expense Tracker AI',
    label: '04 / FINANCE APP',
    description: 'A personal expense tracker built with the MERN stack and an AI advisor.',
    flow: ['Expenses', 'Web application', 'Data storage', 'AI advisor'],
    highlights: ['Built around React, Node.js, Express and MongoDB.', 'Combines expense tracking with an AI advisor.'],
    url: 'https://github.com/chiruu-git/expense-tracker-ai'
  },
  agri: {
    title: 'dynamic_agri',
    label: '05 / AGRICULTURE',
    description: 'An agriculture-focused JavaScript web project.',
    flow: ['Agriculture', 'Web interface', 'JavaScript'],
    highlights: ['Explore the repository for implementation details and source code.'],
    url: 'https://github.com/chiruu-git/dynamic_agri'
  }
};
function updateCount() {
  const n = cards.filter(card => !card.hidden).length;
  document.querySelector('#result-count').textContent = n + (n === 1 ? ' project' : ' projects');
}
filterButtons.forEach(button => button.addEventListener('click', () => {
  if (button.getAttribute('aria-pressed') === 'true') return;
  filterButtons.forEach(item => {
    const selected = item === button;
    item.classList.toggle('active', selected);
    item.setAttribute('aria-pressed', String(selected));
  });
  filterProjects(button.dataset.filter);
}));
const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('#navigation');
function closeMenu() {
  menu.setAttribute('aria-expanded', 'false');
  nav.classList.remove('open');
}
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menu.focus();
  }
});
const dialog = document.querySelector('#project-dialog');
const projectKeys = Object.keys(projects);
let currentProject = 0;
let opener;
let projectContentMotion;
function showProject(key) {
  const project = projects[key];
  const wasOpen = dialog.open;
  currentProject = projectKeys.indexOf(key);
  document.querySelector('#dialog-label').textContent = project.label;
  document.querySelector('#dialog-title').textContent = project.title;
  document.querySelector('#dialog-description').textContent = project.description;
  const flow = document.querySelector('#dialog-flow');
  flow.replaceChildren();
  project.flow.forEach((step, i) => {
    if (i) {
      const arrow = document.createElement('span');
      arrow.className = 'flow-arrow';
      arrow.textContent = '→';
      flow.append(arrow);
    }
    const item = document.createElement('span');
    item.className = 'flow-step';
    item.textContent = step;
    flow.append(item);
  });
  const list = document.querySelector('#dialog-highlights');
  list.replaceChildren(...project.highlights.map(text => {
    const item = document.createElement('li');
    item.textContent = text;
    return item;
  }));
  document.querySelector('#dialog-link').href = project.url;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  if (wasOpen) {
    if (projectContentMotion) projectContentMotion.cancel();
    projectContentMotion = animateElement(dialog.querySelector('.dialog-inner'), [
      {opacity: .35, transform: 'translateY(7px)'},
      {opacity: 1, transform: 'translateY(0)'}
    ], {duration: 220, easing: 'ease-out'});
  }
}
document.querySelectorAll('[data-open]').forEach(button => button.addEventListener('click', () => {
  opener = button;
  showProject(button.dataset.open);
}));
document.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
document.querySelector('#next-project').addEventListener('click', () => showProject(projectKeys[(currentProject + 1) % projectKeys.length]));
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
dialog.addEventListener('close', () => {
  if (projectContentMotion) projectContentMotion.cancel();
  if (opener) opener.focus();
});
const tabs = [...document.querySelectorAll('[role="tab"]')];
function selectTab(tab, focus = false) {
  tabs.forEach(item => {
    const active = item === tab;
    item.setAttribute('aria-selected', String(active));
    item.tabIndex = active ? 0 : -1;
    document.getElementById(item.getAttribute('aria-controls')).hidden = !active;
  });
  if (focus) tab.focus();
}
tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', event => {
    let next;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % tabs.length;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index + tabs.length - 1) % tabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = tabs.length - 1;
    if (next !== undefined) { event.preventDefault(); selectTab(tabs[next], true); }
  });
});
const progress = document.querySelector('.scroll-progress');
const sectionLinks = [...nav.querySelectorAll('a[href^="#"]')];
function updateProgress() {
  const range = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.transform = 'scaleX(' + (range > 0 ? window.scrollY / range : 0) + ')';
  let active;
  sectionLinks.forEach(link => {
    const section = document.getElementById(link.getAttribute('href').slice(1));
    if (section && section.getBoundingClientRect().top <= 130) active = link;
  });
  sectionLinks.forEach(link => {
    link.classList.toggle('current', link === active);
    if (link === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', updateProgress, {passive:true});
window.addEventListener('resize', updateProgress);
updateProgress();
const art = document.querySelector('.hero-art');
if (!reduced.matches) {
  art.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch') return;
    const box = art.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - .5;
    const y = (event.clientY - box.top) / box.height - .5;
    art.style.setProperty('--tilt-x', (-y * 8) + 'deg');
    art.style.setProperty('--tilt-y', (x * 8) + 'deg');
    art.style.setProperty('--parallax-x', (x * 22) + 'px');
    art.style.setProperty('--parallax-y', (y * 16) + 'px');
  });
  art.addEventListener('pointerleave', () => {
    art.style.setProperty('--tilt-x', '0deg');
    art.style.setProperty('--tilt-y', '0deg');
    art.style.setProperty('--parallax-x', '0px');
    art.style.setProperty('--parallax-y', '0px');
  });
}
// Enhance fine-pointer devices while keeping the native cursor and controls.
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
let stopPointerMotion = () => {};
function configurePointerMotion() {
  stopPointerMotion();
  stopPointerMotion = () => {};
  if (!finePointer.matches || reduced.matches) return;
  const cursor = document.createElement('div');
  cursor.className = 'cursor-follow';
  cursor.setAttribute('aria-hidden', 'true');
  cursor.append(document.createElement('span'));
  document.body.append(cursor);
  let x = 0, y = 0, targetX = 0, targetY = 0, frame = 0, visible = false;
  function draw() {
    if (!visible) { frame = 0; return; }
    x += (targetX - x) * .22;
    y += (targetY - y) * .22;
    cursor.style.transform = 'translate3d(' + (x - 16) + 'px,' + (y - 16) + 'px,0)';
    if (Math.abs(targetX - x) + Math.abs(targetY - y) > .2) frame = requestAnimationFrame(draw);
    else frame = 0;
  }
  function move(event) {
    if (event.pointerType && event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
    targetX = event.clientX;
    targetY = event.clientY;
    if (!visible) {
      x = targetX; y = targetY; visible = true;
      cursor.classList.add('is-visible');
    }
    const interactive = event.target instanceof Element && !!event.target.closest('a,button,summary');
    cursor.classList.toggle('over-control', interactive);
    cursor.classList.toggle('over-dialog', event.target instanceof Element && !!event.target.closest('dialog'));
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function hide() {
    visible = false;
    cursor.classList.remove('is-visible', 'over-control');
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
  }
  function magneticMove(event) {
    const button = event.currentTarget;
    const box = button.getBoundingClientRect();
    button.style.setProperty('--mag-x', ((event.clientX - box.left) / box.width - .5) * 7 + 'px');
    button.style.setProperty('--mag-y', ((event.clientY - box.top) / box.height - .5) * 5 + 'px');
  }
  function magneticLeave(event) {
    event.currentTarget.style.removeProperty('--mag-x');
    event.currentTarget.style.removeProperty('--mag-y');
  }
  const buttons = [...document.querySelectorAll('.actions .button, .nav-contact')];
  const artwork = [...document.querySelectorAll('.project-art')];
  function artMove(event) {
    const element = event.currentTarget;
    const box = element.getBoundingClientRect();
    element.style.setProperty('--art-x', ((event.clientX - box.left) / box.width - .5) * 12 + 'px');
    element.style.setProperty('--art-y', ((event.clientY - box.top) / box.height - .5) * 8 + 'px');
  }
  function artLeave(event) {
    event.currentTarget.style.removeProperty('--art-x');
    event.currentTarget.style.removeProperty('--art-y');
  }
  artwork.forEach(element => {
    element.addEventListener('pointermove', artMove);
    element.addEventListener('pointerleave', artLeave);
  });
  buttons.forEach(button => {
    button.addEventListener('pointermove', magneticMove);
    button.addEventListener('pointerleave', magneticLeave);
  });
  window.addEventListener('pointermove', move, {passive: true});
  document.documentElement.addEventListener('pointerleave', hide);
  window.addEventListener('blur', hide);
  stopPointerMotion = () => {
    hide();
    cursor.remove();
    buttons.forEach(button => {
      button.removeEventListener('pointermove', magneticMove);
      button.removeEventListener('pointerleave', magneticLeave);
      button.style.removeProperty('--mag-x');
      button.style.removeProperty('--mag-y');
    });
    artwork.forEach(element => {
      element.removeEventListener('pointermove', artMove);
      element.removeEventListener('pointerleave', artLeave);
      element.style.removeProperty('--art-x');
      element.style.removeProperty('--art-y');
    });
    window.removeEventListener('pointermove', move);
    document.documentElement.removeEventListener('pointerleave', hide);
    window.removeEventListener('blur', hide);
  };
}
configurePointerMotion();
if (typeof finePointer.addEventListener === 'function') finePointer.addEventListener('change', configurePointerMotion);
if (typeof reduced.addEventListener === 'function') reduced.addEventListener('change', configurePointerMotion);
// Reveal supporting sections once as they enter the viewport. Content remains
// visible when JavaScript or IntersectionObserver is unavailable.
let revealObserver;
if (!reduced.matches && 'IntersectionObserver' in window) {
  revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-revealed');
      revealObserver.unobserve(entry.target);
    });
  }, {threshold: 0.08, rootMargin: '0px 0px -24px 0px'});
  document.querySelectorAll('.section-head, .about, .stack-grid, .coding-profile, .experience-layout, .contact-inner')
    .forEach(element => {
      if (element.getBoundingClientRect().top < window.innerHeight) return;
      element.classList.add('reveal-ready');
      revealObserver.observe(element);
    });
}
if (typeof reduced.addEventListener === 'function') {
  reduced.addEventListener('change', () => {
    if (!reduced.matches) return;
    clearMotion();
    if (revealObserver) revealObserver.disconnect();
    document.querySelectorAll('.reveal-ready').forEach(element => element.classList.remove('reveal-ready'));
  });
}
document.querySelector('#year').textContent = new Date().getFullYear();
updateCount();
