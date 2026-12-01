const photos = [
  { src: 'assets/cairo-living.jpg', alt: 'Illustrative contemporary living space', caption: 'Living inspiration' },
  { src: 'assets/cairo-kitchen.jpg', alt: 'Illustrative kitchen and dining space', caption: 'Kitchen inspiration' },
  { src: 'assets/cairo-detail.jpg', alt: 'Illustrative interior detail', caption: 'Thoughtful details' },
  { src: 'assets/cairo-terrace.jpg', alt: 'Illustrative contemporary architecture', caption: 'Outdoor inspiration' },
  { src: 'assets/cairo-bedroom.jpg', alt: 'Illustrative bright bedroom', caption: 'Room to recharge' }
];

let currentPhoto = 0;
const lightbox = document.getElementById('lightbox');
const lightboxImage = document.getElementById('lightbox-image');
const lightboxCaption = document.getElementById('lightbox-caption');

function showPhoto(index) {
  currentPhoto = (index + photos.length) % photos.length;
  const photo = photos[currentPhoto];
  lightboxImage.src = photo.src;
  lightboxImage.alt = photo.alt;
  lightboxCaption.textContent = photo.caption;
}

document.querySelectorAll('[data-gallery-index]').forEach(button => button.addEventListener('click', () => {
  showPhoto(Number(button.dataset.galleryIndex));
  lightbox.showModal();
}));
document.getElementById('lightbox-close').addEventListener('click', () => lightbox.close());
document.getElementById('lightbox-prev').addEventListener('click', () => showPhoto(currentPhoto - 1));
document.getElementById('lightbox-next').addEventListener('click', () => showPhoto(currentPhoto + 1));
lightbox.addEventListener('click', event => { if (event.target === lightbox) lightbox.close(); });
document.addEventListener('keydown', event => {
  if (lightbox.open && event.key === 'ArrowRight') showPhoto(currentPhoto + 1);
  if (lightbox.open && event.key === 'ArrowLeft') showPhoto(currentPhoto - 1);
});

const today = new Date();
today.setHours(0, 0, 0, 0);
const localToday = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
const dateLabel = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' });
const fullDateLabel = new Intl.DateTimeFormat('en-US', { dateStyle: 'full' });
function isoDate(year, month, day) {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}
function dateFromIso(value) {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}
function initDatePicker(root) {
  const input = root.querySelector('input');
  const trigger = root.querySelector('.date-trigger');
  const display = root.querySelector('.date-display');
  const popup = root.querySelector('.calendar-popover');
  const heroShell = root.closest('.hero-search-shell');
  let selected = localToday;
  let view = new Date(today.getFullYear(), today.getMonth(), 1);
  popup.id = `${input.id}-calendar`;
  trigger.setAttribute('aria-controls', popup.id);
  popup.setAttribute('role', 'dialog');
  popup.setAttribute('aria-label', 'Choose a move-in date');
  popup.innerHTML = '<div class="calendar-head"><button type="button" class="calendar-month-button" data-cal-prev aria-label="Previous month">‹</button><span class="calendar-month"></span><button type="button" class="calendar-month-button" data-cal-next aria-label="Next month">›</button></div><div class="calendar-weekdays"><span>Su</span><span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span></div><div class="calendar-days"></div><button type="button" class="button-navy calendar-done">Done</button>';
  const days = popup.querySelector('.calendar-days');
  const previous = popup.querySelector('[data-cal-prev]');
  const next = popup.querySelector('[data-cal-next]');
  const setDate = value => {
    selected = value;
    input.value = value;
    const date = dateFromIso(value);
    display.textContent = `${String(date.getMonth() + 1).padStart(2, '0')}/${String(date.getDate()).padStart(2, '0')}/${date.getFullYear()}`;
    view = new Date(date.getFullYear(), date.getMonth(), 1);
    render();
  };
  function render() {
    const year = view.getFullYear();
    const month = view.getMonth();
    popup.querySelector('.calendar-month').textContent = dateLabel.format(view);
    previous.disabled = year === today.getFullYear() && month === today.getMonth();
    days.replaceChildren();
    for (let empty = 0; empty < view.getDay(); empty++) {
      const spacer = document.createElement('span');
      spacer.setAttribute('aria-hidden', 'true');
      days.append(spacer);
    }
    const count = new Date(year, month + 1, 0).getDate();
    for (let day = 1; day <= count; day++) {
      const date = new Date(year, month, day);
      const value = isoDate(year, month, day);
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'calendar-day';
      button.textContent = String(day);
      button.disabled = date < today;
      button.setAttribute('aria-label', fullDateLabel.format(date));
      if (value === selected) { button.classList.add('is-selected'); button.setAttribute('aria-pressed', 'true'); }
      if (value === localToday) button.classList.add('is-today');
      button.addEventListener('click', () => setDate(value));
      days.append(button);
    }
  }
  function close(restoreFocus = false) {
    popup.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    if (heroShell) { heroShell.classList.remove('calendar-pinned'); heroShell.closest('.hero').classList.remove('calendar-open'); }
    if (restoreFocus) trigger.focus();
  }
  trigger.addEventListener('click', () => {
    if (!popup.hidden) { close(); return; }
    popup.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
    if (heroShell) { heroShell.classList.add('calendar-pinned'); heroShell.closest('.hero').classList.add('calendar-open'); }
    render();
  });
  previous.addEventListener('click', () => { view = new Date(view.getFullYear(), view.getMonth() - 1, 1); render(); });
  next.addEventListener('click', () => { view = new Date(view.getFullYear(), view.getMonth() + 1, 1); render(); });
  popup.querySelector('.calendar-done').addEventListener('click', () => close(true));
  document.addEventListener('click', event => { if (!root.contains(event.target)) close(); });
  root.addEventListener('keydown', event => { if (event.key === 'Escape') { close(true); event.stopPropagation(); } });
  setDate(localToday);
  return { setDate, close, input };
}
const heroPicker = initDatePicker(document.querySelector('.hero-search-form [data-date-picker]'));
const availabilityPicker = initDatePicker(document.querySelector('#availability-form [data-date-picker]'));
const availabilityForm = document.getElementById('availability-form');
document.getElementById('hero-search-form').addEventListener('submit', event => {
  event.preventDefault();
  heroPicker.close();
  availabilityPicker.setDate(heroPicker.input.value);
  availabilityForm.requestSubmit();
  document.getElementById('availability').scrollIntoView({ behavior: 'smooth' });
});
availabilityForm.addEventListener('submit', event => {
  event.preventDefault();
  document.getElementById('availability-status').hidden = false;
});

const planSection = document.getElementById('floorplans');
const planTrack = planSection.querySelector('.plan-grid');
const conciergeSection = document.getElementById('amenities');
const conciergeTrack = document.getElementById('concierge-track');
const conciergeViewport = conciergeSection.querySelector('.concierge-sticky');
const reduceScrollMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const photoGrid = document.querySelector('.photo-gallery-grid');
if ('IntersectionObserver' in window && !reduceScrollMotion.matches) {
  const tiles = [...photoGrid.querySelectorAll('.photo-tile')];
  photoGrid.classList.add('is-sequenced');
  const photoObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    photoObserver.unobserve(entry.target);
    const tile = entry.target;
    const image = tile.querySelector('img');
    const ready = image.complete ? Promise.resolve() : new Promise(resolve => {
      image.addEventListener('load', resolve, { once: true });
      image.addEventListener('error', resolve, { once: true });
    });
    ready.then(() => tile.classList.add('is-visible'));
  }), { threshold: .12, rootMargin: '0px 0px -5% 0px' });
  tiles.forEach((tile, index) => {
    tile.style.setProperty('--gallery-delay', `${index * 120}ms`);
    photoObserver.observe(tile);
  });
}
if (!reduceScrollMotion.matches) {
  let conciergeFrame = 0;
  const updateConciergeScroll = () => {
    conciergeFrame = 0;
    const bounds = conciergeSection.getBoundingClientRect();
    if (bounds.bottom < 0 || bounds.top > window.innerHeight) return;
    const travel = Math.max(1, bounds.height - window.innerHeight);
    const progress = Math.max(0, Math.min(1, -bounds.top / travel));
    const horizontalTravel = Math.max(0, conciergeTrack.scrollWidth - conciergeViewport.clientWidth);
    conciergeTrack.style.transform = `translate3d(${-horizontalTravel * progress}px, 0, 0)`;
  };
  const queueConciergeScroll = () => {
    if (!conciergeFrame) conciergeFrame = window.requestAnimationFrame(updateConciergeScroll);
  };
  window.addEventListener('scroll', queueConciergeScroll, { passive: true });
  window.addEventListener('resize', queueConciergeScroll);
  queueConciergeScroll();
}

const planPrev = document.getElementById('plan-prev');
const planNext = document.getElementById('plan-next');
function updatePlanNav() {
  const end = Math.max(0, planTrack.scrollWidth - planTrack.clientWidth);
  planPrev.disabled = planTrack.scrollLeft <= 2;
  planNext.disabled = planTrack.scrollLeft >= end - 2;
}
function movePlan(direction) {
  const card = planTrack.querySelector('.plan');
  const gap = parseFloat(getComputedStyle(planTrack).columnGap) || 0;
  planTrack.scrollBy({ left: direction * (card.getBoundingClientRect().width + gap), behavior: reduceScrollMotion.matches ? 'auto' : 'smooth' });
}
planPrev.addEventListener('click', () => movePlan(-1));
planNext.addEventListener('click', () => movePlan(1));
planTrack.addEventListener('scroll', updatePlanNav, { passive: true });
window.addEventListener('resize', updatePlanNav);
updatePlanNav();

if (!reduceScrollMotion.matches) {
  const stackLayers = [...document.querySelectorAll('.stacked-sections > section')].slice(1).map(element => ({ element, top: null, offset: 0 }));
  let stackFrame = 0;
  function updateStackMotion() {
    let moving = false;
    stackLayers.forEach(layer => {
      const actualTop = layer.element.getBoundingClientRect().top - layer.offset;
      if (layer.top === null) layer.top = actualTop;
      layer.top += (actualTop - layer.top) * .18;
      layer.offset = layer.top - actualTop;
      if (Math.abs(layer.offset) < .4) { layer.top = actualTop; layer.offset = 0; }
      layer.element.style.transform = `translate3d(0, ${layer.offset}px, 0)`;
      if (Math.abs(layer.offset) > .4) moving = true;
    });
    stackFrame = moving ? requestAnimationFrame(updateStackMotion) : 0;
  }
  function queueStackMotion() {
    if (!stackFrame) stackFrame = requestAnimationFrame(updateStackMotion);
  }
  window.addEventListener('scroll', queueStackMotion, { passive: true });
  window.addEventListener('resize', () => {
    stackLayers.forEach(layer => { layer.top = null; layer.offset = 0; layer.element.style.transform = ''; });
    queueStackMotion();
  });
  queueStackMotion();
}

const menuToggle = document.getElementById('menu-toggle');
const nav = document.getElementById('site-nav');
const siteHeader = document.querySelector('.site-header');
let navScrollFrame = 0;
let originalHeaderHeight = siteHeader.offsetHeight;

function updateFloatingNav() {
  navScrollFrame = 0;
  siteHeader.classList.toggle('is-floating', window.scrollY >= originalHeaderHeight);
}

window.addEventListener('scroll', () => {
  if (!navScrollFrame) navScrollFrame = window.requestAnimationFrame(updateFloatingNav);
}, { passive: true });
window.addEventListener('resize', () => {
  siteHeader.classList.remove('is-floating');
  originalHeaderHeight = siteHeader.offsetHeight;
  updateFloatingNav();
});
updateFloatingNav();

menuToggle.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
});
nav.querySelectorAll('a, button').forEach(link => link.addEventListener('click', () => { nav.classList.remove('open'); menuToggle.setAttribute('aria-expanded', 'false'); menuToggle.setAttribute('aria-label', 'Open menu'); }));

if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const revealOnEntry = (entries, currentObserver) => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('visible'); currentObserver.unobserve(entry.target); }
  });
  const observer = new IntersectionObserver(revealOnEntry, { threshold: 0.12 });
  const stackObserver = new IntersectionObserver(revealOnEntry, { threshold: 0.28, rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.reveal').forEach(element => (element.closest('.stacked-sections') ? stackObserver : observer).observe(element));
} else document.querySelectorAll('.reveal').forEach(element => element.classList.add('visible'));

// Brand introduction and cinematic hero slider.
const brandIntro = document.getElementById('brand-intro');
const introRule = brandIntro.querySelector('.intro-rule');
const introTopPanel = brandIntro.querySelector('.intro-panel-top');
const skipIntro = document.getElementById('skip-intro');
const heroSlides = [...document.querySelectorAll('.hero-slide')];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let activeHero = 0;
let heroTimer;

function playActiveHero() {
  if (reducedMotion.matches || document.hidden) return;
  const video = heroSlides[activeHero].querySelector('video');
  video.currentTime = 0;
  video.play().catch(() => {});
  clearTimeout(heroTimer);
  heroTimer = window.setTimeout(() => selectHero((activeHero + 1) % heroSlides.length), 7000);
}

function selectHero(index) {
  activeHero = (index + heroSlides.length) % heroSlides.length;
  heroSlides.forEach((slide, slideIndex) => {
    const active = slideIndex === activeHero;
    slide.classList.toggle('active', active);
    if (!active) slide.querySelector('video').pause();
  });
  playActiveHero();
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) { clearTimeout(heroTimer); heroSlides[activeHero].querySelector('video').pause(); }
  else playActiveHero();
});

async function finishIntro() {
  if (!brandIntro.isConnected || brandIntro.classList.contains('is-splitting')) return;
  if (reducedMotion.matches) {
    brandIntro.remove();
    return;
  }

  brandIntro.classList.add('is-splitting');
  skipIntro.disabled = true;
  playActiveHero();

  const panelSlide = introTopPanel.getAnimations?.()[0];
  if (panelSlide) await panelSlide.finished.catch(() => {});
  brandIntro.remove();
}

skipIntro.addEventListener('click', finishIntro, { once: true });
const lineExpansion = reducedMotion.matches ? null : introRule.getAnimations?.()[0];
if (lineExpansion) lineExpansion.finished.then(finishIntro, finishIntro);
else finishIntro();

const conciergeCard = conciergeTrack.querySelector('.concierge-card');
const conciergeStep = () => conciergeCard.getBoundingClientRect().width + 22;
function moveConcierge(direction) {
  if (reduceScrollMotion.matches) {
    conciergeTrack.scrollBy({ left: direction * conciergeStep(), behavior: 'smooth' });
    return;
  }
  const bounds = conciergeSection.getBoundingClientRect();
  const verticalTravel = Math.max(1, bounds.height - window.innerHeight);
  const horizontalTravel = Math.max(1, conciergeTrack.scrollWidth - conciergeViewport.clientWidth);
  const currentProgress = Math.max(0, Math.min(1, -bounds.top / verticalTravel));
  const nextProgress = Math.max(0, Math.min(1, currentProgress + direction * conciergeStep() / horizontalTravel));
  window.scrollTo({ top: window.scrollY + bounds.top + nextProgress * verticalTravel, behavior: 'smooth' });
}
document.getElementById('concierge-prev').addEventListener('click', () => moveConcierge(-1));
document.getElementById('concierge-next').addEventListener('click', () => moveConcierge(1));

const tourDialog = document.getElementById('tour-dialog');
const tourPlan = document.getElementById('tour-plan');
const tourStatus = document.getElementById('tour-form-status');
document.querySelectorAll('[data-tour]').forEach(button => button.addEventListener('click', () => {
  tourPlan.value = button.dataset.plan || '';
  tourStatus.textContent = 'This is a design preview. No request will be sent.';
  tourDialog.showModal();
}));
document.getElementById('tour-dialog-close').addEventListener('click', () => tourDialog.close());
tourDialog.addEventListener('click', event => { if (event.target === tourDialog) tourDialog.close(); });
document.getElementById('tour-form').addEventListener('submit', event => {
  event.preventDefault();
  tourStatus.textContent = 'Preview complete. No request was sent; connect a leasing platform to activate this form.';
  event.target.reset();
});

const portalDialog = document.getElementById('portal-dialog');
document.querySelectorAll('[data-portal]').forEach(button => {
  button.addEventListener('click', () => portalDialog.showModal());
});
document.getElementById('resident-login-form').addEventListener('submit', event => {
  event.preventDefault();
  event.currentTarget.elements.password.value = '';
  portalDialog.showModal();
});
document.getElementById('portal-dialog-close').addEventListener('click', () => portalDialog.close());
portalDialog.addEventListener('click', event => { if (event.target === portalDialog) portalDialog.close(); });

const ratingsDialog = document.getElementById('ratings-dialog');
document.getElementById('show-ratings').addEventListener('click', () => ratingsDialog.showModal());

const ratingsStack = document.querySelector('.ratings-photo-stack');
const shuffleToggle = ratingsStack.querySelector('.ratings-shuffle-toggle');
shuffleToggle.hidden = false;
shuffleToggle.addEventListener('click', () => {
  const paused = ratingsStack.classList.toggle('is-paused');
  shuffleToggle.setAttribute('aria-label', paused ? 'Resume photo shuffle' : 'Pause photo shuffle');
});

if ('IntersectionObserver' in window) {
  const ratingsObserver = new IntersectionObserver(([entry]) => {
    ratingsStack.classList.toggle('is-in-view', entry.intersectionRatio >= .25);
  }, { threshold: .25 });
  ratingsObserver.observe(ratingsStack);
} else ratingsStack.classList.add('is-in-view');
