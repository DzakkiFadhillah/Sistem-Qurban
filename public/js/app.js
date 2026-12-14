const authForm = document.querySelector('#auth-form');
const authCard = document.querySelector('#auth-card');
const passwordForm = document.querySelector('#password-form');
const notice = document.querySelector('#notice');
const profileNotice = document.querySelector('#profile-notice');
const accountArea = document.querySelector('#account-area');
const appNav = document.querySelector('#app-nav');
const navToggle = document.querySelector('#nav-toggle');
const profileLogoutButton = document.querySelector('#profile-logout-button');
const siteHeader = document.querySelector('.brand');
const profileMenu = document.querySelector('#profile-menu');
const profileAccountName = document.querySelector('#profile-account-name');
const profileView = document.querySelector('#profile-view');
const profilePasswordView = document.querySelector('#profile-password-view');
const profileBackButton = document.querySelector('#profile-back-button');
const openPasswordViewButton = document.querySelector('#open-password-view');
const profilePhotoButton = document.querySelector('#profile-photo-button');
const profilePhotoInput = document.querySelector('#profile-photo-input');
const profilePhotoRemoveButton = document.querySelector('#profile-photo-remove');
const profileAvatarPhoto = document.querySelector('#profile-avatar-photo');
const profileAvatarIcon = document.querySelector('#profile-avatar-icon');
const profileTriggerPhoto = document.querySelector('#profile-trigger-photo');
const profileTriggerIcon = document.querySelector('#profile-trigger-icon');
const themeToggle = document.querySelector('#theme-toggle');
const PROFILE_PHOTO_KEY = 'qurban-profile-photo';
const title = document.querySelector('#form-title');
const eyebrow = document.querySelector('#form-eyebrow');
const description = document.querySelector('#form-description');
const passwordHint = document.querySelector('#password-hint');
const passwordInput = document.querySelector('#password');
const submitButton = document.querySelector('#submit-button');
const mainApp = document.querySelector('#main-app');
const cardForm = document.querySelector('#card-form');
const cardNotice = document.querySelector('#card-notice');
const cardYearInput = document.querySelector('#card-year');
const printArea = document.querySelector('#print-area');
const scanForm = document.querySelector('#scan-form');
const scanCodeInput = document.querySelector('#scan-code');
const scanYearInput = document.querySelector('#scan-year');
const scanNotice = document.querySelector('#scan-notice');
const registrationForm = document.querySelector('#registration-form');
const sacrificerFields = document.querySelector('#sacrificer-fields');
const slaughterFeeInput = document.querySelector('#slaughter-fee');
let csrfToken = '';
let mode = 'login';
let latestCards = [];
let previewPageIndex = 0;
let activeCard = null;
let activeRegistration = null;
let cardRevealObserver = null;
const dashboardCounterFrames = new Map();

document.querySelectorAll('[data-password-toggle]').forEach((button) => {
  button.addEventListener('click', () => {
    const input = document.getElementById(button.dataset.passwordToggle);
    if (!input) return;
    const isVisible = input.type === 'text';
    input.type = isVisible ? 'password' : 'text';
    button.setAttribute('aria-pressed', String(!isVisible));
    button.setAttribute(
      'aria-label',
      isVisible
        ? button.getAttribute('aria-label').replace('Sembunyikan', 'Tampilkan')
        : button.getAttribute('aria-label').replace('Tampilkan', 'Sembunyikan')
    );
  });
});

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function setTheme(theme) {
  const activeTheme = theme === 'dark' ? 'dark' : 'light';
  const isDark = activeTheme === 'dark';
  document.documentElement.dataset.theme = activeTheme;
  themeToggle.setAttribute('aria-pressed', String(isDark));
  const actionLabel = isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap';
  themeToggle.title = actionLabel;
  document.querySelector('meta[name="theme-color"]').content = isDark ? '#084226' : '#0d603b';
  localStorage.setItem('qurban-theme', activeTheme);
}

function initializeTheme() {
  const savedTheme = localStorage.getItem('qurban-theme');
  setTheme(savedTheme === 'dark' ? 'dark' : 'light');
  themeToggle.addEventListener('click', () => {
    setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
  });
}

function revealWords(element) {
  if (!element || !element.textContent || element.dataset.wordsAnimated === 'true') return;
  const words = element.textContent.trim().split(/\s+/);
  if (!words.length) return;
  element.textContent = '';
  words.forEach((word, index) => {
    const span = document.createElement('span');
    span.className = 'reveal-word';
    span.textContent = word;
    element.append(span);
    if (index < words.length - 1) element.append(document.createTextNode(' '));
  });
  element.dataset.wordsAnimated = 'true';
}

function startOpeningSplash() {
  const splash = document.querySelector('#opening-splash');
  const artwork = splash.querySelector('.opening-artwork');
  const logo = splash.querySelector('.opening-logo');
  const eyebrow = splash.querySelector('.opening-eyebrow');
  const title = splash.querySelector('.opening-title');
  const description = splash.querySelector('.opening-description');
  document.body.classList.add('opening');
  document.body.style.overflow = 'hidden';

  return new Promise((resolve) => {
    let completed = false;
    const finish = () => {
      if (completed) return;
      completed = true;
      splash.hidden = true;
      document.body.classList.remove('opening');
      document.body.style.overflow = '';
      resolve();
    };

    if (typeof window.gsap === 'undefined' || prefersReducedMotion()) {
      finish();
      return;
    }

    try {
      gsap.registerPlugin(ScrollTrigger);
      const timeline = gsap.timeline({
        onComplete: () => {
          try {
            gsap.to(splash, {
              opacity: 0,
              duration: 0.38,
              ease: 'power1.out',
              onComplete: finish,
              onInterrupt: finish
            });
          } catch (error) {
            console.error('Animasi pembuka gagal diselesaikan.', error);
            finish();
          }
        },
        onInterrupt: finish
      });

      timeline
        .fromTo(artwork, { scale: 1.05, opacity: 0 }, {
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.6,
          ease: 'power2.out'
        })
        .fromTo(logo, { y: 8, scale: 0.94, opacity: 0 }, {
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.36,
          ease: 'power2.out'
        }, '-=0.2')
        .fromTo(eyebrow, { y: 8, opacity: 0 }, {
          y: 0,
          opacity: 1,
          duration: 0.28,
          ease: 'power2.out'
        }, '-=0.08')
        .fromTo(title, { y: 10, opacity: 0 }, {
          y: 0,
          opacity: 1,
          duration: 0.42,
          ease: 'power2.out'
        }, '-=0.05')
        .fromTo(description, { y: 8, opacity: 0 }, {
          y: 0,
          opacity: 1,
          duration: 0.32,
          ease: 'power2.out'
        }, '-=0.08')
        .to({}, { duration: 0.62 });
    } catch (error) {
      console.error('Animasi pembuka gagal dijalankan.', error);
      finish();
    }
  });
}

function animateActivePanel(panel) {
  if (!panel || prefersReducedMotion()) return;

  const cards = Array.from(panel.querySelectorAll('.stat-card, .requirement-section, .detail-item, .registration-view, .registration-form'))
    .filter((card) => !card.closest('[hidden]'));
  if (cards.length && 'IntersectionObserver' in window) {
    try {
      if (!cardRevealObserver) {
        cardRevealObserver = new IntersectionObserver((entries, observer) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('motion-revealed');
            observer.unobserve(entry.target);
          });
        });
      }

      cards.forEach((card, index) => {
        if (card.dataset.revealObserved === 'true') return;
        card.dataset.revealObserved = 'true';
        card.style.setProperty('--reveal-delay', `${index * 80}ms`);
        card.classList.add('motion-reveal-pending');
        cardRevealObserver.observe(card);
      });
    } catch (error) {
      cards.forEach((card) => {
        card.classList.remove('motion-reveal-pending');
        card.style.removeProperty('--reveal-delay');
      });
      console.error('Animasi reveal kartu gagal dijalankan.', error);
    }
  }

  if (typeof window.gsap === 'undefined') return;
  try {
    gsap.registerPlugin(ScrollTrigger);
    Array.from(panel.querySelectorAll('h2, h3'))
      .filter((heading) => !heading.closest('[hidden]'))
      .forEach(revealWords);
    const words = Array.from(panel.querySelectorAll('.reveal-word'))
      .filter((word) => !word.closest('[hidden]'));
    if (words.length) {
      gsap.fromTo(words, {
        y: 12,
        opacity: 0
      }, {
        y: 0,
        opacity: 1,
        duration: 0.42,
        stagger: 0.065,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: panel,
          start: 'top 88%',
          once: true
        }
      });
    }

    const filter = panel.querySelector('.year-filter');
    if (filter && !filter.closest('[hidden]')) {
      gsap.fromTo(filter, { y: -8, opacity: 0 }, {
        y: 0,
        opacity: 1,
        duration: 0.32,
        ease: 'power2.out',
        clearProps: 'transform,opacity'
      });
    }
  } catch (error) {
    panel.querySelectorAll('.reveal-word, .year-filter').forEach((element) => {
      element.style.removeProperty('opacity');
      element.style.removeProperty('transform');
    });
    console.error('Animasi panel gagal dijalankan.', error);
  }
}

function animateLoginEntrance() {
  if (typeof window.gsap === 'undefined' || prefersReducedMotion()) return;
  try {
    revealWords(title);
    const timeline = gsap.timeline();
    timeline
      .fromTo('.brand-logo', { scale: 0.92, opacity: 0 }, {
        scale: 1,
        opacity: 1,
        duration: 0.42,
        ease: 'power2.out',
        clearProps: 'transform,opacity'
      })
      .fromTo('.brand-copy > *', { y: 10, opacity: 0 }, {
        y: 0,
        opacity: 1,
        duration: 0.32,
        stagger: 0.07,
        ease: 'power2.out',
        clearProps: 'transform,opacity'
      }, '-=0.24')
      .fromTo(authCard, { y: 16, opacity: 0 }, {
        y: 0,
        opacity: 1,
        duration: 0.44,
        ease: 'power2.out',
        clearProps: 'transform,opacity'
      }, '-=0.12')
      .fromTo('#form-title .reveal-word', { y: 8, opacity: 0 }, {
        y: 0,
        opacity: 1,
        duration: 0.28,
        stagger: 0.045,
        ease: 'power2.out',
        clearProps: 'transform,opacity'
      }, '-=0.24');

    if (!authForm.hidden) {
      const fields = authForm.querySelectorAll('label, input, .password-toggle, .field-hint, #submit-button');
      timeline.fromTo(fields, { y: 8, opacity: 0 }, {
        y: 0,
        opacity: 1,
        duration: 0.28,
        stagger: 0.035,
        ease: 'power2.out',
        clearProps: 'transform,opacity'
      }, '-=0.12');
    }
  } catch (error) {
    document.querySelectorAll('.reveal-word, .brand-logo, .brand-copy > *, #auth-card, #auth-form label, #auth-form input, #auth-form .password-toggle, #auth-form .field-hint, #submit-button')
      .forEach((element) => {
        element.style.removeProperty('opacity');
        element.style.removeProperty('transform');
      });
    console.error('Animasi login gagal dijalankan.', error);
  }
}

function setupParallaxMotion() {
  if (typeof window.gsap === 'undefined' || prefersReducedMotion()) return;
  const root = document.documentElement;
  const brandLogo = document.querySelector('.brand-logo');
  try {
    const parallax = { x: 0, y: 0, scrollY: 0 };
    const updateBackground = () => {
      root.style.setProperty('--parallax-x', `${parallax.x}px`);
      root.style.setProperty('--parallax-y', `${parallax.y}px`);
      root.style.setProperty('--parallax-scroll-y', `${parallax.scrollY}px`);
    };
    const moveX = gsap.quickTo(parallax, 'x', {
      duration: 0.42,
      ease: 'power2.out',
      onUpdate: updateBackground
    });
    const moveY = gsap.quickTo(parallax, 'y', {
      duration: 0.42,
      ease: 'power2.out',
      onUpdate: updateBackground
    });
    const moveScroll = gsap.quickTo(parallax, 'scrollY', {
      duration: 0.45,
      ease: 'power2.out',
      onUpdate: updateBackground
    });
    const moveLogoX = gsap.quickTo(brandLogo, 'x', { duration: 0.42, ease: 'power2.out' });
    const moveLogoY = gsap.quickTo(brandLogo, 'y', { duration: 0.42, ease: 'power2.out' });
    let pointerX = 0;
    let pointerY = 0;
    let scrollOffset = 0;

    const updateLogo = () => {
      moveLogoX(pointerX * 3);
      moveLogoY(pointerY * 3 - scrollOffset * 0.012);
    };

    window.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch') return;
      pointerX = event.clientX / window.innerWidth - 0.5;
      pointerY = event.clientY / window.innerHeight - 0.5;
      moveX(pointerX * 12);
      moveY(pointerY * 8);
      updateLogo();
    }, { passive: true });

    window.addEventListener('pointerleave', () => {
      pointerX = 0;
      pointerY = 0;
      moveX(0);
      moveY(0);
      updateLogo();
    });

    window.addEventListener('scroll', () => {
      scrollOffset = Math.min(window.scrollY, 480);
      moveScroll(scrollOffset * 0.035);
      updateLogo();
    }, { passive: true });
  } catch (error) {
    root.style.setProperty('--parallax-x', '0px');
    root.style.setProperty('--parallax-y', '0px');
    root.style.setProperty('--parallax-scroll-y', '0px');
    brandLogo.style.removeProperty('transform');
    console.error('Efek parallax gagal dijalankan.', error);
  }
}

function showNotice(message, type) {
  notice.textContent = message;
  notice.className = `notice notice-${type}`;
  notice.hidden = false;
}

function clearNotice() {
  notice.textContent = '';
  notice.hidden = true;
}

function showProfileNotice(message, type) {
  profileNotice.textContent = message;
  profileNotice.className = `notice notice-${type}`;
  profileNotice.hidden = false;
}

function clearProfileNotice() {
  profileNotice.textContent = '';
  profileNotice.hidden = true;
}

function updateNavScrollShadow() {
  siteHeader.classList.toggle('is-scrolled', window.scrollY > 0);
}

window.addEventListener('scroll', updateNavScrollShadow, { passive: true });

function applyProfilePhoto(photoUrl) {
  const hasPhoto = Boolean(photoUrl);
  [profileAvatarPhoto, profileTriggerPhoto].forEach((image) => {
    if (hasPhoto) image.src = photoUrl;
    else image.removeAttribute('src');
    image.hidden = !hasPhoto;
  });
  profileAvatarIcon.hidden = hasPhoto;
  profileTriggerIcon.hidden = hasPhoto;
  profilePhotoButton.textContent = hasPhoto ? 'Ganti foto' : 'Tambah foto';
  profilePhotoRemoveButton.hidden = !hasPhoto;
}

function initializeProfilePhoto() {
  const photoUrl = localStorage.getItem(PROFILE_PHOTO_KEY);
  if (photoUrl && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(photoUrl)) {
    applyProfilePhoto(photoUrl);
  }
}

async function resizeProfilePhoto(file) {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowedTypes.includes(file.type)) {
    throw new Error('Pilih foto berformat JPG, PNG, atau WebP.');
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Ukuran foto maksimal 5 MB.');
  }
  if (!file.size) throw new Error('File foto kosong.');

  const bitmap = await createImageBitmap(file);
  try {
    const cropSize = Math.min(bitmap.width, bitmap.height);
    const sourceX = (bitmap.width - cropSize) / 2;
    const sourceY = (bitmap.height - cropSize) / 2;
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Foto tidak dapat diproses di browser ini.');
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, sourceX, sourceY, cropSize, cropSize, 0, 0, 256, 256);
    return canvas.toDataURL('image/jpeg', 0.84);
  } finally {
    bitmap.close();
  }
}

profilePhotoButton.addEventListener('click', () => profilePhotoInput.click());

profilePhotoInput.addEventListener('change', async () => {
  const [file] = profilePhotoInput.files || [];
  if (!file) return;
  clearProfileNotice();
  try {
    const photoUrl = await resizeProfilePhoto(file);
    try {
      localStorage.setItem(PROFILE_PHOTO_KEY, photoUrl);
    } catch {
      showProfileNotice('Foto tidak dapat disimpan. Ruang penyimpanan browser mungkin penuh.', 'error');
      return;
    }
    applyProfilePhoto(photoUrl);
    showProfileNotice('Foto profil berhasil diperbarui.', 'success');
  } catch (error) {
    showProfileNotice(error.message, 'error');
  } finally {
    profilePhotoInput.value = '';
  }
});

profilePhotoRemoveButton.addEventListener('click', () => {
  try {
    localStorage.removeItem(PROFILE_PHOTO_KEY);
    applyProfilePhoto('');
    showProfileNotice('Foto profil dihapus.', 'success');
  } catch {
    showProfileNotice('Foto profil tidak dapat dihapus dari penyimpanan browser.', 'error');
  }
});

openPasswordViewButton.addEventListener('click', () => {
  clearProfileNotice();
  passwordForm.reset();
  profileView.hidden = true;
  profilePasswordView.hidden = false;
  document.querySelector('#current-password').focus();
});

profileBackButton.addEventListener('click', () => {
  passwordForm.reset();
  profilePasswordView.hidden = true;
  profileView.hidden = false;
  clearProfileNotice();
  openPasswordViewButton.focus();
});

async function request(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(options.method && options.method !== 'GET' ? { 'X-CSRF-Token': csrfToken } : {}),
      ...options.headers
    }
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'Permintaan gagal.');
  return result;
}

function displayLogin(setupRequired) {
  document.body.classList.remove('authenticated');
  document.body.classList.remove('nav-open');
  siteHeader.classList.remove('is-scrolled');
  mainApp.hidden = true;
  authCard.hidden = false;
  accountArea.hidden = true;
  navToggle.setAttribute('aria-expanded', 'false');
  navToggle.setAttribute('aria-label', 'Buka menu navigasi');
  profileMenu.open = false;
  passwordForm.reset();
  profilePasswordView.hidden = true;
  profileView.hidden = false;
  clearProfileNotice();
  mode = setupRequired ? 'setup' : 'login';
  title.textContent = setupRequired ? 'Buat akun panitia' : 'Masuk panitia';
  eyebrow.textContent = setupRequired ? 'PENGATURAN AWAL' : 'AKSES PANITIA';
  description.textContent = setupRequired
    ? 'Buat satu akun untuk mengamankan dan mengelola aplikasi ini.'
    : 'Silakan masuk untuk melanjutkan.';
  passwordHint.textContent = setupRequired
    ? 'Buat kata sandi kuat dengan sedikitnya 12 karakter.'
    : 'Gunakan sedikitnya 12 karakter.';
  passwordInput.autocomplete = setupRequired ? 'new-password' : 'current-password';
  submitButton.textContent = setupRequired ? 'Buat akun dan masuk' : 'Masuk';
  submitButton.classList.toggle('button-account-setup', setupRequired);
  authForm.hidden = false;
}

function displaySignedIn(username, animate = true) {
  document.body.classList.add('authenticated');
  document.body.classList.remove('nav-open');
  updateNavScrollShadow();
  mainApp.hidden = false;
  authCard.hidden = true;
  accountArea.hidden = false;
  navToggle.setAttribute('aria-expanded', 'false');
  navToggle.setAttribute('aria-label', 'Buka menu navigasi');
  profileMenu.open = false;
  profilePasswordView.hidden = true;
  profileView.hidden = false;
  const displayName = username.trim();
  const greetingName = displayName.charAt(0).toLocaleUpperCase('id-ID') + displayName.slice(1);
  profileAccountName.textContent = greetingName;
  document.querySelectorAll('.app-nav-item').forEach((item) => {
    const isDashboard = item.dataset.panel === 'dashboard-panel';
    item.classList.toggle('active', isDashboard);
    if (isDashboard) item.setAttribute('aria-current', 'page');
    else item.removeAttribute('aria-current');
  });
  document.querySelector('#dashboard-panel').hidden = false;
  document.querySelector('#card-panel').hidden = true;
  document.querySelector('#registration-panel').hidden = true;
  document.querySelector('#list-panel').hidden = true;
  document.querySelector('#backup-panel').hidden = true;
  loadDashboard();
  authForm.hidden = true;
  clearProfileNotice();
  if (animate) animateActivePanel(mainApp);
}

document.addEventListener('click', (event) => {
  if (profileMenu.open && !profileMenu.contains(event.target)) profileMenu.open = false;
  if (document.body.classList.contains('nav-open') && !siteHeader.contains(event.target)) {
    document.body.classList.remove('nav-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Buka menu navigasi');
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && profileMenu.open) {
    profileMenu.open = false;
    profileMenu.querySelector('summary').focus();
  }
  if (event.key === 'Escape' && document.body.classList.contains('nav-open')) {
    document.body.classList.remove('nav-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Buka menu navigasi');
    navToggle.focus();
  }
});

function showCardNotice(message, type) {
  cardNotice.textContent = message;
  cardNotice.className = `notice notice-${type}`;
  cardNotice.hidden = false;
}

function clearCardNotice() {
  cardNotice.textContent = '';
  cardNotice.hidden = true;
}

function showScanNotice(message, type) {
  scanNotice.textContent = message;
  scanNotice.className = `notice notice-${type} scan-notice`;
  scanNotice.hidden = false;
}

function clearScanNotice() {
  scanNotice.textContent = '';
  scanNotice.hidden = true;
}

function formatRupiah(amount) {
  return `Rp ${new Intl.NumberFormat('id-ID').format(amount)}`;
}

function animateDashboardCount(element, value, formatValue) {
  const target = Number(value);
  if (!Number.isFinite(target)) {
    element.textContent = String(value);
    return;
  }

  const activeFrame = dashboardCounterFrames.get(element);
  if (activeFrame !== undefined) cancelAnimationFrame(activeFrame);
  const startingValue = Number(element.textContent.replace(/\D/g, '')) || 0;
  if (prefersReducedMotion()) {
    element.textContent = formatValue(target);
    dashboardCounterFrames.delete(element);
    return;
  }

  const startedAt = performance.now();
  const duration = 480;
  const update = (timestamp) => {
    const progress = Math.min((timestamp - startedAt) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    element.textContent = formatValue(Math.round(
      startingValue + (target - startingValue) * eased
    ));
    if (progress < 1) {
      dashboardCounterFrames.set(element, requestAnimationFrame(update));
    } else {
      dashboardCounterFrames.delete(element);
    }
  };
  dashboardCounterFrames.set(element, requestAnimationFrame(update));
}

function animateScanResult(element) {
  if (prefersReducedMotion() || typeof element.animate !== 'function') return;
  try {
    element.animate([
      { opacity: 0, transform: 'translateY(8px)' },
      { opacity: 1, transform: 'translateY(0)' }
    ], {
      duration: 250,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)'
    });
  } catch (error) {
    console.error('Animasi hasil scan gagal dijalankan.', error);
  }
}

function animateScanError(element) {
  if (prefersReducedMotion() || typeof element.animate !== 'function') return;
  try {
    element.animate([
      { transform: 'translateX(0)' },
      { transform: 'translateX(-4px)' },
      { transform: 'translateX(3px)' },
      { transform: 'translateX(-2px)' },
      { transform: 'translateX(0)' }
    ], {
      duration: 280,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)'
    });
  } catch (error) {
    console.error('Animasi kesalahan scan gagal dijalankan.', error);
  }
}

function formatCollectedTime(value) {
  if (!value) return 'Waktu tidak tersedia';
  const isoValue = value.endsWith('Z') || /[+-]\d{2}:\d{2}$/.test(value)
    ? value
    : `${value.replace(' ', 'T')}Z`;
  const date = new Date(isoValue);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'long',
    timeStyle: 'short'
  }).format(date);
}

function formatRupiahInput() {
  const digits = slaughterFeeInput.value.replace(/\D/g, '');
  slaughterFeeInput.value = digits ? formatRupiah(Number(digits)) : '';
}

function updateSacrificerCounter(type) {
  const maxNames = type === 'sapi' ? 7 : 1;
  const filled = Array.from(sacrificerFields.querySelectorAll('input'))
    .filter((input) => input.value.trim()).length;
  document.querySelector('#participant-counter').textContent = `Terisi ${filled}/${maxNames}`;
  document.querySelector('#add-sacrificer-button').hidden =
    type !== 'sapi' || sacrificerFields.children.length >= maxNames;
}

function addSacrificerInput(type, index, value = '', allowRemove = false) {
  const row = document.createElement('div');
  row.className = allowRemove ? 'participant-row has-remove-button' : 'participant-row';
  const label = document.createElement('label');
  const input = document.createElement('input');
  input.id = `sacrificer-${index + 1}`;
  input.name = 'sacrificers';
  input.type = 'text';
  input.maxLength = 120;
  input.autocomplete = 'off';
  input.value = value;
  input.required = index === 0;
  label.htmlFor = input.id;
  label.textContent = `Nama pengurban ${index + 1}${index === 0 ? ' (wajib)' : ''}`;
  input.addEventListener('input', () => updateSacrificerCounter(type));
  row.append(label, input);
  if (allowRemove) {
    const removeButton = document.createElement('button');
    removeButton.type = 'button';
    removeButton.className = 'small-button danger-button remove-sacrificer-button';
    removeButton.textContent = 'Hapus nama';
    removeButton.setAttribute('aria-label', `Hapus nama pengurban ${index + 1}`);
    removeButton.addEventListener('click', () => {
      const names = Array.from(sacrificerFields.querySelectorAll('input'))
        .map((field) => field.value);
      names.splice(index, 1);
      setSacrificerInputs(type, names);
      const focusIndex = Math.min(index, sacrificerFields.children.length - 1);
      sacrificerFields.querySelector(`#sacrificer-${focusIndex + 1}`).focus();
    });
    row.append(removeButton);
  }
  sacrificerFields.append(row);
}

function setSacrificerInputs(type, names) {
  sacrificerFields.replaceChildren();
  const values = names.length ? names : [''];
  values.forEach((name, index) => addSacrificerInput(type, index, name, type === 'sapi' && values.length > 1));
  updateSacrificerCounter(type);
  document.querySelector('#participant-help').textContent = type === 'sapi'
    ? 'Satu sapi dapat diisi satu sampai tujuh nama; nama pertama wajib diisi.'
    : 'Kambing/domba diisi dengan satu nama pengurban.';
}

function appendRegistrationDetail(container, labelText, value) {
  const item = document.createElement('div');
  item.className = 'detail-item';
  const label = document.createElement('dt');
  label.textContent = labelText;
  const detail = document.createElement('dd');
  detail.textContent = value || 'Tidak ada';
  item.append(label, detail);
  container.append(item);
}

function renderRegistrationDetails(registration) {
  const details = document.querySelector('#registration-details');
  details.replaceChildren();
  appendRegistrationDetail(details, 'Nama penerima', registration.recipientName);
  appendRegistrationDetail(details, 'Alamat', registration.address);
  appendRegistrationDetail(details, 'Nomor telepon', registration.phone);
  appendRegistrationDetail(details, 'Uang potong', formatRupiah(registration.slaughterFee));
  appendRegistrationDetail(details, 'Bagian daging', registration.meatPortions);

  const names = document.querySelector('#sacrificer-display');
  names.replaceChildren();
  registration.sacrificers.forEach((name) => {
    const item = document.createElement('li');
    item.textContent = name;
    names.append(item);
  });
}

function renderScanResult(result) {
  activeCard = result.card;
  activeRegistration = result.registration;
  document.querySelector('#scan-empty-state').hidden = true;
  document.querySelector('#registration-view').hidden = false;
  document.querySelector('#scan-card-code').textContent = result.card.code;
  document.querySelector('#scan-card-type').textContent =
    `${result.card.type.toUpperCase()} • TAHUN ${result.card.year}`;
  const state = document.querySelector('#registration-state');
  const details = document.querySelector('#registration-details');
  const namesHeading = document.querySelector('#sacrificer-display-heading');
  const names = document.querySelector('#sacrificer-display');
  const editButton = document.querySelector('#edit-registration-button');
  const deleteButton = document.querySelector('#delete-registration-button');
  const collectButton = document.querySelector('#collect-registration-button');
  const collectedWarning = document.querySelector('#collected-warning');

  if (!result.registration) {
    state.textContent = 'KARTU KOSONG';
    state.className = 'state-badge state-empty';
    details.hidden = true;
    namesHeading.hidden = true;
    names.hidden = true;
    editButton.hidden = true;
    deleteButton.hidden = true;
    collectButton.hidden = true;
    collectedWarning.hidden = true;
    populateRegistrationForm(result.card, null);
    registrationForm.hidden = false;
    animateScanResult(registrationForm);
    return;
  }

  const isCollected = result.registration.isCollected;
  state.textContent = isCollected ? 'SUDAH DIAMBIL' : 'BELUM DIAMBIL';
  state.className = isCollected ? 'state-badge state-collected' : 'state-badge state-registered';
  details.hidden = false;
  namesHeading.hidden = false;
  names.hidden = false;
  editButton.hidden = false;
  deleteButton.hidden = false;
  collectButton.hidden = isCollected;
  collectedWarning.hidden = !isCollected;
  document.querySelector('#collected-time').textContent =
    `Waktu pengambilan: ${formatCollectedTime(result.registration.collectedAt)}`;
  renderRegistrationDetails(result.registration);
  registrationForm.hidden = true;
  animateScanResult(document.querySelector('#registration-view'));
}

function confirmRegistrationDeletion(registration) {
  const dialog = document.querySelector('#delete-confirmation-dialog');
  document.querySelector('#delete-confirmation-code').textContent = registration.code;
  document.querySelector('#delete-confirmation-name').textContent = registration.recipientName;
  document.querySelector('#delete-confirmation-collected').hidden = !registration.isCollected;
  dialog.returnValue = '';

  return new Promise((resolve) => {
    dialog.addEventListener('close', () => {
      resolve(dialog.returnValue === 'delete');
    }, { once: true });
    dialog.showModal();
    document.querySelector('#cancel-delete-button').focus();
  });
}

document.querySelector('#cancel-delete-button').addEventListener('click', () => {
  document.querySelector('#delete-confirmation-dialog').close('cancel');
});

document.querySelector('#delete-confirmation-dialog').addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  event.preventDefault();
  document.querySelector('#delete-confirmation-dialog').close('cancel');
});

document.querySelector('#delete-confirmation-dialog').addEventListener('cancel', (event) => {
  event.preventDefault();
  document.querySelector('#delete-confirmation-dialog').close('cancel');
});

document.querySelector('#confirm-delete-button').addEventListener('click', () => {
  document.querySelector('#delete-confirmation-dialog').close('delete');
});

function populateRegistrationForm(card, registration) {
  registrationForm.reset();
  document.querySelector('#registration-code').value = card.code;
  document.querySelector('#registration-year').value = card.year;
  document.querySelector('#registration-id').value = registration ? registration.id : '';
  document.querySelector('#registration-form-title').textContent = registration
    ? 'Edit Data Pendaftaran'
    : 'Isi Data Pendaftaran';
  document.querySelector('#registration-card-label').textContent =
    `Kartu ${card.code} • ${card.type.toUpperCase()} • ${card.year}`;
  document.querySelector('#recipient-name').value = registration ? registration.recipientName : '';
  document.querySelector('#recipient-address').value = registration ? registration.address : '';
  document.querySelector('#recipient-phone').value = registration ? registration.phone : '';
  slaughterFeeInput.value = formatRupiah(registration ? registration.slaughterFee : 0);
  document.querySelector('#meat-portions').value = registration ? registration.meatPortions : '';
  document.querySelector('#save-registration-button').textContent = registration
    ? 'Simpan Perubahan'
    : 'Simpan Pendaftaran';
  setSacrificerInputs(card.type, registration ? registration.sacrificers : []);
}

navToggle.addEventListener('click', () => {
  const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
  const shouldOpen = !isExpanded;
  document.body.classList.toggle('nav-open', shouldOpen);
  navToggle.setAttribute('aria-expanded', String(shouldOpen));
  navToggle.setAttribute('aria-label', shouldOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi');
  if (shouldOpen) appNav.querySelector('.app-nav-item').focus();
});

appNav.querySelectorAll('.app-nav-item').forEach((button) => {
  button.addEventListener('click', () => {
    document.body.classList.remove('nav-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Buka menu navigasi');
    document.querySelectorAll('.app-nav-item').forEach((item) => {
      item.classList.toggle('active', item === button);
      if (item === button) item.setAttribute('aria-current', 'page');
      else item.removeAttribute('aria-current');
    });
    document.querySelector('#card-panel').hidden = button.dataset.panel !== 'card-panel';
    document.querySelector('#registration-panel').hidden = button.dataset.panel !== 'registration-panel';
    document.querySelector('#dashboard-panel').hidden = button.dataset.panel !== 'dashboard-panel';
    document.querySelector('#list-panel').hidden = button.dataset.panel !== 'list-panel';
    document.querySelector('#backup-panel').hidden = button.dataset.panel !== 'backup-panel';
    const activePanel = document.querySelector(`#${button.dataset.panel}`);
    if (activePanel) animateActivePanel(activePanel);
    if (button.dataset.panel === 'registration-panel') scanCodeInput.focus();
    if (button.dataset.panel === 'dashboard-panel') loadDashboard();
    if (button.dataset.panel === 'list-panel') loadQurbanList();
    if (button.dataset.panel === 'backup-panel') loadBackupList();
    if (button.dataset.navTarget === 'reports') {
      const reportButton = document.querySelector('#download-pdf-button');
      reportButton.focus({ preventScroll: true });
      reportButton.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  });
});

function showListNotice(message, type) {
  const noticeElement = document.querySelector('#list-notice');
  noticeElement.textContent = message;
  noticeElement.className = `notice notice-${type}`;
  noticeElement.hidden = false;
}

function clearListNotice() {
  const noticeElement = document.querySelector('#list-notice');
  noticeElement.textContent = '';
  noticeElement.hidden = true;
}

function createLucideIcon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('lucide-icon');
  const paths = {
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    'clipboard-list': '<rect width="14" height="18" x="5" y="3" rx="2"/><path d="M9 7h6M9 11h6M9 15h6"/>',
    'circle-check': '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    banknote: '<rect width="18" height="12" x="3" y="6" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M7 12h.01M17 12h.01"/>'
  };
  svg.innerHTML = paths[name] || '';
  return svg;
}

async function loadDashboard() {
  clearListNotice();
  const yearSelect = document.querySelector('#dashboard-year');
  const year = yearSelect.value ? `?year=${encodeURIComponent(yearSelect.value)}` : '';
  document.querySelector('.stat-grid').setAttribute('aria-busy', 'true');
  document.querySelector('#stat-kambing').textContent = 'Memuat';
  document.querySelector('#stat-sapi').textContent = 'Memuat';
  document.querySelector('#stat-fee').textContent = 'Memuat';
  document.querySelector('#stat-collected').textContent = 'Memuat';
  document.querySelector('#stat-not-collected').textContent = 'Memuat';
  try {
    const result = await request(`/api/dashboard${year}`);
    animateDashboardCount(document.querySelector('#stat-kambing'), result.stats.kambing, String);
    animateDashboardCount(document.querySelector('#stat-sapi'), result.stats.sapi, String);
    animateDashboardCount(document.querySelector('#stat-fee'), result.stats.totalFee, formatRupiah);
    animateDashboardCount(document.querySelector('#stat-collected'), result.stats.collected, String);
    animateDashboardCount(document.querySelector('#stat-not-collected'), result.stats.notCollected, String);

    const previousYear = yearSelect.value;
    yearSelect.replaceChildren();
    const allOption = document.createElement('option');
    allOption.value = '';
    allOption.textContent = 'Semua tahun';
    yearSelect.append(allOption);
    result.years.forEach((item) => {
      const option = document.createElement('option');
      option.value = item;
      option.textContent = item;
      yearSelect.append(option);
    });
    if (previousYear && result.years.includes(Number(previousYear))) yearSelect.value = previousYear;

    const content = document.querySelector('#requirements-content');
    content.replaceChildren();
    const categories = [
      { title: 'Orang', sections: [] },
      { title: 'Hewan', sections: [] },
      { title: 'Ketentuan', sections: [] }
    ];
    result.requirements.sections.forEach((section) => {
      const title = String(section.title || '').toLocaleLowerCase('id-ID');
      const category = title.includes('orang')
        ? categories[0]
        : title.includes('hewan') || title.includes('umur') || title.includes('kondisi')
          ? categories[1]
          : categories[2];
      category.sections.push(section);
    });
    categories.forEach((category) => {
      const block = document.createElement('section');
      block.className = 'requirement-section';
      const header = document.createElement('div');
      header.className = 'requirement-header';
      const icon = category.title === 'Orang'
        ? createLucideIcon('user')
        : category.title === 'Hewan'
          ? createLucideIcon('clipboard-list')
          : createLucideIcon('clipboard-list');
      header.append(icon);
      const heading = document.createElement('h4');
      heading.textContent = category.title;
      header.append(heading);
      block.append(header);
      category.sections.forEach((section) => {
        if (category.title === 'Hewan' && String(section.title).toLocaleLowerCase('id-ID').includes('umur')) {
          const table = document.createElement('table');
          table.className = 'age-table';
          const thead = document.createElement('thead');
          const headerRow = document.createElement('tr');
          ['Hewan', 'Umur minimal'].forEach((label) => {
            const th = document.createElement('th');
            th.textContent = label;
            headerRow.append(th);
          });
          thead.append(headerRow);
          table.append(thead);
          const tbody = document.createElement('tbody');
          section.items.forEach((item) => {
            const row = document.createElement('tr');
            const animal = String(item).split(' ', 1)[0];
            const ageCell = String(item).slice(animal.length).trim();
            [animal, ageCell].forEach((value) => {
              const td = document.createElement('td');
              td.textContent = value;
              row.append(td);
            });
            tbody.append(row);
          });
          table.append(tbody);
          block.append(table);
        } else {
          const list = document.createElement('ul');
          list.className = 'requirement-check-list';
          section.items.forEach((item) => {
            const li = document.createElement('li');
            const check = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
            check.setAttribute('viewBox', '0 0 24 24');
            check.setAttribute('aria-hidden', 'true');
            check.classList.add('requirement-check');
            check.innerHTML = '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>';
            const text = document.createElement('span');
            text.textContent = item;
            li.append(check, text);
            list.append(li);
          });
          block.append(list);
        }
      });
      if (category.sections.length === 0) {
        const empty = document.createElement('p');
        empty.className = 'muted';
        empty.textContent = 'Belum ada ketentuan.';
        block.append(empty);
      }
      content.append(block);
    });
    animateActivePanel(document.querySelector('#dashboard-panel'));
  } catch (error) {
    showListNotice(error.message, 'error');
  } finally {
    document.querySelector('.stat-grid').setAttribute('aria-busy', 'false');
  }
}

async function loadQurbanList() {
  clearListNotice();
  document.querySelector('#list-summary').setAttribute('aria-busy', 'true');
  const body = document.querySelector('#qurban-list-body');
  body.replaceChildren();
  const loadingRow = document.createElement('tr');
  const loadingCell = document.createElement('td');
  loadingCell.colSpan = 8;
  loadingCell.textContent = 'Memuat daftar qurban...';
  loadingRow.append(loadingCell);
  body.append(loadingRow);
  const params = new URLSearchParams();
  const search = document.querySelector('#list-search').value.trim();
  const type = document.querySelector('#list-type').value;
  const status = document.querySelector('#list-status').value;
  const year = document.querySelector('#list-year').value;
  if (search) params.set('search', search);
  if (type) params.set('type', type);
  if (status) params.set('status', status);
  if (year) params.set('year', year);

  try {
    const result = await request(`/api/registrations?${params.toString()}`);
    const body = document.querySelector('#qurban-list-body');
    body.replaceChildren();
    result.rows.forEach((row) => {
      const tr = document.createElement('tr');
      const values = [
        row.code,
        row.type.toUpperCase(),
        row.recipientName || 'Tidak ada',
        row.sacrificers.length ? row.sacrificers.join(' • ') : 'Tidak ada',
        row.phone || 'Tidak ada',
        formatRupiah(row.slaughterFee || 0)
      ];
      values.forEach((value) => {
        const td = document.createElement('td');
        td.textContent = value;
        tr.append(td);
      });

      const statusCell = document.createElement('td');
      const statusBadge = document.createElement('span');
      if (!row.registrationId) {
        statusBadge.textContent = 'KOSONG';
        statusBadge.className = 'table-status status-empty';
      } else if (row.isCollected) {
        statusBadge.textContent = 'SUDAH AMBIL';
        statusBadge.className = 'table-status status-collected';
      } else {
        statusBadge.textContent = 'BELUM AMBIL';
        statusBadge.className = 'table-status status-pending';
      }
      statusCell.append(statusBadge);
      tr.append(statusCell);

      const actionCell = document.createElement('td');
      actionCell.className = 'table-actions';
      if (row.registrationId) {
        const editButton = document.createElement('button');
        editButton.type = 'button';
        editButton.className = 'small-button table-edit-button';
        editButton.textContent = 'Edit';
        editButton.title = `Edit data kartu ${row.code}`;
        editButton.setAttribute('aria-label', `Edit data kartu ${row.code}`);
        editButton.dataset.editCode = row.code;
        editButton.dataset.editYear = row.year;
        editButton.dataset.registrationId = row.registrationId;

        const deleteButton = document.createElement('button');
        deleteButton.type = 'button';
        deleteButton.className = 'small-button danger-button table-delete-button';
        deleteButton.textContent = 'Hapus';
        deleteButton.title = `Hapus data kartu ${row.code}`;
        deleteButton.setAttribute('aria-label', `Hapus data kartu ${row.code}`);
        deleteButton.dataset.deleteId = row.registrationId;
        deleteButton.dataset.deleteCode = row.code;
        deleteButton.dataset.deleteName = row.recipientName;
        deleteButton.dataset.deleteCollected = String(row.isCollected);
        actionCell.append(editButton, deleteButton);
      } else {
        const openButton = document.createElement('button');
        openButton.type = 'button';
        openButton.className = 'small-button';
        openButton.textContent = 'Isi data';
        openButton.dataset.editCode = row.code;
        openButton.dataset.editYear = row.year;
        actionCell.append(openButton);
      }
      tr.append(actionCell);
      body.append(tr);
    });
    document.querySelector('#list-empty').hidden = result.rows.length !== 0;
    const registeredRows = result.rows.filter((row) => row.registrationId);
    const collectedCount = registeredRows.filter((row) => row.isCollected).length;
    const totalFee = registeredRows.reduce((total, row) => total + (Number(row.slaughterFee) || 0), 0);
    document.querySelector('#list-total-cards').textContent = String(result.rows.length);
    document.querySelector('#list-total-registered').textContent = String(registeredRows.length);
    document.querySelector('#list-total-collected').textContent = String(collectedCount);
    document.querySelector('#list-total-pending').textContent = String(registeredRows.length - collectedCount);
    document.querySelector('#list-total-fee').textContent = formatRupiah(totalFee);

    const yearSelect = document.querySelector('#list-year');
    const previousYear = yearSelect.value;
    const options = Array.from(yearSelect.querySelectorAll('option[data-year]'));
    options.forEach((option) => option.remove());
    const dashboardYears = await request('/api/dashboard');
    dashboardYears.years.forEach((item) => {
      const option = document.createElement('option');
      option.value = item;
      option.dataset.year = 'true';
      option.textContent = item;
      yearSelect.append(option);
    });
    if (previousYear) yearSelect.value = previousYear;
    animateActivePanel(document.querySelector('#list-panel'));
  } catch (error) {
    showListNotice(error.message, 'error');
  } finally {
    document.querySelector('#list-summary').setAttribute('aria-busy', 'false');
  }
}

function showBackupNotice(message, type) {
  const element = document.querySelector('#backup-notice');
  element.textContent = message;
  element.className = `notice notice-${type}`;
  element.hidden = false;
}

function clearBackupNotice() {
  const element = document.querySelector('#backup-notice');
  element.textContent = '';
  element.hidden = true;
}

async function loadBackupList() {
  clearBackupNotice();
  try {
    const result = await request('/api/backups');
    document.querySelector('#backup-directory').textContent = `Lokasi backup: ${result.directory}`;
    const body = document.querySelector('#backup-list-body');
    body.replaceChildren();
    result.backups.forEach((backup) => {
      const tr = document.createElement('tr');
      const nameCell = document.createElement('td');
      nameCell.textContent = backup.name;
      const sizeCell = document.createElement('td');
      sizeCell.textContent = `${Math.max(1, Math.round(backup.size / 1024))} KB`;
      const timeCell = document.createElement('td');
      timeCell.textContent = new Intl.DateTimeFormat('id-ID', {
        dateStyle: 'medium',
        timeStyle: 'medium'
      }).format(new Date(backup.modifiedAt));
      const actionCell = document.createElement('td');
      const restoreButton = document.createElement('button');
      restoreButton.type = 'button';
      restoreButton.className = 'small-button danger-button';
      restoreButton.textContent = 'Pulihkan';
      restoreButton.dataset.restoreFile = backup.name;
      actionCell.append(restoreButton);
      tr.append(nameCell, sizeCell, timeCell, actionCell);
      body.append(tr);
    });
    document.querySelector('#backup-empty').hidden = result.backups.length !== 0;
  } catch (error) {
    showBackupNotice(error.message, 'error');
  }
}

document.querySelector('#dashboard-year').addEventListener('change', loadDashboard);
document.querySelector('#list-filter-form').addEventListener('submit', (event) => {
  event.preventDefault();
  loadQurbanList();
});
['list-search', 'list-type', 'list-status', 'list-year'].forEach((id) => {
  const element = document.querySelector(`#${id}`);
  const eventName = element.tagName === 'INPUT' ? 'input' : 'change';
  element.addEventListener(eventName, () => {
    window.clearTimeout(element.listTimer);
    element.listTimer = window.setTimeout(loadQurbanList, element.tagName === 'INPUT' ? 250 : 0);
  });
});

document.querySelector('#qurban-list-body').addEventListener('click', async (event) => {
  const editButton = event.target.closest('button[data-edit-code]');
  if (editButton) {
    const shouldEdit = Boolean(editButton.dataset.registrationId);
    document.querySelectorAll('.app-nav-item').forEach((item) => {
      item.classList.toggle('active', item.dataset.panel === 'registration-panel');
      if (item.dataset.panel === 'registration-panel') item.setAttribute('aria-current', 'page');
      else item.removeAttribute('aria-current');
    });
    document.querySelector('#dashboard-panel').hidden = true;
    document.querySelector('#list-panel').hidden = true;
    document.querySelector('#card-panel').hidden = true;
    document.querySelector('#registration-panel').hidden = false;
    const scanSucceeded = await performCardScan(editButton.dataset.editCode, Number(editButton.dataset.editYear));
    if (scanSucceeded && shouldEdit && activeRegistration) {
      document.querySelector('#edit-registration-button').click();
    }
    return;
  }

  const deleteButton = event.target.closest('button[data-delete-id]');
  if (!deleteButton) return;
  const confirmed = await confirmRegistrationDeletion({
    code: deleteButton.dataset.deleteCode,
    recipientName: deleteButton.dataset.deleteName,
    isCollected: deleteButton.dataset.deleteCollected === 'true'
  });
  if (!confirmed) {
    deleteButton.focus();
    return;
  }
  try {
    const result = await request(`/api/registrations/${encodeURIComponent(deleteButton.dataset.deleteId)}`, {
      method: 'DELETE',
      body: '{}'
    });
    await loadQurbanList();
    void loadDashboard();
    showListNotice(result.message, 'success');
  } catch (error) {
    showListNotice(error.message, 'error');
  }
});

function openFilteredReport(format) {
  const params = new URLSearchParams();
  const search = document.querySelector('#list-search').value.trim();
  const type = document.querySelector('#list-type').value;
  const status = document.querySelector('#list-status').value;
  const year = document.querySelector('#list-year').value;
  if (search) params.set('search', search);
  if (type) params.set('type', type);
  if (status) params.set('status', status);
  if (year) params.set('year', year);
  window.open(`/api/reports/${format}?${params.toString()}`, '_blank', 'noopener');
}

document.querySelector('#download-pdf-button').addEventListener('click', () => openFilteredReport('pdf'));
document.querySelector('#download-excel-button').addEventListener('click', () => openFilteredReport('excel'));

document.querySelector('#backup-manual-button').addEventListener('click', async () => {
  clearBackupNotice();
  const button = document.querySelector('#backup-manual-button');
  button.disabled = true;
  try {
    const result = await request('/api/backups/manual', {
      method: 'POST',
      body: '{}'
    });
    showBackupNotice(result.message, 'success');
    await loadBackupList();
  } catch (error) {
    showBackupNotice(error.message, 'error');
  } finally {
    button.disabled = false;
  }
});

document.querySelector('#backup-list-body').addEventListener('click', async (event) => {
  const button = event.target.closest('button[data-restore-file]');
  if (!button) return;
  if (!window.confirm(
    `Pulihkan data dari ${button.dataset.restoreFile}? ` +
    'Data saat ini akan disimpan sebagai backup pengaman sebelum aplikasi restart.'
  )) return;
  try {
    const result = await request(`/api/backups/${encodeURIComponent(button.dataset.restoreFile)}/restore`, {
      method: 'POST',
      body: '{}'
    });
    showBackupNotice(`${result.message} Backup pengaman: ${result.safetyName}`, 'success');
  } catch (error) {
    showBackupNotice(error.message, 'error');
  }
});

document.querySelector('#add-sacrificer-button').addEventListener('click', () => {
  if (!activeCard || activeCard.type !== 'sapi' || sacrificerFields.children.length >= 7) return;
  const names = Array.from(sacrificerFields.querySelectorAll('input'))
    .map((input) => input.value);
  names.push('');
  setSacrificerInputs(activeCard.type, names);
  sacrificerFields.lastElementChild.querySelector('input').focus();
});

document.querySelector('#edit-registration-button').addEventListener('click', () => {
  if (!activeCard || !activeRegistration) return;
  populateRegistrationForm(activeCard, activeRegistration);
  registrationForm.hidden = false;
  document.querySelector('#recipient-name').focus();
});

document.querySelector('#delete-registration-button').addEventListener('click', async (event) => {
  const button = event.currentTarget;
  if (!activeCard || !activeRegistration) return;
  const registration = {
    code: activeCard.code,
    recipientName: activeRegistration.recipientName,
    isCollected: activeRegistration.isCollected
  };
  const confirmed = await confirmRegistrationDeletion(registration);
  if (!confirmed) {
    button.focus();
    return;
  }

  const card = activeCard;
  button.disabled = true;
  clearScanNotice();
  try {
    const result = await request(`/api/registrations/${encodeURIComponent(activeRegistration.id)}`, {
      method: 'DELETE',
      body: '{}'
    });
    renderScanResult({ card, registration: null });
    void loadQurbanList();
    void loadDashboard();
    showScanNotice(result.message, 'success');
  } catch (error) {
    showScanNotice(error.message, 'error');
  } finally {
    button.disabled = false;
    scanCodeInput.focus();
  }
});

document.querySelector('#collect-registration-button').addEventListener('click', async () => {
  if (!activeRegistration || activeRegistration.isCollected) return;
  const confirmed = window.confirm(
    `Tandai kartu ${activeCard.code} atas nama ${activeRegistration.recipientName} sudah diambil?`
  );
  if (!confirmed) {
    scanCodeInput.focus();
    return;
  }

  const button = document.querySelector('#collect-registration-button');
  button.disabled = true;
  clearScanNotice();
  try {
    const result = await request(`/api/registrations/${activeRegistration.id}/collect`, {
      method: 'POST',
      body: '{}'
    });
    renderScanResult(result);
    showScanNotice(result.message, 'success');
    void loadQurbanList();
    void loadDashboard();
  } catch (error) {
    showScanNotice(error.message, 'error');
  } finally {
    button.disabled = false;
    scanCodeInput.focus();
  }
});

document.querySelector('#cancel-registration-button').addEventListener('click', () => {
  if (activeRegistration) registrationForm.hidden = true;
  else populateRegistrationForm(activeCard, null);
  scanCodeInput.focus();
});

slaughterFeeInput.addEventListener('input', formatRupiahInput);
slaughterFeeInput.addEventListener('blur', () => {
  if (!slaughterFeeInput.value.trim()) slaughterFeeInput.value = 'Rp 0';
});

async function performCardScan(code, year) {
  clearScanNotice();
  const button = document.querySelector('#scan-button');
  button.disabled = true;
  try {
    const result = await request(`/api/scan/${encodeURIComponent(code)}?year=${encodeURIComponent(year)}`);
    renderScanResult(result);
    showScanNotice(
      result.registration
        ? `Data kartu ${result.card.code} ditemukan.`
        : `Kartu ${result.card.code} kosong. Silakan isi data pendaftaran.`,
      'success'
    );
    return true;
  } catch (error) {
    activeCard = null;
    activeRegistration = null;
    document.querySelector('#registration-view').hidden = true;
    registrationForm.hidden = true;
    document.querySelector('#scan-empty-state').hidden = false;
    showScanNotice(error.message, 'error');
    animateScanError(scanNotice);
    return false;
  } finally {
    button.disabled = false;
    scanCodeInput.focus();
  }
}

scanForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  await performCardScan(scanCodeInput.value.trim().toUpperCase(), Number(scanYearInput.value));
});

registrationForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!activeCard) return;
  clearScanNotice();
  const button = document.querySelector('#save-registration-button');
  const fields = new FormData(registrationForm);
  const names = Array.from(sacrificerFields.querySelectorAll('input'))
    .map((input) => input.value.trim());
  const registrationId = document.querySelector('#registration-id').value;
  const body = {
    code: activeCard.code,
    year: activeCard.year,
    recipientName: fields.get('recipientName'),
    address: fields.get('address'),
    phone: fields.get('phone'),
    slaughterFee: Number(slaughterFeeInput.value.replace(/\D/g, '')) || 0,
    meatPortions: fields.get('meatPortions'),
    sacrificers: names
  };
  button.disabled = true;
  try {
    const result = await request(
      registrationId ? `/api/registrations/${encodeURIComponent(registrationId)}` : '/api/registrations',
      {
        method: registrationId ? 'PUT' : 'POST',
        body: JSON.stringify(body)
      }
    );
    renderScanResult(result);
    showScanNotice(result.message, 'success');
    void loadQurbanList();
    void loadDashboard();
  } catch (error) {
    showScanNotice(error.message, 'error');
  } finally {
    button.disabled = false;
    scanCodeInput.focus();
  }
});

function buildPrintCard(card) {
  const article = document.createElement('article');
  article.className = 'print-card';

  const mosque = document.createElement('img');
  mosque.className = 'print-mosque';
  mosque.src = '/assets/LogoMasjid1.png';
  mosque.alt = "Logo Masjid Jami' Al Anwar";

  const heading = document.createElement('div');
  heading.className = 'print-heading';
  heading.textContent = 'KARTU QURBAN';

  const qrContainer = document.createElement('div');
  qrContainer.className = 'print-qr';
  const qrImage = document.createElement('img');
  qrImage.src = card.qrDataUrl;
  qrImage.alt = `QR kode ${card.code}`;
  qrContainer.append(qrImage);

  const code = document.createElement('div');
  code.className = 'print-code';
  code.textContent = card.code;

  const details = document.createElement('div');
  details.className = 'print-details';
  details.textContent = `${card.type.toUpperCase()} • ${card.year}`;

  article.append(mosque, heading, qrContainer, code, details);
  return article;
}

function renderCardPreview() {
  const grid = document.querySelector('#card-preview-grid');
  const sheet = document.querySelector('#card-preview-sheet');
  const placeholder = document.querySelector('#card-preview-placeholder');
  const previousButton = document.querySelector('#card-preview-previous');
  const nextButton = document.querySelector('#card-preview-next');
  const printButton = document.querySelector('#card-preview-print');
  const pageStatus = document.querySelector('#card-preview-page');
  const pageCount = Math.ceil(latestCards.length / 12);

  if (pageCount > 0) previewPageIndex = Math.min(previewPageIndex, pageCount - 1);
  else previewPageIndex = 0;

  grid.replaceChildren();
  const start = previewPageIndex * 12;
  latestCards.slice(start, start + 12).forEach((card) => grid.append(buildPrintCard(card)));
  sheet.hidden = pageCount === 0;
  placeholder.hidden = pageCount > 0;
  previousButton.disabled = pageCount === 0 || previewPageIndex === 0;
  nextButton.disabled = pageCount === 0 || previewPageIndex >= pageCount - 1;
  printButton.disabled = pageCount === 0;
  pageStatus.textContent = pageCount > 0
    ? `Halaman ${previewPageIndex + 1} dari ${pageCount}`
    : 'Halaman 0 dari 0';
}

function preparePrint(cards, singleCard) {
  printArea.replaceChildren();
  const cardsPerPage = singleCard ? 1 : 12;

  for (let offset = 0; offset < cards.length; offset += cardsPerPage) {
    const page = document.createElement('section');
    page.className = singleCard ? 'print-page single' : 'print-page';
    const grid = document.createElement('div');
    grid.className = 'print-grid';
    cards.slice(offset, offset + cardsPerPage).forEach((card) => grid.append(buildPrintCard(card)));
    page.append(grid);
    printArea.append(page);
  }
}

function renderBatchResult(cards, message) {
  const list = document.querySelector('#batch-card-list');
  const range = document.querySelector('#batch-range');
  latestCards = cards;
  previewPageIndex = 0;
  list.replaceChildren();
  document.querySelector('#batch-message').textContent = message;
  range.textContent = cards.length === 1
    ? `Kode ${cards[0].code} • ${cards[0].year}`
    : `Kode ${cards[0].code} sampai ${cards[cards.length - 1].code} • ${cards[0].year}`;

  cards.forEach((card) => {
    const item = document.createElement('li');
    const label = document.createElement('span');
    label.className = 'card-list-code';
    label.textContent = `${card.code} | ${card.type} (${card.year})`;

    const reprintButton = document.createElement('button');
    reprintButton.className = 'small-button';
    reprintButton.type = 'button';
    reprintButton.textContent = 'Cetak ulang';
    reprintButton.dataset.code = card.code;
    reprintButton.dataset.year = card.year;

    item.append(label, reprintButton);
    list.append(item);
  });

  document.querySelector('#batch-result').hidden = false;
  renderCardPreview();
  preparePrint(cards, false);
}

function printCards(cards, singleCard) {
  if (!cards.length) return;
  preparePrint(cards, singleCard);
  document.body.classList.add('printing-cards');
  window.print();
}

cardForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearCardNotice();
  const button = document.querySelector('#create-cards-button');
  const fields = new FormData(cardForm);
  button.disabled = true;

  try {
    const result = await request('/api/cards/batch', {
      method: 'POST',
      body: JSON.stringify({
        type: fields.get('type'),
        year: Number(fields.get('year')),
        quantity: Number(fields.get('quantity'))
      })
    });
    renderBatchResult(result.cards, result.message);
    showCardNotice(result.message, 'success');
  } catch (error) {
    showCardNotice(error.message, 'error');
  } finally {
    button.disabled = false;
  }
});

document.querySelector('#batch-card-list').addEventListener('click', (event) => {
  const button = event.target.closest('button[data-code]');
  if (!button) return;
  const card = latestCards.find((item) => item.code === button.dataset.code &&
    String(item.year) === button.dataset.year);
  if (card) printCards([card], true);
});

document.querySelector('#print-batch-button').addEventListener('click', () => {
  printCards(latestCards, false);
});

document.querySelector('#card-preview-previous').addEventListener('click', () => {
  if (previewPageIndex === 0) return;
  previewPageIndex -= 1;
  renderCardPreview();
});

document.querySelector('#card-preview-next').addEventListener('click', () => {
  if (previewPageIndex >= Math.ceil(latestCards.length / 12) - 1) return;
  previewPageIndex += 1;
  renderCardPreview();
});

document.querySelector('#card-preview-print').addEventListener('click', () => {
  const start = previewPageIndex * 12;
  printCards(latestCards.slice(start, start + 12), false);
});

document.querySelector('#reprint-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  clearCardNotice();
  const button = document.querySelector('#reprint-button');
  const fields = new FormData(event.currentTarget);
  const code = String(fields.get('code')).trim().toUpperCase();
  const year = Number(fields.get('year'));
  button.disabled = true;

  try {
    const result = await request(`/api/cards/${encodeURIComponent(code)}?year=${encodeURIComponent(year)}`);
    renderBatchResult([result.card], `Kartu ${result.card.code} siap dicetak ulang.`);
    showCardNotice(`Kartu ${result.card.code} ditemukan.`, 'success');
    printCards([result.card], true);
  } catch (error) {
    showCardNotice(error.message, 'error');
  } finally {
    button.disabled = false;
  }
});

window.addEventListener('afterprint', () => {
  document.body.classList.remove('printing-cards');
});

authForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearNotice();
  submitButton.disabled = true;
  const data = new FormData(authForm);
  const endpoint = mode === 'setup' ? '/api/auth/setup' : '/api/auth/login';
  try {
    const result = await request(endpoint, {
      method: 'POST',
      body: JSON.stringify({
        username: data.get('username'),
        password: data.get('password')
      })
    });
    if (result.csrfToken) csrfToken = result.csrfToken;
    displaySignedIn(result.username || data.get('username'));
    authForm.reset();
  } catch (error) {
    showNotice(error.message, 'error');
  } finally {
    submitButton.disabled = false;
  }
});

passwordForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearProfileNotice();
  const data = new FormData(passwordForm);
  try {
    const result = await request('/api/auth/password', {
      method: 'POST',
      body: JSON.stringify({
        currentPassword: data.get('currentPassword'),
        newPassword: data.get('newPassword')
      })
    });
    passwordForm.reset();
    showProfileNotice(result.message, 'success');
  } catch (error) {
    showProfileNotice(error.message, 'error');
  }
});

async function logout() {
  clearProfileNotice();
  try {
    await request('/api/auth/logout', { method: 'POST', body: '{}' });
    const sessionState = await request('/api/session');
    csrfToken = sessionState.csrfToken;
    displayLogin(false);
    showNotice('Anda berhasil keluar.', 'success');
  } catch (error) {
    profileMenu.open = true;
    showProfileNotice(error.message, 'error');
  }
}

profileLogoutButton.addEventListener('click', logout);

async function initialize() {
  const splashFinished = startOpeningSplash();
  setupParallaxMotion();
  try {
    initializeProfilePhoto();
    const sessionState = await request('/api/session');
    csrfToken = sessionState.csrfToken;
    const currentYear = String(new Date().getFullYear());
    cardYearInput.value = currentYear;
    document.querySelector('#reprint-year').value = currentYear;
    scanYearInput.value = currentYear;
    if (sessionState.authenticated) displaySignedIn(sessionState.username, false);
    else displayLogin(sessionState.setupRequired);
    await splashFinished;
    if (sessionState.authenticated) animateActivePanel(mainApp);
    else animateLoginEntrance();
  } catch (error) {
    title.textContent = 'Aplikasi tidak dapat dihubungi';
    description.textContent = 'Pastikan server berjalan, lalu muat ulang halaman.';
    showNotice(error.message, 'error');
    await splashFinished;
    animateLoginEntrance();
  }
}

initializeTheme();
initialize();
