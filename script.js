/**
 * Minimalist Sketchbook Portfolio
 * Interactive JavaScript for micro-interactions and animations
 */

document.addEventListener('DOMContentLoaded', () => {
    // Initialize all modules
    CursorTrail.init();
    Navigation.init();
    ScrollAnimations.init();
    PageTransitions.init();
    FormInteractions.init();

    // Mark sketchbook as loaded
    document.querySelector('.sketchbook').classList.add('loaded');
});

/**
 * Cursor Trail Effect
 * Creates a subtle pencil-like trail following the cursor
 */
const CursorTrail = {
    canvas: null,
    ctx: null,
    points: [],
    maxPoints: 20,
    isDrawing: false,

    init() {
        this.canvas = document.getElementById('cursor-trail');
        if (!this.canvas) return;

        this.ctx = this.canvas.getContext('2d');
        this.resize();

        window.addEventListener('resize', () => this.resize());
        document.addEventListener('mousemove', (e) => this.onMouseMove(e));
        document.addEventListener('mousedown', () => this.isDrawing = true);
        document.addEventListener('mouseup', () => this.isDrawing = false);

        this.animate();
    },

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    },

    onMouseMove(e) {
        this.points.push({
            x: e.clientX,
            y: e.clientY,
            age: 0
        });

        if (this.points.length > this.maxPoints) {
            this.points.shift();
        }
    },

    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        if (this.points.length > 1) {
            this.ctx.beginPath();
            this.ctx.moveTo(this.points[0].x, this.points[0].y);

            for (let i = 1; i < this.points.length; i++) {
                const point = this.points[i];
                const prevPoint = this.points[i - 1];

                // Smooth curve between points
                const midX = (prevPoint.x + point.x) / 2;
                const midY = (prevPoint.y + point.y) / 2;

                this.ctx.quadraticCurveTo(prevPoint.x, prevPoint.y, midX, midY);

                // Increase age
                point.age++;
            }

            // Style the trail
            const opacity = this.isDrawing ? 0.4 : 0.15;
            this.ctx.strokeStyle = `rgba(74, 74, 74, ${opacity})`;
            this.ctx.lineWidth = this.isDrawing ? 2 : 1;
            this.ctx.lineCap = 'round';
            this.ctx.lineJoin = 'round';
            this.ctx.stroke();
        }

        // Remove old points
        this.points = this.points.filter(p => p.age < 20);

        requestAnimationFrame(() => this.animate());
    }
};

/**
 * Navigation Module
 * Handles nav visibility and active states
 */
const Navigation = {
    nav: null,
    links: [],
    sections: [],
    pageNumber: null,
    lastScrollY: 0,

    init() {
        this.nav = document.getElementById('nav');
        this.links = document.querySelectorAll('.nav-link');
        this.sections = document.querySelectorAll('.page:not(.cover)');
        this.pageNumber = document.getElementById('current-page');

        window.addEventListener('scroll', () => this.onScroll());

        // Smooth scroll for nav links
        this.links.forEach(link => {
            link.addEventListener('click', (e) => this.onLinkClick(e));
        });

        // Initial check
        this.onScroll();
    },

    onScroll() {
        const scrollY = window.scrollY;
        const windowHeight = window.innerHeight;

        // Show/hide nav based on scroll position
        if (scrollY > windowHeight * 0.5) {
            this.nav.classList.add('visible');
        } else {
            this.nav.classList.remove('visible');
        }

        // Update active section
        let currentSection = '';
        let pageNum = 1;

        this.sections.forEach((section, index) => {
            const rect = section.getBoundingClientRect();
            if (rect.top < windowHeight * 0.5) {
                currentSection = section.id;
                pageNum = index + 1;
            }
        });

        // Update nav link active state
        this.links.forEach(link => {
            link.classList.remove('active');
            if (link.dataset.section === currentSection) {
                link.classList.add('active');
            }
        });

        // Update page number with animation
        if (this.pageNumber.textContent !== String(pageNum).padStart(2, '0')) {
            this.pageNumber.style.transform = 'translateY(-10px)';
            this.pageNumber.style.opacity = '0';

            setTimeout(() => {
                this.pageNumber.textContent = String(pageNum).padStart(2, '0');
                this.pageNumber.style.transform = 'translateY(0)';
                this.pageNumber.style.opacity = '1';
            }, 150);
        }

        this.lastScrollY = scrollY;
    },

    onLinkClick(e) {
        e.preventDefault();
        const targetId = e.target.getAttribute('href').slice(1);
        const target = document.getElementById(targetId);

        if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
        }
    }
};

/**
 * Scroll Animations
 * Handles reveal animations on scroll
 */
const ScrollAnimations = {
    elements: [],
    observer: null,

    init() {
        // Elements to animate
        this.elements = [
            ...document.querySelectorAll('.section-header'),
            ...document.querySelectorAll('.gallery-item'),
            ...document.querySelectorAll('.about-text'),
            ...document.querySelectorAll('.margin-notes'),
            ...document.querySelectorAll('.contact-content')
        ];

        // Create intersection observer
        this.observer = new IntersectionObserver(
            (entries) => this.onIntersect(entries),
            {
                root: null,
                rootMargin: '0px 0px -100px 0px',
                threshold: 0.1
            }
        );

        // Observe all elements
        this.elements.forEach(el => {
            this.observer.observe(el);
        });
    },

    onIntersect(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('in-view');

                // Optional: unobserve after animation
                // this.observer.unobserve(entry.target);
            }
        });
    }
};

/**
 * Page Transitions
 * Handles page flip effects and transitions
 */
const PageTransitions = {
    pages: [],
    currentPage: 0,

    init() {
        this.pages = document.querySelectorAll('.page');

        // Add page flip effect on scroll
        window.addEventListener('scroll', () => this.onScroll());

        // Add hover effect to page folds
        document.querySelectorAll('.page-fold').forEach(fold => {
            fold.addEventListener('click', () => this.onFoldClick(fold));
        });
    },

    onScroll() {
        const scrollY = window.scrollY;
        const windowHeight = window.innerHeight;

        this.pages.forEach((page, index) => {
            const rect = page.getBoundingClientRect();
            const progress = 1 - (rect.top / windowHeight);

            // Parallax effect for page content
            if (progress > 0 && progress < 2) {
                const content = page.querySelector('.page-content');
                if (content) {
                    const translateY = Math.max(0, (1 - progress) * 30);
                    content.style.transform = `translateY(${translateY}px)`;
                    content.style.opacity = Math.min(1, progress);
                }
            }
        });
    },

    onFoldClick(fold) {
        const page = fold.closest('.page');
        const nextPage = page.nextElementSibling;

        if (nextPage && nextPage.classList.contains('page')) {
            nextPage.scrollIntoView({ behavior: 'smooth' });
        }
    }
};

/**
 * Form Interactions
 * Handles contact form micro-interactions
 */
const FormInteractions = {
    form: null,

    init() {
        this.form = document.getElementById('contact-form');
        if (!this.form) return;

        // Input focus effects
        const inputs = this.form.querySelectorAll('input, textarea');
        inputs.forEach(input => {
            input.addEventListener('focus', () => this.onInputFocus(input));
            input.addEventListener('blur', () => this.onInputBlur(input));
            input.addEventListener('input', () => this.onInputChange(input));
        });

        // Form submit
        this.form.addEventListener('submit', (e) => this.onSubmit(e));
    },

    onInputFocus(input) {
        const group = input.closest('.form-group');
        group.classList.add('focused');

        // Add subtle shake animation
        input.style.animation = 'none';
        input.offsetHeight; // Trigger reflow
        input.style.animation = 'inputFocus 0.3s ease';
    },

    onInputBlur(input) {
        const group = input.closest('.form-group');
        if (!input.value) {
            group.classList.remove('focused');
        }
    },

    onInputChange(input) {
        // Character counter for textarea
        if (input.tagName === 'TEXTAREA') {
            const maxLength = 500;
            const remaining = maxLength - input.value.length;

            // Could add a counter display here
        }
    },

    onSubmit(e) {
        e.preventDefault();

        const btn = this.form.querySelector('.submit-btn');
        const btnText = btn.querySelector('.btn-text');

        // Animate button
        btn.style.pointerEvents = 'none';
        btnText.textContent = 'Sending...';

        // Simulate form submission
        setTimeout(() => {
            btnText.textContent = 'Sent!';
            btn.style.background = 'var(--ink-black)';
            btn.style.color = 'var(--paper-cream)';

            // Reset form
            setTimeout(() => {
                this.form.reset();
                btnText.textContent = 'Send';
                btn.style.pointerEvents = 'auto';
                btn.style.background = '';
                btn.style.color = '';

                // Show success message
                this.showSuccessMessage();
            }, 2000);
        }, 1500);
    },

    showSuccessMessage() {
        const message = document.createElement('div');
        message.className = 'success-message';
        message.innerHTML = `
            <span class="success-icon">✓</span>
            <span>Message sent successfully!</span>
        `;
        message.style.cssText = `
            position: fixed;
            bottom: 30px;
            left: 50%;
            transform: translateX(-50%) translateY(20px);
            background: var(--ink-black);
            color: var(--paper-cream);
            padding: 15px 30px;
            font-family: var(--font-clean);
            font-size: 0.9rem;
            display: flex;
            align-items: center;
            gap: 10px;
            opacity: 0;
            transition: all 0.3s ease;
            z-index: 1000;
        `;

        document.body.appendChild(message);

        // Animate in
        requestAnimationFrame(() => {
            message.style.opacity = '1';
            message.style.transform = 'translateX(-50%) translateY(0)';
        });

        // Remove after delay
        setTimeout(() => {
            message.style.opacity = '0';
            message.style.transform = 'translateX(-50%) translateY(20px)';
            setTimeout(() => message.remove(), 300);
        }, 3000);
    }
};

/**
 * Artwork Hover Effects
 * Additional micro-interactions for gallery items
 */
document.querySelectorAll('.gallery-item').forEach(item => {
    const frame = item.querySelector('.artwork-frame');

    item.addEventListener('mouseenter', () => {
        // Add subtle random rotation
        const rotation = (Math.random() - 0.5) * 4;
        frame.style.transform = `translateY(-10px) rotate(${rotation}deg)`;
    });

    item.addEventListener('mouseleave', () => {
        frame.style.transform = '';
    });

    // Tilt effect on mouse move
    item.addEventListener('mousemove', (e) => {
        const rect = item.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateX = (y - centerY) / 20;
        const rotateY = (centerX - x) / 20;

        frame.style.transform = `
            translateY(-10px)
            perspective(1000px)
            rotateX(${rotateX}deg)
            rotateY(${rotateY}deg)
        `;
    });
});

/**
 * Keyboard Navigation
 */
document.addEventListener('keydown', (e) => {
    const sections = ['cover', 'works', 'about', 'contact'];
    const currentSection = sections.find(id => {
        const el = document.getElementById(id);
        const rect = el.getBoundingClientRect();
        return rect.top >= -100 && rect.top < window.innerHeight / 2;
    });

    const currentIndex = sections.indexOf(currentSection);

    if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault();
        const nextIndex = Math.min(currentIndex + 1, sections.length - 1);
        document.getElementById(sections[nextIndex]).scrollIntoView({ behavior: 'smooth' });
    }

    if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        const prevIndex = Math.max(currentIndex - 1, 0);
        document.getElementById(sections[prevIndex]).scrollIntoView({ behavior: 'smooth' });
    }
});

/**
 * Preload animations CSS
 */
const style = document.createElement('style');
style.textContent = `
    @keyframes inputFocus {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-2px); }
        75% { transform: translateX(2px); }
    }
`;
document.head.appendChild(style);

/**
 * Easter egg: Konami code reveals a hidden message
 */
const konamiCode = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
let konamiIndex = 0;

document.addEventListener('keydown', (e) => {
    if (e.key === konamiCode[konamiIndex]) {
        konamiIndex++;
        if (konamiIndex === konamiCode.length) {
            document.body.style.transition = 'filter 0.5s';
            document.body.style.filter = 'sepia(0.3) contrast(1.1)';

            const toast = document.createElement('div');
            toast.textContent = '✨ Vintage mode activated';
            toast.style.cssText = `
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: var(--ink-black);
                color: var(--paper-cream);
                padding: 20px 40px;
                font-family: var(--font-handwritten);
                font-size: 1.5rem;
                z-index: 9999;
                animation: fadeInOut 3s ease forwards;
            `;
            document.body.appendChild(toast);

            setTimeout(() => {
                document.body.style.filter = '';
                toast.remove();
            }, 3000);

            konamiIndex = 0;
        }
    } else {
        konamiIndex = 0;
    }
});

// Add fadeInOut animation
const easterEggStyle = document.createElement('style');
easterEggStyle.textContent = `
    @keyframes fadeInOut {
        0%, 100% { opacity: 0; transform: translate(-50%, -50%) scale(0.9); }
        10%, 90% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
    }
`;
document.head.appendChild(easterEggStyle);
