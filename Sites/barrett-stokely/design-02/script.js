const body = document.body;
const menuButton = document.querySelector('#menu-button');
const menu = document.querySelector('#site-menu');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let transitionBusy = false;

function setMenu(open) {
  menu.classList.toggle('open', open);
  body.classList.toggle('menu-open', open);
  body.classList.toggle('menu-preview', open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  syncHeroVideo();
}

function changeMenu(open) {
  if (transitionBusy || open === menu.classList.contains('open')) return;
  if (reducedMotion.matches) {
    setMenu(open);
    return;
  }

  transitionBusy = true;
  if (open) body.classList.add('menu-preview');
  body.classList.remove('curtain-reveal');
  body.classList.add('curtain-cover');

  window.setTimeout(() => {
    setMenu(open);
    body.classList.remove('curtain-cover');
    body.classList.add('curtain-reveal');
    window.setTimeout(() => {
      body.classList.remove('curtain-reveal');
      transitionBusy = false;
      if (!open) menuButton.focus();
    }, 1100);
  }, 890);
}

menuButton.addEventListener('click', () => changeMenu(!menu.classList.contains('open')));
menu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  if (menu.classList.contains('open')) changeMenu(false);
}));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) changeMenu(false);
});

if (!reducedMotion.matches) {
  transitionBusy = true;
  body.classList.add('page-loading', 'intro-active');
  window.setTimeout(() => body.classList.add('intro-playing'), 80);
  window.setTimeout(() => {
    body.classList.add('intro-exiting');
    body.classList.remove('page-loading');
  }, 3200);
  window.setTimeout(() => {
    body.classList.remove('intro-active', 'intro-playing', 'intro-exiting');
    transitionBusy = false;
  }, 4300);
}

const hero = document.querySelector('.hero');
const heroSlides = [...hero.querySelectorAll('.hero-slide')];
const heroCounters = [...hero.querySelectorAll('.hero-counters button')];
const heroChoices = [...hero.querySelectorAll('[data-hero-choice]')];
let currentHeroSlide = 0;
let heroAdvanceTimer;

function syncHeroVideo() {
  const canPlay = hero.dataset.heroMode === 'video' && !document.hidden && !menu.classList.contains('open');
  heroSlides.forEach((slide, index) => {
    const video = slide.querySelector('video');
    if (canPlay && index === currentHeroSlide) video.play().catch(() => {});
    else video.pause();
  });
}

function scheduleHeroAdvance() {
  window.clearTimeout(heroAdvanceTimer);
  if (reducedMotion.matches) return;
  heroAdvanceTimer = window.setTimeout(() => {
    if (!document.hidden && !menu.classList.contains('open')) {
      showHeroSlide((currentHeroSlide + 1) % heroSlides.length);
    } else {
      scheduleHeroAdvance();
    }
  }, hero.dataset.heroMode === 'video' ? 9000 : 7000);
}

function showHeroSlide(index) {
  if (index === currentHeroSlide) return;
  const previous = heroSlides[currentHeroSlide];
  const next = heroSlides[index];
  previous.classList.remove('is-active');
  previous.classList.add('is-leaving');
  next.classList.remove('is-leaving');
  next.classList.add('is-active');
  currentHeroSlide = index;
  heroCounters.forEach((counter, counterIndex) => {
    const active = counterIndex === index;
    counter.classList.toggle('is-active', active);
    counter.setAttribute('aria-current', String(active));
  });
  if (hero.dataset.heroMode === 'video') next.querySelector('video').currentTime = 0;
  syncHeroVideo();
  scheduleHeroAdvance();
  window.setTimeout(() => previous.classList.remove('is-leaving'), 1200);
}

function setHeroMode(mode) {
  if (mode === hero.dataset.heroMode) return;
  hero.dataset.heroMode = mode;
  heroChoices.forEach(choice => choice.setAttribute('aria-pressed', String(choice.dataset.heroChoice === mode)));
  heroCounters.forEach((counter, index) => counter.setAttribute('aria-label', `Show hero ${mode} ${index + 1}`));
  syncHeroVideo();
  scheduleHeroAdvance();
}

heroCounters.forEach((counter, index) => counter.addEventListener('click', () => showHeroSlide(index)));
heroChoices.forEach(choice => choice.addEventListener('click', () => setHeroMode(choice.dataset.heroChoice)));
document.addEventListener('visibilitychange', syncHeroVideo);
hero.dataset.heroMode = hero.dataset.heroMode === 'video' ? 'video' : 'image';
heroChoices.forEach(choice => choice.setAttribute('aria-pressed', String(choice.dataset.heroChoice === hero.dataset.heroMode)));
heroCounters.forEach((counter, index) => counter.setAttribute('aria-label', `Show hero ${hero.dataset.heroMode} ${index + 1}`));
syncHeroVideo();
window.setTimeout(scheduleHeroAdvance, reducedMotion.matches ? 0 : 4300);

const track = document.querySelector('#plan-track');
const previous = document.querySelector('#plan-prev');
const next = document.querySelector('#plan-next');

function updatePlanControls() {
  previous.disabled = track.scrollLeft <= 2;
  next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
}

function movePlans(direction) {
  const card = track.querySelector('.plan');
  const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
  track.scrollLeft += direction * (card.getBoundingClientRect().width + gap);
}

previous.addEventListener('click', () => movePlans(-1));
next.addEventListener('click', () => movePlans(1));
track.addEventListener('scroll', updatePlanControls, { passive: true });
window.addEventListener('resize', updatePlanControls);
updatePlanControls();

const amenities = document.querySelector('#amenities');
const amenityHeading = amenities.querySelector('.section-heading');
const amenityRows = [...amenities.querySelectorAll('.amenity-row')];
let amenityMotion = null;

function renderAmenityStage() {
  if (!amenityMotion) return;
  const { sectionTop, step, expanded, collapsed, gap } = amenityMotion;
  const progress = Math.max(0, Math.min(amenityRows.length - 1, (window.scrollY - sectionTop) / step));
  const collapseDistance = expanded + gap - collapsed;

  amenityRows.forEach((row, index) => {
    let previousCollapse = 0;
    for (let preceding = 0; preceding < index; preceding += 1) {
      previousCollapse += Math.max(0, Math.min(1, progress - preceding));
    }
    const collapse = Math.max(0, Math.min(1, progress - index));
    row.style.top = `${index * (expanded + gap) - previousCollapse * collapseDistance}px`;
    row.style.height = `${expanded - collapse * (expanded - collapsed)}px`;
    row.style.zIndex = String(index + 1);
    row.querySelector('.amenity-copy').style.opacity = String(1 - collapse);
    row.querySelector('.row-index').style.opacity = String(1 - collapse);
  });
}

function configureAmenityStage() {
  amenityMotion = null;
  amenities.classList.remove('is-animated');
  amenities.style.height = '';
  amenities.style.removeProperty('--amenity-list-top');
  amenityRows.forEach(row => {
    row.style.top = '';
    row.style.height = '';
    row.style.zIndex = '';
    row.querySelector('.amenity-copy').style.opacity = '';
    row.querySelector('.row-index').style.opacity = '';
  });

  if (window.innerWidth < 991 || reducedMotion.matches) return;
  amenities.classList.add('is-animated');
  const compact = window.innerHeight <= 750;
  const expanded = compact ? 220 : 260;
  const collapsed = compact ? 56 : 76;
  const gap = compact ? 18 : 24;
  const step = compact ? 290 : 340;
  const sectionStyle = getComputedStyle(amenities);
  const paddingTop = parseFloat(sectionStyle.paddingTop);
  const paddingBottom = parseFloat(sectionStyle.paddingBottom);
  const listTop = amenityHeading.offsetHeight + 24;
  if (listTop + (amenityRows.length - 1) * collapsed + expanded + 10 > window.innerHeight) {
    amenities.classList.remove('is-animated');
    return;
  }

  amenities.style.setProperty('--amenity-list-top', `${listTop}px`);
  amenities.style.height = `${window.innerHeight + (amenityRows.length - 1) * step + paddingTop + paddingBottom}px`;
  amenityMotion = {
    sectionTop: window.scrollY + amenities.getBoundingClientRect().top + paddingTop,
    step, expanded, collapsed, gap
  };
  renderAmenityStage();
}

configureAmenityStage();
window.addEventListener('scroll', renderAmenityStage, { passive: true });
window.addEventListener('resize', configureAmenityStage);
reducedMotion.addEventListener('change', configureAmenityStage);
document.fonts?.ready.then(configureAmenityStage);

const moveDate = document.querySelector('#hero-move-date');
const calendar = document.querySelector('#hero-calendar');
const calendarMonth = document.querySelector('#hero-calendar-month');
const calendarDays = document.querySelector('#hero-calendar-days');
const calendarPrev = calendar.querySelector('.hero-calendar-prev');
const calendarNext = calendar.querySelector('.hero-calendar-next');
const calendarDone = calendar.querySelector('.hero-calendar-done');
const today = new Date();
today.setHours(0, 0, 0, 0);
let selectedDate = new Date(today);
let visibleMonth = new Date(today.getFullYear(), today.getMonth(), 1);

function formatMoveDate(date) {
  return `${String(date.getMonth() + 1).padStart(2, '0')}/${String(date.getDate()).padStart(2, '0')}/${date.getFullYear()}`;
}

function renderCalendar() {
  calendarMonth.textContent = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(visibleMonth);
  calendarDays.replaceChildren();

  for (let blank = 0; blank < visibleMonth.getDay(); blank += 1) {
    calendarDays.append(document.createElement('span'));
  }

  const daysInMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + 1, 0).getDate();
  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), day);
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = String(day);
    button.disabled = date < today;
    button.setAttribute('aria-label', new Intl.DateTimeFormat('en-US', { dateStyle: 'full' }).format(date));
    if (date.getTime() === selectedDate.getTime()) button.classList.add('is-selected');
    button.addEventListener('click', () => {
      selectedDate = date;
      moveDate.value = formatMoveDate(date);
      renderCalendar();
    });
    calendarDays.append(button);
  }
}

function setCalendarOpen(open) {
  calendar.hidden = !open;
  moveDate.setAttribute('aria-expanded', String(open));
  if (open) {
    visibleMonth = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
    renderCalendar();
  }
}

moveDate.value = formatMoveDate(selectedDate);
moveDate.addEventListener('click', () => setCalendarOpen(calendar.hidden));
moveDate.addEventListener('keydown', event => {
  if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') {
    event.preventDefault();
    setCalendarOpen(true);
    calendarPrev.focus();
  }
});
calendarPrev.addEventListener('click', () => {
  visibleMonth.setMonth(visibleMonth.getMonth() - 1);
  renderCalendar();
});
calendarNext.addEventListener('click', () => {
  visibleMonth.setMonth(visibleMonth.getMonth() + 1);
  renderCalendar();
});
calendarDone.addEventListener('click', () => {
  setCalendarOpen(false);
  moveDate.focus();
});
document.addEventListener('click', event => {
  if (!event.target.closest('.hero-date-field')) setCalendarOpen(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !calendar.hidden) {
    setCalendarOpen(false);
    moveDate.focus();
  }
});

document.querySelector('#hero-search-form').addEventListener('submit', event => {
  event.preventDefault();
  track.scrollLeft = 0;
  updatePlanControls();

  const message = 'Explore all eight sample floor plans. Live availability has not been announced.';
  const heroStatus = document.querySelector('#hero-search-status');
  const planStatus = document.querySelector('#plan-search-status');
  heroStatus.textContent = message;
  heroStatus.hidden = false;
  planStatus.textContent = message;
  planStatus.hidden = false;
  document.querySelector('#floorplans').scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth' });
});

document.querySelector('.footer-to-top').addEventListener('click', event => {
  event.preventDefault();
  window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
});

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });
  document.querySelectorAll('.reveal').forEach(element => observer.observe(element));
} else {
  document.querySelectorAll('.reveal').forEach(element => element.classList.add('visible'));
}

const imageReveals = [...document.querySelectorAll('.image-reveal')];
if (!reducedMotion.matches && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('image-motion-ready');
  const queuedReveals = new WeakSet();
  function revealImage(frame) {
    if (queuedReveals.has(frame)) return;
    queuedReveals.add(frame);
    const image = frame.querySelector('img');
    const reveal = () => frame.classList.add('is-visible');
    if (image.complete) reveal();
    else {
      image.addEventListener('load', reveal, { once: true });
      image.addEventListener('error', reveal, { once: true });
    }
  }

  const imageObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      imageObserver.unobserve(entry.target);
      revealImage(entry.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.15 });

  function revealVisibleImages() {
    imageReveals.forEach(frame => {
      if (queuedReveals.has(frame)) return;
      const bounds = frame.getBoundingClientRect();
      if (bounds.top < window.innerHeight * .92 && bounds.bottom > 0) {
        imageObserver.unobserve(frame);
        revealImage(frame);
      }
    });
  }

  imageReveals.forEach(frame => imageObserver.observe(frame));
  window.addEventListener('scroll', revealVisibleImages, { passive: true });
  window.addEventListener('resize', revealVisibleImages);
  revealVisibleImages();
} else {
  imageReveals.forEach(frame => frame.classList.add('is-visible'));
}
