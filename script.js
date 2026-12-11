/* ==========================================================================
   Spice Route — interactions
   ========================================================================== */

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* --------------------------------------------------------------- helpers */

let toastTimer = null;

function showToast(message) {
    const toast = $('#toast');
    toast.innerHTML = message;
    toast.classList.add('show');

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
}

/* --------------------------------------------------------------- header */

const header = $('#siteHeader');
const toTopBtn = $('#toTop');

function onScroll() {
    header.classList.toggle('scrolled', window.scrollY > 8);
    toTopBtn.classList.toggle('show', window.scrollY > 600);
}

window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

toTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
});

/* --------------------------------------------------------------- nav */

const nav = $('#nav');
const navToggle = $('#navToggle');

function openNav() {
    nav.classList.add('open');
    navToggle.classList.add('active');
    navToggle.setAttribute('aria-expanded', 'true');
}

function closeNav() {
    nav.classList.remove('open');
    navToggle.classList.remove('active');
    navToggle.setAttribute('aria-expanded', 'false');
}

navToggle.addEventListener('click', () => {
    nav.classList.contains('open') ? closeNav() : openNav();
});

$$('a', nav).forEach((link) => link.addEventListener('click', closeNav));

/* --------------------------------------------------------------- scroll reveal */

const revealItems = $$('.reveal');

if (reduceMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((item) => item.classList.add('visible'));
} else {
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealItems.forEach((item) => revealObserver.observe(item));
}

/* --------------------------------------------------------------- stat counters */

function animateCounters() {
    const counters = $$('[data-count]');

    counters.forEach((el) => {
        const target = parseFloat(el.dataset.count);
        const decimals = Number(el.dataset.decimals || 0);
        const duration = reduceMotion ? 0 : 1500;
        const start = performance.now();

        function tick(now) {
            const progress = duration === 0 ? 1 : Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = (target * eased).toFixed(decimals);
            if (progress < 1) requestAnimationFrame(tick);
        }

        requestAnimationFrame(tick);
    });
}

const statsBlock = $('.hero-stats');
if (statsBlock && 'IntersectionObserver' in window) {
    const statsObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                animateCounters();
                observer.disconnect();
            }
        });
    }, { threshold: 0.4 });

    statsObserver.observe(statsBlock);
} else {
    animateCounters();
}

/* --------------------------------------------------------------- active nav link */

const navLinks = $$('.nav-link');
const sections = ['home', 'menu', 'about', 'gallery', 'contact']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

if ('IntersectionObserver' in window && sections.length) {
    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            navLinks.forEach((link) => {
                link.classList.toggle('is-active', link.getAttribute('href') === `#${entry.target.id}`);
            });
        });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

    sections.forEach((section) => sectionObserver.observe(section));
}

/* --------------------------------------------------------------- menu */

const menuCards = $$('.menu-card');
const menuTabs = $$('.menu-tab');
const menuMeta = $('#menuMeta');
const menuSearch = $('#menuSearch');
const menuEmpty = $('#menuEmpty');
const menuReset = $('#menuReset');

const categoryLabels = {
    starters: 'Starters',
    mains: 'Mains',
    breads: 'Breads & Rice',
    desserts: 'Desserts',
    drinks: 'Drinks'
};

let activeCategory = 'all';

const dishTitle = (card) => $('h3', card)?.textContent.trim() || '';
const dishDesc = (card) => $('.menu-body p', card)?.textContent.trim() || '';
const dishCategory = (card) => categoryLabels[card.dataset.category] || 'Dish';

// Add a category kicker, a "view dish" hint and button semantics to every card
menuCards.forEach((card) => {
    const body = $('.menu-body', card);
    const top = $('.menu-top', card);

    const kicker = document.createElement('span');
    kicker.className = 'menu-kicker';
    kicker.textContent = dishCategory(card);
    body.insertBefore(kicker, top);

    const view = document.createElement('span');
    view.className = 'menu-view';
    view.innerHTML = 'View dish <span aria-hidden="true">&#8594;</span>';
    body.appendChild(view);

    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `View details for ${dishTitle(card)}`);
});

// Category counts on the tabs
menuTabs.forEach((tab) => {
    const filter = tab.dataset.filter;
    const count = filter === 'all'
        ? menuCards.length
        : menuCards.filter((card) => card.dataset.category === filter).length;

    const badge = document.createElement('span');
    badge.className = 'tab-count';
    badge.textContent = String(count);
    tab.appendChild(badge);
});

function matchesSearch(card) {
    const query = menuSearch.value.trim().toLowerCase();
    if (!query) return true;

    const haystack = `${dishTitle(card)} ${dishDesc(card)} ${dishCategory(card)}`.toLowerCase();
    return haystack.includes(query);
}

function applyMenuFilter(category = activeCategory) {
    activeCategory = category;
    let visible = 0;

    menuCards.forEach((card) => {
        const inCategory = category === 'all' || card.dataset.category === category;
        const show = inCategory && matchesSearch(card);
        card.hidden = !show;
        if (show) visible += 1;
    });

    menuTabs.forEach((tab) => {
        const isActive = tab.dataset.filter === category;
        tab.classList.toggle('is-active', isActive);
        tab.setAttribute('aria-selected', String(isActive));
    });

    if (menuMeta) {
        menuMeta.textContent = `${visible} ${visible === 1 ? 'dish' : 'dishes'} · updated seasonally`;
    }

    if (menuEmpty) menuEmpty.hidden = visible !== 0;
}

menuTabs.forEach((tab) => {
    tab.addEventListener('click', () => applyMenuFilter(tab.dataset.filter || 'all'));
});

if (menuSearch) {
    menuSearch.addEventListener('input', () => applyMenuFilter());
}

if (menuReset) {
    menuReset.addEventListener('click', () => {
        menuSearch.value = '';
        applyMenuFilter('all');
        menuSearch.focus();
    });
}

/* --------------------------------------------------------------- dish quick view */

const dishModal = $('#dishModal');
const dishImg = $('#dishImg');
const dishFlag = $('#dishFlag');
const dishCat = $('#dishCat');
const dishTitleEl = $('#dishTitle');
const dishDescEl = $('#dishDesc');
const dishTags = $('#dishTags');
const dishPrice = $('#dishPrice');
const dishClose = $('#dishClose');
const dishReserve = $('#dishReserve');

let lastDishTrigger = null;

function openDish(card) {
    const price = $('.menu-price', card);
    const flag = $('.menu-flag', card);
    const image = $('img', card);

    dishTitleEl.textContent = dishTitle(card);
    dishCat.textContent = dishCategory(card);
    dishDescEl.textContent = dishDesc(card);
    dishPrice.textContent = price ? price.textContent : '';
    dishImg.src = image?.src || '';
    dishImg.alt = image?.alt || dishTitle(card);

    if (flag) {
        dishFlag.textContent = flag.textContent;
        dishFlag.hidden = false;
    } else {
        dishFlag.hidden = true;
    }

    dishTags.innerHTML = '';
    $$('.chip', card).forEach((chip) => {
        const clone = document.createElement('span');
        clone.className = chip.className;
        clone.textContent = chip.textContent;
        dishTags.appendChild(clone);
    });

    lastDishTrigger = card;
    dishModal.classList.add('open');
    dishModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
    dishClose.focus();
}

function closeDish(restoreFocus = true) {
    if (!dishModal.classList.contains('open')) return;

    dishModal.classList.remove('open');
    dishModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');

    if (restoreFocus && lastDishTrigger) lastDishTrigger.focus();
}

menuCards.forEach((card) => {
    card.addEventListener('click', () => openDish(card));
    card.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            openDish(card);
        }
    });
});

dishClose.addEventListener('click', () => closeDish());

dishModal.addEventListener('click', (event) => {
    if (event.target === dishModal) closeDish();
});

dishReserve.addEventListener('click', () => closeDish(false));

// Keep keyboard focus inside the panel while it is open
dishModal.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab') return;

    const focusable = $$('button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])', dishModal)
        .filter((el) => el.offsetParent !== null);

    if (!focusable.length) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
    }
});

applyMenuFilter('all');

/* --------------------------------------------------------------- gallery lightbox */

const lightbox = $('#lightbox');
const lightboxImg = $('#lightboxImg');
const lightboxCap = $('#lightboxCap');
const lightboxClose = $('#lightboxClose');

function openLightbox(item) {
    const img = $('img', item);
    if (!img) return;

    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightboxCap.textContent = item.dataset.caption || '';
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
    lightboxClose.focus();
}

function closeLightbox() {
    if (!lightbox.classList.contains('open')) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');

    setTimeout(() => {
        if (!lightbox.classList.contains('open')) {
            lightboxImg.src = '';
        }
    }, 300);
}

$$('.gallery-item').forEach((item) => {
    item.addEventListener('click', () => openLightbox(item));
});

lightboxClose.addEventListener('click', closeLightbox);
lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) closeLightbox();
});

/* --------------------------------------------------------------- testimonials */

const quotes = [
    {
        text: 'The dal makhani here ruined every other dal for me. Six hours of slow cooking, and you can taste every single one of them. We drove forty minutes and would do it again tonight.',
        author: 'Rhea Deshpande',
        role: 'Regular since 2016',
        stars: 5
    },
    {
        text: 'Booked the private dining room for my parents\u2019 anniversary. The team remembered every allergy we mentioned, and the gulab jamun cheesecake got a standing ovation. Genuinely warm people.',
        author: 'Karan & Meera Shah',
        role: 'Anniversary dinner',
        stars: 5
    },
    {
        text: 'As someone who grew up in Hyderabad, I am picky about biryani. Spice Route gets the rice right \u2014 separate grains, real saffron, and a meat-to-rice ratio I can respect.',
        author: 'Ayesha Rahman',
        role: 'Food writer, Pune Eats',
        stars: 5
    },
    {
        text: 'Came for a quiet weekday lunch and stayed three hours. The staff never rushed us, the chai kept coming, and the ambience is exactly what a long lunch should feel like.',
        author: 'Vikram Nair',
        role: 'Weekday regular',
        stars: 5
    }
];

const quoteCard = $('#quoteCard');
const quoteText = $('#quoteText');
const quoteAuthor = $('#quoteAuthor');
const quoteRole = $('#quoteRole');
const quoteStars = $('#quoteStars');
const quoteDots = $('#quoteDots');
const quotePrev = $('#quotePrev');
const quoteNext = $('#quoteNext');

let quoteIndex = 0;
let quoteTimer = null;
let quoteSwapTimer = null;

function renderQuote(index) {
    const quote = quotes[index];
    quoteText.textContent = `\u201C${quote.text}\u201D`;
    quoteAuthor.textContent = quote.author;
    quoteRole.textContent = quote.role;
    quoteStars.textContent = '★'.repeat(quote.stars);

    $$('.quote-dot', quoteDots).forEach((dot, i) => {
        dot.classList.toggle('is-active', i === index);
        dot.setAttribute('aria-current', i === index ? 'true' : 'false');
    });
}

function goToQuote(index) {
    if (index === quoteIndex) return;

    clearTimeout(quoteSwapTimer);
    quoteCard.classList.add('is-fading');

    quoteSwapTimer = setTimeout(() => {
        quoteIndex = (index + quotes.length) % quotes.length;
        renderQuote(quoteIndex);
        quoteCard.classList.remove('is-fading');
    }, reduceMotion ? 0 : 220);
}

function startQuotes() {
    if (reduceMotion) return;
    clearInterval(quoteTimer);
    quoteTimer = setInterval(() => goToQuote(quoteIndex + 1), 7000);
}

quotes.forEach((quote, index) => {
    const dot = document.createElement('button');
    dot.className = 'quote-dot';
    dot.type = 'button';
    dot.setAttribute('aria-label', `Review ${index + 1}: ${quote.author}`);
    dot.addEventListener('click', () => {
        goToQuote(index);
        startQuotes();
    });
    quoteDots.appendChild(dot);
});

renderQuote(0);
startQuotes();

quoteNext.addEventListener('click', () => {
    goToQuote(quoteIndex + 1);
    startQuotes();
});

quotePrev.addEventListener('click', () => {
    goToQuote(quoteIndex - 1);
    startQuotes();
});

const quoteWrap = $('.quote-wrap');
quoteWrap.addEventListener('mouseenter', () => clearInterval(quoteTimer));
quoteWrap.addEventListener('mouseleave', startQuotes);

/* --------------------------------------------------------------- reservation form */

const reserveForm = $('#reserveForm');
const resSubmit = $('#resSubmit');
const resSuccess = $('#resSuccess');
const dateInput = $('#resDate');
const timeSelect = $('#resTime');

const todayISO = (() => {
    const now = new Date();
    return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
})();

dateInput.min = todayISO;

// Fill the time dropdown: 12:00 PM through 10:30 PM
for (let hour = 12; hour <= 22; hour += 1) {
    for (const minutes of [0, 30]) {
        if (hour === 22 && minutes === 30) continue;

        const value = `${String(hour).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
        const displayHour = hour % 12 === 0 ? 12 : hour % 12;
        const suffix = hour < 12 ? 'AM' : 'PM';
        const option = document.createElement('option');
        option.value = value;
        option.textContent = `${displayHour}:${String(minutes).padStart(2, '0')} ${suffix}`;
        timeSelect.appendChild(option);
    }
}

function setFieldError(input, hasError) {
    const field = input.closest('.field');
    if (field) field.classList.toggle('has-error', hasError);
}

function validateReservation() {
    const name = $('#resName');
    const phone = $('#resPhone');
    const guests = $('#resGuests');

    const digits = phone.value.replace(/\D/g, '');
    const errors = [];

    if (name.value.trim().length < 2) {
        errors.push(name);
    }

    if (digits.length !== 10) {
        errors.push(phone);
    }

    if (!dateInput.value || dateInput.value < todayISO) {
        errors.push(dateInput);
    }

    if (!timeSelect.value) {
        errors.push(timeSelect);
    }

    if (!guests.value) {
        errors.push(guests);
    }

    [name, phone, dateInput, timeSelect, guests].forEach((input) => {
        setFieldError(input, errors.includes(input));
    });

    return errors;
}

$$('#reserveForm input, #reserveForm select, #reserveForm textarea').forEach((input) => {
    input.addEventListener('input', () => setFieldError(input, false));
    input.addEventListener('change', () => setFieldError(input, false));
});

reserveForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const errors = validateReservation();

    if (errors.length) {
        showToast('Please check the highlighted fields before sending.');
        errors[0].focus();
        return;
    }

    const guestLabel = $('#resGuests').value.replace(/\s*\(call us\)/i, '');
    const prettyDate = new Date(`${dateInput.value}T00:00:00`).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    });
    const prettyTime = timeSelect.options[timeSelect.selectedIndex].textContent;

    resSubmit.disabled = true;
    resSubmit.textContent = 'Sending request…';

    setTimeout(() => {
        resSubmit.disabled = false;
        resSubmit.textContent = 'Request a Table';

        resSuccess.textContent =
            `Thank you, ${$('#resName').value.trim().split(' ')[0]}! Table for ${guestLabel} on ${prettyDate} at ${prettyTime} requested. We'll confirm by SMS shortly.`;
        resSuccess.classList.add('show');

        reserveForm.reset();
        setFieldError(dateInput, false);
        showToast('Table request sent — we\u2019ll be in touch soon.');

        setTimeout(() => resSuccess.classList.remove('show'), 12000);
    }, reduceMotion ? 0 : 900);
});

/* --------------------------------------------------------------- newsletter */

const newsForm = $('#newsForm');
const newsEmail = $('#newsEmail');

newsForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const email = newsEmail.value.trim();
    const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);

    if (!isValid) {
        showToast('Please enter a valid email address.');
        newsEmail.focus();
        return;
    }

    newsForm.reset();
    showToast('You\u2019re on the list — see you at the next chef\u2019s table.');
});

/* --------------------------------------------------------------- footer year */

const yearEl = $('#year');
if (yearEl) yearEl.textContent = String(new Date().getFullYear());

/* --------------------------------------------------------------- image fallbacks */

$$('img').forEach((img) => {
    img.addEventListener('error', () => img.classList.add('img-broken'));
    if (img.complete && img.naturalWidth === 0) {
        img.classList.add('img-broken');
    }
});

/* --------------------------------------------------------------- keyboard */

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        closeNav();
        closeLightbox();
        closeDish();
    }
});

document.addEventListener('click', (event) => {
    if (!nav.classList.contains('open')) return;
    if (nav.contains(event.target) || navToggle.contains(event.target)) return;
    closeNav();
});
