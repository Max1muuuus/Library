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

    const isMobile = /Mobi|Android|iPhone|iPad/.test(navigator.userAgent);

    const createCanvasLayer = () => {
        let canvas = document.getElementById('site-canvas');
        if (!canvas) {
            canvas = document.createElement('canvas');
            canvas.id = 'site-canvas';
            canvas.className = 'site-canvas';
            document.body.appendChild(canvas);
        }
        const ctx = canvas.getContext('2d');
        const resize = () => {
            const dpr = window.devicePixelRatio || 1;
            canvas.width = Math.ceil(window.innerWidth * dpr);
            canvas.height = Math.ceil(window.innerHeight * dpr);
            canvas.style.width = window.innerWidth + 'px';
            canvas.style.height = window.innerHeight + 'px';
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };
        window.addEventListener('resize', resize);
        resize();
        return { canvas, ctx };
    };

    const rand = (min, max) => Math.random() * (max - min) + min;

    const initParticlesSystem = (ctx) => {
        const particles = [];
        const maxParticles = isMobile ? 28 : 72;

        const spawnParticle = (x, y, burst) => {
            const p = {
                x: x !== undefined ? x : rand(0, window.innerWidth),
                y: y !== undefined ? y : rand(0, window.innerHeight),
                r: rand(0.6, burst ? 6 : 2.6),
                vx: rand(-0.6, 0.6) * (burst ? 4 : 1),
                vy: rand(-0.6, 0.6) * (burst ? 4 : 1),
                alpha: rand(0.12, 0.9),
                hue: rand(180, 300),
                life: rand(160, 480)
            };
            particles.push(p);
        };

        for (let i = 0; i < Math.min(40, maxParticles); i++) spawnParticle();

        const tick = () => {
            ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
            particles.forEach((p, i) => {
                p.x += p.vx;
                p.y += p.vy;
                p.vx *= 0.998;
                p.vy *= 0.998;
                p.life -= 1;

                p.vy += Math.sin((p.x + p.y) * 0.001) * 0.0006;

                ctx.beginPath();
                const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 6);
                g.addColorStop(0, `hsla(${p.hue},80%,70%,${p.alpha})`);
                g.addColorStop(0.35, `hsla(${p.hue},70%,60%,${p.alpha * 0.18})`);
                g.addColorStop(1, `rgba(10,10,14,0)`);
                ctx.fillStyle = g;
                ctx.arc(p.x, p.y, p.r * 6, 0, Math.PI * 2);
                ctx.fill();

                if (p.life <= 0 || p.x < -100 || p.x > window.innerWidth + 100 || p.y < -100 || p.y > window.innerHeight + 100) {
                    particles.splice(i, 1);
                }
            });

            if (particles.length < maxParticles && Math.random() < 0.28) spawnParticle();
        };

        return { tick, spawnParticle, particles };
    };

    const initBubbles = (container) => {
        const list = [];

        const make = (x, y, size) => {
            const el = document.createElement('div');
            el.className = 'bubble';
            el.style.left = `${x - size / 2}px`;
            el.style.top = `${y - size / 2}px`;

            el.innerHTML = `<div class="inner" style="width:${size}px;height:${size}px;border-radius:999px"></div>`;
            el.dataset.size = size;
            document.body.appendChild(el);
            list.push(el);

            return el;
        };

        const seed = isMobile ? 3 : 7;
        for (let i = 0; i < seed; i++) make(rand(80, window.innerWidth - 80), rand(80, window.innerHeight - 200), rand(60, 120));

        window.addEventListener('mousemove', (e) => {
            const cx = e.clientX / window.innerWidth - 0.5;
            const cy = e.clientY / window.innerHeight - 0.5;
            list.forEach((el, idx) => {
                const depth = (idx % 3) + 1;
                el.style.transform = `translate3d(${cx * depth * 18}px, ${cy * depth * 18}px, 0)`;
            });
        });

        return { make };
    };

    const canvasLayer = createCanvasLayer();
    const particlesSys = initParticlesSystem(canvasLayer.ctx);
    const bubbles = initBubbles(document.body);

    window.addEventListener('mousemove', (e) => {
        if (Math.random() < 0.06) particlesSys.spawnParticle(e.clientX, e.clientY, false);
    });

    window.addEventListener('click', (e) => {
        for (let i = 0; i < 8; i++) particlesSys.spawnParticle(e.clientX + rand(-14, 14), e.clientY + rand(-14, 14), true);
        if (Math.random() < 0.35) bubbles.make(e.clientX + rand(-40, 40), e.clientY + rand(-40, 40), rand(40, 80));
    });

    let lastFrame = 0;
    const loop = (t) => {
        if (!lastFrame) lastFrame = t;
        const dt = t - lastFrame;
        if (dt > 10) {
            particlesSys.tick();
            lastFrame = t;
        }
        requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);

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