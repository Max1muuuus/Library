document.addEventListener('DOMContentLoaded', () => {
    const loader = document.querySelector('.page-loader');
    document.body.classList.add('loaded');

    if (loader) {
        setTimeout(() => loader.classList.add('hidden'), 350);
    }

    const startTypewriter = () => {
        const el = document.querySelector('.typing');
        if (!el) return;

        const words = ['Досліджуйте', 'Читайте', 'Відкривайте', 'Експериментуйте'];
        let currentWordIndex = 0;
        let offset = 0;
        let forwards = true;
        let skipCount = 0;
        const skipDelay = 12;
        const speed = 80;

        const update = () => {
            el.textContent = words[currentWordIndex].substring(0, offset);

            if (forwards) {
                if (offset >= words[currentWordIndex].length) {
                    skipCount += 1;
                    if (skipCount === skipDelay) {
                        forwards = false;
                        skipCount = 0;
                    }
                } else {
                    offset += 1;
                }
            } else {
                if (offset === 0) {
                    forwards = true;
                    currentWordIndex = (currentWordIndex + 1) % words.length;
                } else {
                    offset -= 1;
                }
            }

            setTimeout(update, speed);
        };

        update();
    };

    const initParallax = () => {
        const shapes = document.querySelectorAll('.floating-shapes .shape');
        if (!shapes.length) return;

        const bounds = { w: window.innerWidth, h: window.innerHeight };

        window.addEventListener('mousemove', event => {
            const cx = event.clientX - bounds.w / 2;
            const cy = event.clientY - bounds.h / 2;

            shapes.forEach((shape, index) => {
                const depth = (index + 1) * 6;
                const tx = (cx / bounds.w) * depth * -1;
                const ty = (cy / bounds.h) * depth * -1;
                shape.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
            });
        });

        window.addEventListener('resize', () => {
            bounds.w = window.innerWidth;
            bounds.h = window.innerHeight;
        });
    };

    const initFeatureObserver = () => {
        const cards = document.querySelectorAll('.feature-card');
        if (!cards.length) return;

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('in-view');
                }
            });
        }, { threshold: 0.18 });

        cards.forEach(card => observer.observe(card));
    };

    const initScrollButton = () => {
        const button = document.querySelector('.scroll-down');
        if (!button) return;

        button.addEventListener('click', () => {
            const target = document.getElementById(button.getAttribute('data-target')) || document.querySelector('.features');
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    };

    const initLogoAnimation = () => {
        const logo = document.querySelector('.logo-big');
        if (!logo) return;
        logo.classList.add('js-animated');
    };

    startTypewriter();
    initParallax();
    initFeatureObserver();
    initScrollButton();
    initLogoAnimation();
});

window.addEventListener('load', () => {
    const loader = document.querySelector('.page-loader');
    if (loader && !loader.classList.contains('hidden')) {
        loader.classList.add('hidden');
    }
});