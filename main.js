(() => {
    const h = document.querySelector('.header'),
        t = document.querySelector('.header__menu-toggle'),
        p = document.querySelector('.header__panel'),
        c = document.querySelector('.header__panel-close');

    if (!t || !p) return;

    const set = v => (p.classList.toggle('header__panel--open', v),
        t.setAttribute('aria-expanded', v),
        p.setAttribute('aria-hidden', !v));

    addEventListener('scroll', () => h?.classList.toggle('header--scrolled', scrollY > 12), { passive: true });
    h?.classList.toggle('header--scrolled', scrollY > 12);

    t.addEventListener('click', () => set(!p.classList.contains('header__panel--open')));
    c?.addEventListener('click', () => set(false));
    p.querySelectorAll('.header__panel-link').forEach(a => a.addEventListener('click', () => set(false)));

    document.addEventListener('click', e => (p.contains(e.target) || t.contains(e.target)) || set(false));
    document.addEventListener('keydown', e => e.key === 'Escape' && set(false));
})();


// -----------------------
(() => {
    const els = document.querySelectorAll('[data-reveal]');
    if (els[0]) {
        const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && (e.target.classList.add('is-revealed'), io.unobserve(e.target))), { threshold: .15 });
        els.forEach(el => io.observe(el));
    }

    const card = document.querySelector('[data-tilt]'), wrap = document.getElementById('heroVisual');
    if (!card || !wrap || !matchMedia('(pointer:fine)').matches) return;

    const max = 6, clamp = v => Math.max(-1, Math.min(1, v));
    let raf = 0;

    wrap.addEventListener('mousemove', e => {
        const r = wrap.getBoundingClientRect(),
            rx = -clamp((e.clientY - (r.top + r.height / 2)) / (r.height / 2)) * max,
            ry =  clamp((e.clientX - (r.left + r.width  / 2)) / (r.width  / 2)) * max;

        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => (card.style.transform = `translate(-50%,-50%) rotateX(${rx}deg) rotateY(${ry}deg)`));
    });

    wrap.addEventListener('mouseleave', () => (card.style.transform = 'translate(-50%,-50%) rotateX(0) rotateY(0)'));
})();

// -----------------------
(() => {
    const buttons = document.querySelectorAll('.game__more');
    if (!buttons.length) return;

    buttons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const card = btn.closest('.game');
            if (!card) return;

            const panel = card.querySelector('.game__more-panel');
            if (!panel) return;

            const isOpen = panel.classList.toggle('is-open');
            btn.setAttribute('aria-expanded', String(isOpen));
            panel.setAttribute('aria-hidden', String(!isOpen));
            btn.textContent = isOpen ? 'Zwiń' : 'Pokaż więcej';
        });
    });
})();

// -----------------------
document.addEventListener('DOMContentLoaded', () => {
    const els = [...document.querySelectorAll('.stat__value[data-count]')];
    if (!els.length) return;

    els.forEach(el => el.textContent = '0');

    const anim = (el) => {
        const t = +el.dataset.count;
        if (!t) return;

        let v = 0, s = Math.max(1, Math.ceil(t / 35));
        (function tick() {
            v = Math.min(t, v + s);
            el.textContent = v;
            v < t && requestAnimationFrame(tick);
        })();
    };

    if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries) => {
            entries.forEach(e => {
                if (!e.isIntersecting) return;
                anim(e.target);
                io.unobserve(e.target);
            });
        }, { threshold: 0.35 });

        els.forEach(el => io.observe(el));
        return;
    }

    els.forEach(anim);
});


// -----------------------
(() => {
    const slider = document.querySelector('.reviews__slider');
    if (!slider) return;

    const track = slider.querySelector('[data-track]');
    const viewport = slider.querySelector('[data-viewport]');
    const btnPrev = slider.querySelector('[data-prev]');
    const btnNext = slider.querySelector('[data-next]');
    const dots = Array.from(slider.querySelectorAll('[data-dot]'));

    if (!track || !viewport) return;

    let index = 0;
    let perView = 1;
    let totalSlides = 0;
    let maxIndex = 0;

    const getPerView = () => {
        const w = window.innerWidth;
        if (w >= 1200) return 3;
        if (w >= 980) return 2;
        return 1;
    };

    const recalc = () => {
        perView = getPerView();
        totalSlides = track.children.length;
        maxIndex = Math.max(0, totalSlides - perView);
        index = Math.min(index, maxIndex);
        update(true);
    };

    const setActiveDot = () => {
        if (!dots.length) return;
        dots.forEach((d) => d.classList.remove('is-active'));
        const safe = Math.min(index, dots.length - 1);
        dots[safe]?.classList.add('is-active');
    };

    const update = (skipAnim = false) => {
        const gap = parseFloat(getComputedStyle(track).gap || '0');
        const slide = track.children[0];
        if (!slide) return;

        const slideW = slide.getBoundingClientRect().width;
        const x = (slideW + gap) * index;

        if (skipAnim) track.style.transition = 'none';
        track.style.transform = `translateX(${-x}px)`;
        if (skipAnim) {
            // re-enable transition next frame
            requestAnimationFrame(() => {
                track.style.transition = 'transform 420ms ease';
            });
        }

        setActiveDot();
    };

    const prev = () => {
        index = Math.max(0, index - 1);
        update();
    };

    const next = () => {
        index = Math.min(maxIndex, index + 1);
        update();
    };

    btnPrev?.addEventListener('click', prev);
    btnNext?.addEventListener('click', next);

    dots.forEach((dot) => {
        dot.addEventListener('click', () => {
            const to = Number(dot.dataset.dot || 0);
            index = Math.min(maxIndex, Math.max(0, to));
            update();
        });
    });

    // Swipe
    let startX = 0;
    let curX = 0;
    let isDown = false;

    const onDown = (e) => {
        isDown = true;
        startX = (e.touches ? e.touches[0].clientX : e.clientX);
        curX = startX;
    };

    const onMove = (e) => {
        if (!isDown) return;
        curX = (e.touches ? e.touches[0].clientX : e.clientX);
    };

    const onUp = () => {
        if (!isDown) return;
        isDown = false;

        const diff = curX - startX;
        const threshold = 40;

        if (diff > threshold) prev();
        if (diff < -threshold) next();
    };

    viewport.addEventListener('mousedown', onDown);
    viewport.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);

    viewport.addEventListener('touchstart', onDown, { passive: true });
    viewport.addEventListener('touchmove', onMove, { passive: true });
    viewport.addEventListener('touchend', onUp);

    // Autoplay (optional)
    let timer = null;
    const startAuto = () => {
        stopAuto();
        timer = setInterval(() => {
            if (index >= maxIndex) index = 0;
            else index += 1;
            update();
        }, 5500);
    };
    const stopAuto = () => {
        if (timer) clearInterval(timer);
        timer = null;
    };

    slider.addEventListener('mouseenter', stopAuto);
    slider.addEventListener('mouseleave', startAuto);

    window.addEventListener('resize', recalc);
    recalc();
    startAuto();
})();

// ---------------------------------
(() => {
    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();

// ------------------
(() => {
    const items = document.querySelectorAll('.faq-item');
    if (!items.length) return;

    const set = (i, v) => {
        const b = i.querySelector('.faq-item__btn'),
            p = i.querySelector('.faq-item__panel');
        if (!b || !p) return;
        i.classList.toggle('is-open', v);
        b.setAttribute('aria-expanded', v);
        p.setAttribute('aria-hidden', !v);
        p.style.maxHeight = v ? p.scrollHeight + 'px' : '0px';
    };

    items.forEach(i => set(i, false));
    items.forEach(i => i.querySelector('.faq-item__btn')?.addEventListener('click', () => set(i, !i.classList.contains('is-open'))));
    addEventListener('resize', () => items.forEach(i => i.classList.contains('is-open') && (i.querySelector('.faq-item__panel').style.maxHeight = i.querySelector('.faq-item__panel').scrollHeight + 'px')));
})();


// ----------------------
(() => {
    const box = document.getElementById('cookie');
    if (!box) return;

    const KEY = 'dg_cookie_choice';
    if (localStorage.getItem(KEY)) return box.classList.add('is-hidden');

    const hide = (val) => {
        localStorage.setItem(KEY, val);
        box.classList.remove('is-show');
        setTimeout(() => box.classList.add('is-hidden'), 220);
    };

    document.getElementById('cookieAccept')?.addEventListener('click', () => hide('accept'));
    document.getElementById('cookieDecline')?.addEventListener('click', () => hide('decline'));

    requestAnimationFrame(() => box.classList.add('is-show'));
})();

