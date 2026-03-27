


(function initHeroReveal() {
    const heroContent = document.getElementById('hero-content');
    if (!heroContent) return;

    setTimeout(() => {
        heroContent.style.animationPlayState = 'running';
    }, 20);
})();

(function initHeader() {
    const header = document.getElementById('main-header');
    const heroSection = document.getElementById('hero');
    if (!header || !heroSection) return;

    const observer = new IntersectionObserver(
        (entries) => {
            const [entry] = entries;
            if (!entry.isIntersecting) {
                header.classList.add('visible');
            } else {
                header.classList.remove('visible');
            }
        },
        {
            root: document.getElementById('scroll-container'),
            rootMargin: '0px',
            threshold: 0.15
        }
    );

    observer.observe(heroSection);
})();


(function initHamburger() {
    const btn = document.getElementById('hamburger-btn');
    const nav = document.getElementById('main-nav');
    if (!btn || !nav) return;

    function toggleMenu(forceClose) {
        const isOpen = btn.classList.contains('open');
        const shouldOpen = forceClose ? false : !isOpen;

        btn.classList.toggle('open', shouldOpen);
        nav.classList.toggle('open', shouldOpen);
        btn.setAttribute('aria-expanded', String(shouldOpen));
    }

    btn.addEventListener('click', () => toggleMenu());

    document.addEventListener('click', (e) => {
        if (!btn.contains(e.target) && !nav.contains(e.target)) {
            toggleMenu(true);
        }
    });
    nav.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => toggleMenu(true));
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') toggleMenu(true);
    });
})();

(function initSmoothScroll() {
    const scrollContainer = document.getElementById('scroll-container');
    if (!scrollContainer) return;

    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', (e) => {
            const targetId = anchor.getAttribute('href').slice(1);
            const target = document.getElementById(targetId);
            if (!target) return;
            e.preventDefault();

            target.scrollIntoView({ behavior: 'smooth' });
        });
    });
})();

(function initPremiumShowcase() {

    const premiumTabs = document.querySelectorAll('.premium-tab');
    const premiumPanels = document.querySelectorAll('.premium-panel');

    if (premiumTabs.length && premiumPanels.length) {

        function switchTab(targetId) {
            const activePanel = document.querySelector('.premium-panel.active');
            const nextPanel = document.getElementById(targetId);
            if (!nextPanel || nextPanel === activePanel) return;

            premiumTabs.forEach(t => {
                const isTarget = t.dataset.tab === targetId.replace('panel-', '');
                t.classList.toggle('active', isTarget);
                t.setAttribute('aria-selected', String(isTarget));
            });

            if (activePanel) {
                activePanel.classList.add('fading-out');

                activePanel.querySelectorAll('video').forEach(v => v.pause());

                setTimeout(() => {
                    activePanel.classList.remove('active', 'fading-out');
                    activePanel.setAttribute('hidden', '');

                    nextPanel.removeAttribute('hidden');
                    nextPanel.querySelectorAll('video').forEach(v => {
                        v.muted = true;
                        v.play().catch(() => { });
                    });
                    requestAnimationFrame(() => {
                        nextPanel.classList.add('active');
                    });
                }, 350);
            } else {
                nextPanel.removeAttribute('hidden');
                nextPanel.classList.add('active');
            }
        }

        premiumTabs.forEach(tab => {
            tab.addEventListener('click', () => switchTab('panel-' + tab.dataset.tab));
        });
    }
})();



(function initPerformanceCounters() {
    const section = document.getElementById('performance');
    const statNumbers = document.querySelectorAll('.perf-stat-number');
    const barFills = document.querySelectorAll('.perf-bar-fill');
    if (!section || !statNumbers.length) return;

    let animated = false;

    function animateCounter(el, target, duration) {
        const start = performance.now();
        const isDecimal = target < 100;
        const realTarget = isDecimal ? target / 10 : target;

        function update(now) {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);

            const eased = 1 - Math.pow(1 - progress, 3);
            const value = Math.round(realTarget * eased);

            if (isDecimal) {
                el.textContent = (value / 10).toFixed(1);
            } else {
                el.textContent = value.toLocaleString('tr-TR');
            }

            if (progress < 1) {
                requestAnimationFrame(update);
            } else {
                el.textContent = isDecimal
                    ? (realTarget / 10).toFixed(1)
                    : realTarget.toLocaleString('tr-TR');
            }
        }
        requestAnimationFrame(update);
    }

    function startAnimations() {
        if (animated) return;
        animated = true;

        statNumbers.forEach((el, i) => {
            const target = parseInt(el.dataset.target, 10);
            const delay = i * 150;
            setTimeout(() => animateCounter(el, target, 1800), delay);
        });

        barFills.forEach((bar, i) => {
            setTimeout(() => bar.classList.add('animate'), i * 150 + 300);
        });
    }

    const observer = new IntersectionObserver(
        (entries) => {
            if (entries[0].isIntersecting) startAnimations();
        },
        {
            root: document.getElementById('scroll-container'),
            threshold: 0.3
        }
    );

    observer.observe(section);
})();

(function initForm() {
    const form = document.getElementById('contact-form');
    const submitBtn = document.getElementById('submit-btn');
    const submitText = document.getElementById('submit-text');
    const submitSpinner = document.getElementById('submit-spinner');
    const successMsg = document.getElementById('form-success');
    if (!form) return;

    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
    }
    function showError(inputEl, errorId, message) {
        const errorEl = document.getElementById(errorId);
        inputEl.classList.add('error');
        inputEl.classList.remove('success');
        if (errorEl) errorEl.textContent = message;
        return false;
    }

    function showSuccess(inputEl, errorId) {
        const errorEl = document.getElementById(errorId);
        inputEl.classList.remove('error');
        inputEl.classList.add('success');
        if (errorEl) errorEl.textContent = '';
        return true;
    }

    function validateField(input) {
        const { id, value, required, type } = input;

        if (id === 'full-name') {
            if (!value.trim()) return showError(input, 'name-error', 'Ad soyad zorunludur.');
            if (value.trim().length < 3) return showError(input, 'name-error', 'En az 3 karakter giriniz.');
            return showSuccess(input, 'name-error');
        }

        if (id === 'email') {
            if (!value.trim()) return showError(input, 'email-error', 'E-posta adresi zorunludur.');
            if (!isValidEmail(value)) return showError(input, 'email-error', 'Geçerli bir e-posta adresi giriniz.');
            return showSuccess(input, 'email-error');
        }

        return true;
    }

    function validateForm() {
        let isValid = true;

        const nameInput = document.getElementById('full-name');
        const emailInput = document.getElementById('email');
        const privacyInput = document.getElementById('privacy');
        const privacyError = document.getElementById('privacy-error');

        if (!validateField(nameInput)) isValid = false;
        if (!validateField(emailInput)) isValid = false;

        if (!privacyInput.checked) {
            if (privacyError) privacyError.textContent = 'Gizlilik politikasını kabul etmelisiniz.';
            isValid = false;
        } else {
            if (privacyError) privacyError.textContent = '';
        }

        return isValid;
    }

    ['full-name', 'email'].forEach(id => {
        const input = document.getElementById(id);
        if (!input) return;

        input.addEventListener('blur', () => validateField(input));
        input.addEventListener('input', () => {
            if (input.classList.contains('error')) validateField(input);
        });
    });

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            const firstError = form.querySelector('.error');
            if (firstError) firstError.focus();
            return;
        }

        submitBtn.disabled = true;
        if (submitText) submitText.hidden = true;
        if (submitSpinner) submitSpinner.hidden = false;

        await new Promise(resolve => setTimeout(resolve, 1800));

        triggerSuccessParticles();

        form.style.transition = 'opacity 0.4s ease';
        form.style.opacity = '0';

        setTimeout(() => {
            form.style.display = 'none';
            if (successMsg) {
                successMsg.hidden = false;
                requestAnimationFrame(() => {
                    requestAnimationFrame(() => {
                        successMsg.classList.add('visible');
                    });
                });
            }
        }, 500);
    });

    function triggerSuccessParticles() {
        const container = document.getElementById('contact-form')?.parentElement;
        if (!container) return;

        const colors = ['#c0180c', '#e02010', '#ff4500', '#ffffff80'];
        for (let i = 0; i < 20; i++) {
            const p = document.createElement('span');
            p.style.cssText = `
        position: absolute;
        pointer-events: none;
        width: ${4 + Math.random() * 6}px;
        height: ${4 + Math.random() * 6}px;
        border-radius: 50%;
        background: ${colors[Math.floor(Math.random() * colors.length)]};
        left: ${20 + Math.random() * 60}%;
        top: 50%;
        opacity: 1;
        transition: transform ${0.8 + Math.random() * 0.8}s ease-out,
                    opacity   ${0.8 + Math.random() * 0.8}s ease-out;
        z-index: 10;
      `;
            container.appendChild(p);

            const angle = (Math.random() * 360) * (Math.PI / 180);
            const dist = 80 + Math.random() * 120;
            const dx = Math.cos(angle) * dist;
            const dy = Math.sin(angle) * dist - 80;

            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    p.style.transform = `translate(${dx}px, ${dy}px)`;
                    p.style.opacity = '0';
                });
            });

            setTimeout(() => p.remove(), 1600);
        }
    }
})();

(function initHeroVideo() {
    const video = document.getElementById('hero-video');
    if (!video) return;

    video.setAttribute('muted', '');
    video.muted = true;

    video.addEventListener('canplaythrough', () => {
        video.classList.add('loaded');
    });

    video.addEventListener('error', () => {
        video.style.display = 'none';
    });
})();

(function initSectionTracker() {
    const sections = document.querySelectorAll('.section');
    const navLinks = document.querySelectorAll('.nav-link:not(.nav-cta)');
    if (!sections.length) return;

    const sectionMap = {};
    navLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href && href.startsWith('#')) {
            sectionMap[href.slice(1)] = link;
        }
    });

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {

                    navLinks.forEach(l => l.removeAttribute('aria-current'));
                    const link = sectionMap[entry.target.id];
                    if (link) link.setAttribute('aria-current', 'page');
                }
            });
        },
        {
            root: document.getElementById('scroll-container'),
            threshold: 0.5
        }
    );

    sections.forEach(s => observer.observe(s));
})();
