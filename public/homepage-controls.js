const $ = (root, selector) => root.querySelector(selector);
const all = (root, selector) => [...root.querySelectorAll(selector)];
const wrap = (index, length) => (index + length) % length;

function setupMenu() {
  const button = $(document, '.menu-toggle');
  const navigation = $(document, '#mobile-navigation');
  const [menuIcon, closeIcon] = all(button, '[data-menu-icon]');
  function setOpen(open) {
    navigation.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menuIcon.hidden = open;
    closeIcon.hidden = !open;
  }
  button.addEventListener('click', () => setOpen(navigation.hidden));
  navigation.addEventListener('click', event => { if (event.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !navigation.hidden) {
      setOpen(false);
      button.focus();
    }
  });
}

function setupVideo(frame, posters) {
  const video = $(frame, 'video');
  const cover = $(frame, '.video-cover');
  if (video.dataset.poster && posters) posters.observe(video);
  const showError = () => {
    if ($(frame, '.video-error')) return;
    const message = document.createElement('p');
    message.className = 'video-error';
    const link = document.createElement('a');
    link.href = $(video, 'source').src;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = 'Open the video directly';
    message.append('Unable to play? ', link, '.');
    frame.append(message);
  };
  video.addEventListener('error', showError);
  video.addEventListener('play', () => {
    video.controls = true;
    cover.hidden = true;
    $(frame, '.video-error')?.remove();
  });
  cover.addEventListener('click', () => { video.play().catch(showError); });
}

function setupArrows(root, go) {
  root.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      go(event.key === 'ArrowRight' ? 1 : -1);
    }
  });
}

function setupSwipe(root, go) {
  let start;
  root.addEventListener('touchstart', event => { start = event.changedTouches[0].clientX; }, { passive: true });
  root.addEventListener('touchcancel', () => { start = undefined; });
  root.addEventListener('touchend', event => {
    const distance = event.changedTouches[0].clientX - start;
    if (Math.abs(distance) > 45) go(distance < 0 ? 1 : -1);
    start = undefined;
  }, { passive: true });
}

function setupRenderGallery(gallery) {
  const stage = $(gallery, '.render-stage');
  const previous = $(stage, '.render-neighbour.previous');
  const next = $(stage, '.render-neighbour.next');
  const current = $(stage, '.render-current');
  const counter = $(gallery, '.render-caption span');
  const buttons = all(gallery, '.render-thumbnails button');
  const images = buttons.map(button => $(button, 'img').getAttribute('src').replace('-thumb.webp', '.webp'));
  let index = 0;
  function show(n) {
    index = wrap(n, images.length);
    previous.src = images[wrap(index - 1, images.length)];
    next.src = images[wrap(index + 1, images.length)];
    current.src = images[index];
    const description = buttons[index].getAttribute('aria-label').slice(5);
    current.alt = `Wisma Fermetec 3D design concept: ${description}`;
    counter.textContent = `${index + 1} / ${images.length}`;
    buttons.forEach((button, position) => button.setAttribute('aria-pressed', String(position === index)));
  }
  const go = step => show(index + step);
  $(stage, '.render-prev').addEventListener('click', () => go(-1));
  $(stage, '.render-next').addEventListener('click', () => go(1));
  buttons.forEach((button, position) => button.addEventListener('click', () => show(position)));
  setupArrows(gallery, go);
  setupSwipe(stage, go);
  const tilt = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  stage.addEventListener('pointermove', event => {
    if (!tilt.matches) return;
    const bounds = stage.getBoundingClientRect();
    stage.style.setProperty('--tilt-x', `${(0.5 - (event.clientY - bounds.top) / bounds.height) * 5}deg`);
    stage.style.setProperty('--tilt-y', `${((event.clientX - bounds.left) / bounds.width - 0.5) * 6}deg`);
  });
  stage.addEventListener('pointerleave', () => {
    stage.style.removeProperty('--tilt-x');
    stage.style.removeProperty('--tilt-y');
  });
}

function setImage(element, image) {
  element.src = image.src;
  element.alt = image.alt;
  element.width = image.width;
  element.height = image.height;
}

function openProject(project, initialIndex, trigger) {
  const dialog = $(document, '#project-lightbox-template').content.firstElementChild.cloneNode(true);
  const stage = $(dialog, '.lightbox-image');
  const image = $(stage, 'img');
  const counter = $(dialog, '.lightbox-controls span');
  const strip = $(dialog, '.lightbox-thumbnails');
  const [previous, next] = all(dialog, '.lightbox-controls button');
  const close = $(dialog, '.lightbox-header button');
  const enquiry = $(dialog, '.lightbox-enquiry');
  let index = initialIndex;

  $(dialog, 'h2').textContent = project.title;
  $(dialog, '.lightbox-header p').textContent = project.location;
  enquiry.href = project.enquiry;
  const thumbnails = project.images.map((photo, position) => {
    const button = document.createElement('button');
    const thumbnail = document.createElement('img');
    button.type = 'button';
    button.setAttribute('aria-label', `Show image ${position + 1}`);
    thumbnail.loading = 'lazy';
    thumbnail.alt = '';
    thumbnail.src = photo.src;
    button.append(thumbnail);
    button.addEventListener('click', () => show(position));
    strip.append(button);
    return button;
  });
  function show(n) {
    index = wrap(n, project.images.length);
    setImage(image, project.images[index]);
    counter.textContent = `Image ${index + 1} of ${project.images.length}`;
    thumbnails.forEach((button, position) => button.setAttribute('aria-pressed', String(position === index)));
  }
  const go = step => show(index + step);
  setupArrows(dialog, go);
  setupSwipe(stage, go);
  previous.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));
  close.addEventListener('click', () => dialog.close());
  const overflow = document.body.style.overflow;
  dialog.addEventListener('close', () => {
    document.body.style.overflow = overflow;
    dialog.remove();
    trigger.focus();
  }, { once: true });
  show(index);
  document.body.append(dialog);
  dialog.showModal();
  document.body.style.overflow = 'hidden';
}

function setupProjectCard(card, project) {
  const stage = $(card, '.project-image-wrap');
  const photo = $(stage, '.project-image-button');
  const image = $(photo, 'img');
  const counter = $(stage, '.project-count');
  let index = 0;
  function go(step) {
    index = wrap(index + step, project.images.length);
    setImage(image, project.images[index]);
    photo.setAttribute('aria-label', `Enlarge ${project.title}, image ${index + 1}`);
    counter.textContent = `${index + 1} / ${project.images.length}`;
  }
  $(stage, '.project-prev').addEventListener('click', () => go(-1));
  $(stage, '.project-next').addEventListener('click', () => go(1));
  for (const button of all(card, '.project-image-button, h3 button, .project-meta button')) {
    button.addEventListener('click', () => openProject(project, index, button));
  }
  setupSwipe(stage, go);
  setupArrows(stage, go);
}

function setupAnalytics(measurementId) {
  if (!measurementId || !['promanagebuilders.com', 'www.promanagebuilders.com'].includes(location.hostname)) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', measurementId, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });
  document.addEventListener('click', event => {
    const anchor = event.target instanceof Element && event.target.closest('a[href]');
    if (!anchor) return;
    const url = new URL(anchor.href);
    let method;
    if (url.protocol === 'tel:') method = 'phone';
    if (url.protocol === 'mailto:') method = 'email';
    if (url.protocol === 'https:' && ['wa.me', 'api.whatsapp.com', 'web.whatsapp.com'].includes(url.hostname)) method = 'whatsapp';
    if (url.protocol === 'https:' && (url.hostname === 'maps.google.com' || (url.hostname === 'www.google.com' && url.pathname.startsWith('/maps')))) method = 'directions';
    if (method) window.gtag('event', `${method}_click`, { send_to: measurementId, contact_source: 'link', page_path: location.pathname });
  });
  function load() {
    const script = document.createElement('script');
    script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
    document.head.append(script);
  }
  function afterLoad() {
    if (window.requestIdleCallback) window.requestIdleCallback(load, { timeout: 1000 });
    else window.setTimeout(load, 0);
  }
  if (document.readyState === 'complete') afterLoad();
  else window.addEventListener('load', afterLoad, { once: true });
}

setupMenu();
const posters = new IntersectionObserver((entries, observer) => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) continue;
    target.poster = target.dataset.poster;
    observer.unobserve(target);
  }
}, { rootMargin: '500px 0px' });
all(document, '.video-frame').forEach(frame => setupVideo(frame, posters));
setupRenderGallery($(document, '.render-gallery'));
const data = $(document, '#featured-project-data');
const projects = JSON.parse(data.textContent);
all(document, '.featured-card').forEach((card, index) => setupProjectCard(card, projects[index]));
setupAnalytics(data.dataset.measurementId);
