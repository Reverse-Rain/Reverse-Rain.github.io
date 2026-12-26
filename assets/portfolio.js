// =========================================================================
// Project data — active products (from current repos) and earlier work (CV)
// =========================================================================
const ACTIVE_PROJECTS = [
    {
        id: 'hamdaz',
        featured: true,
        cats: ['ai', 'web'],
        date: 'Aug 2026 — Present',
        title: 'Hamdaz 2.0 — AI-native ERP',
        summary: "Our company's ERP for sales, quotes, proposals, HR and finance — with an AI assistant in every module.",
        flowLabel: 'LLM fallback chain',
        flow: ['Anthropic Claude', 'Groq', 'Cerebras', 'OpenRouter', 'Ollama'],
        modules: ['Intake', 'Classifier', 'Quoting', 'Proposals', 'Projects', 'Finance', 'HR', 'Leave', 'Meetings', 'Follow-ups', 'Workflows', 'Teams', 'Reports', 'Analytics', 'Notifications', 'AI Assistant', 'Admin', 'Zoho sync'],
        features: [
            '~30 modules: intake & classification, quoting, proposals, finance, HR, leave, meetings, workflows and analytics',
            'AI assistant with an agent loop, tool executor and policy layer, streaming responses',
            'Uses several LLM providers with automatic fallback, so work never stops if one goes down',
            'Microsoft Entra SSO, Zoho Books sync and Excel / Word / PDF import and export'
        ],
        stack: ['FastAPI', 'PostgreSQL', 'SQLAlchemy', 'Alembic', 'Next.js', 'TypeScript', 'Tailwind', 'SWR', 'OpenAI', 'Anthropic']
    },
    {
        id: 'h7',
        cats: ['web', 'mobile'],
        date: 'Nov 2025 — Present',
        title: 'H7 EdTech Learning Platform',
        summary: 'A school platform for admins, teachers and students, with a web app, mobile app and website.',
        flowLabel: 'Platform',
        flow: ['FastAPI API', 'React web', 'Expo app', 'Website'],
        features: [
            'Role-based access for admins, teachers and students with Firebase Auth',
            'Admissions, classes, exams, attendance, grades, tuition and finance',
            'Online classes create Google Meet links automatically; recordings are filed to a Shared Drive',
            'Pluggable storage: Firestore or Azure SQL behind the same API'
        ],
        stack: ['FastAPI', 'Firebase', 'Azure SQL', 'Google Workspace APIs', 'React', 'Vite', 'TanStack Query', 'Radix UI', 'Expo']
    },
    {
        id: 'cases',
        cats: ['web', 'mobile'],
        date: 'Aug 2026 — Present',
        title: 'Constituent Case Tracker',
        summary: "Helps a legislator's office record public requests, send them to field staff and track them until they're done.",
        flowLabel: 'Flow',
        flow: ['Front-desk console', 'FastAPI', 'Field app'],
        features: [
            'Front-desk web console for walk-ins, case lists and a live dashboard',
            'Field mobile app with a personal queue, status updates, site photos and push notifications',
            'One typed API client shared by the web and mobile apps; incremental sync endpoints for mobile',
            'Containerised and deployed on Azure Container Apps with PostgreSQL'
        ],
        stack: ['FastAPI', 'PostgreSQL', 'React 19', 'TanStack Query', 'Recharts', 'Expo', 'Docker', 'Azure']
    },
    {
        id: 'family',
        cats: ['mobile'],
        date: 'Aug 2026 — Present',
        title: 'Family Network App',
        summary: 'A private address book and family tree for a large family.',
        flowLabel: 'Flow',
        flow: ['Expo app', 'Express API', 'Cosmos DB'],
        features: [
            'Family tree chart you can pinch and pan, at any depth',
            'Noticeboard for notices, posters and ads with image upload',
            'Addresses on a map, plus Excel export',
            'Images processed with sharp and stored in Azure Blob'
        ],
        stack: ['React Native', 'Expo', 'Node.js', 'Express', 'Azure Cosmos DB', 'Azure Blob', 'zod', 'EAS']
    },
    {
        id: 'investor',
        cats: ['web'],
        date: 'Sep 2026 — Present',
        title: 'Shareholder Investment Portal',
        summary: 'Tracks projects, contracts and profit & loss for shareholders, and calculates each payout.',
        flowLabel: 'Flow',
        flow: ['React app', 'Express API', 'Azure SQL'],
        features: [
            "Monthly P&L that applies each shareholder's share for that exact month (share history)",
            'Contracts and documents stored in Azure Blob',
            'Feedback threads, JSON data import and JWT authentication'
        ],
        stack: ['React', 'Vite', 'TypeScript', 'Tailwind', 'Express', 'Azure SQL', 'Azure Blob']
    },
    {
        id: 'realestate',
        cats: ['web'],
        date: 'Sep 2026 — Present',
        title: 'Real-Estate Developer Website',
        summary: 'A fast website for a real-estate company in the UAE.',
        flowLabel: 'Build',
        flow: ['Typed content config', 'Astro', 'Static HTML'],
        features: [
            'Static Astro build that ships almost no JavaScript',
            'All content comes from one typed config file, so updates need no code changes',
            'Services, projects, leadership, accreditations and a downloadable brochure'
        ],
        stack: ['Astro', 'Tailwind v4', 'TypeScript']
    }
];

const ARCHIVE_PROJECTS = [
    {
        id: 'dashboard', date: 'Sep 2025', title: 'Team Analytics Dashboard',
        summary: 'A dashboard to track team tasks, progress and performance.',
        features: ['Improved task visibility and enabled data-driven decisions with real-time insights.'],
        stack: ['Analytics', 'Dashboard', 'Python']
    },
    {
        id: 'tasks', date: 'Sep 2025', title: 'Automated Task Assignment',
        summary: 'Assigns tasks automatically and sends reminders.',
        features: ['Streamlined task management, ensured timely updates and improved team coordination.'],
        stack: ['Automation', 'Notifications']
    },
    {
        id: 'attendance', date: 'Aug 2024 — Sep 2025', title: 'AI-Powered Attendance System',
        summary: 'Tracks attendance with AI, a chatbot and automatic reports.',
        features: ['Improved attendance monitoring and gave actionable insights through analytics dashboards.'],
        stack: ['AI', 'Chatbot', 'Reports']
    },
    {
        id: 'hrms', date: 'Jul 2024 — Sep 2025', title: 'HR Management System',
        summary: 'Manages hiring and onboarding, with AI to shortlist candidates and review interviews.',
        features: ['Reduced hiring time, improved candidate-evaluation accuracy and automated approvals and onboarding.'],
        stack: ['OpenAI', 'Flask', 'HR Tech']
    },
    {
        id: 'emufthi', date: 'Aug 2024', title: 'Emufthi',
        summary: 'An AI chatbot that answers Fatwa questions using religious texts.',
        features: ['Instant, reliable answers that made religious guidance more accessible.'],
        stack: ['LLM', 'Chatbot', 'Flask']
    },
    {
        id: 'educhat', date: 'Feb — Mar 2024', title: 'AI Educational Chatbot',
        summary: 'Upload a textbook, ask questions and create quizzes with AI.',
        features: ['Personalised, interactive study sessions and automated assessment material.'],
        stack: ['LLM', 'EdTech']
    },
    {
        id: 'nexus', date: 'Oct 2023 — May 2024', title: 'Nexus.ai',
        summary: 'AI that checks answer sheets and grades them automatically.',
        features: ['Accurate, rapid feedback that saves educators time.'],
        stack: ['Computer Vision', 'EdTech']
    },
    {
        id: 'medbot', date: 'Apr — Jun 2023', title: 'Medbot.ai',
        summary: 'A Telegram bot that analyses food photos, sends medicine reminders and predicts illness from symptoms.',
        features: ['More personalised, holistic health management for users.'],
        stack: ['Telegram', 'ML', 'Health']
    }
];

const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const tagsHTML = (list) => list.map(t => `<span>${esc(t)}</span>`).join('');

const flowHTML = (p) => !p.flow ? '' : `
    <div class="flow">
        <span class="flow-label mono">${esc(p.flowLabel)}</span>
        <div class="flow-nodes">
            ${p.flow.map((n, i) => `${i ? '<i class="bx bx-right-arrow-alt"></i>' : ''}<span class="flow-node">${esc(n)}</span>`).join('')}
        </div>
    </div>
    ${p.modules ? `<div class="flow"><span class="flow-label mono">Modules · ${p.modules.length}</span><div class="tags">${tagsHTML(p.modules)}</div></div>` : ''}`;

const statusHTML = '<span class="status"><span class="pulse-dot"></span>Active</span>';

const featuredCard = (p, i) => `
    <article class="work-card featured" data-id="${p.id}" data-cats="${p.cats.join(' ')}" tabindex="0" role="button" aria-label="${esc(p.title)} — details">
        <div class="wc-info">
            <div class="wc-meta"><span class="mono">${String(i + 1).padStart(2, '0')}</span>${statusHTML}<span class="mono">${esc(p.date)}</span></div>
            <h3 class="wc-title">${esc(p.title)}</h3>
            <p class="wc-summary">${esc(p.summary)}</p>
            <div class="tags">${tagsHTML(p.stack.slice(0, 7))}</div>
            <span class="wc-more">View details <i class='bx bx-right-arrow-alt'></i></span>
        </div>
        <div class="wc-visual" aria-hidden="true">
            <span class="mono flow-label">${esc(p.flowLabel)}</span>
            <ol class="chain">
                ${p.flow.map((n, j) => `
                    <li>
                        <span class="chain-dot"></span>
                        <span class="chain-name">${esc(n)}</span>
                        <span class="mono chain-role">${j ? 'fallback ' + String(j).padStart(2, '0') : 'primary'}</span>
                    </li>`).join('')}
            </ol>
            ${p.modules ? `<p class="mono chain-foot">${p.modules.length} modules · one AI assistant</p>` : ''}
        </div>
    </article>`;

const workCard = (p, i) => `
    <article class="work-card" data-id="${p.id}" data-cats="${p.cats.join(' ')}" tabindex="0" role="button" aria-label="${esc(p.title)} — details">
        <div class="wc-meta"><span class="mono">${String(i + 1).padStart(2, '0')}</span>${statusHTML}<span class="mono">${esc(p.date)}</span></div>
        <h3 class="wc-title">${esc(p.title)}</h3>
        <p class="wc-summary">${esc(p.summary)}</p>
        <div class="mini-flow mono" aria-hidden="true">
            ${p.flow.map((n, j) => `${j ? '<i class="bx bx-right-arrow-alt"></i>' : ''}<span>${esc(n)}</span>`).join('')}
        </div>
        <div class="wc-foot">
            <div class="tags">${tagsHTML(p.stack.slice(0, 4))}</div>
            <span class="wc-arrow"><i class='bx bx-right-arrow-alt'></i></span>
        </div>
    </article>`;

document.addEventListener('DOMContentLoaded', () => {
    const rootEl = document.documentElement;
    const hasGsap = typeof window.gsap !== 'undefined';
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const storage = {
        get(key) { try { return localStorage.getItem(key); } catch (e) { return null; } },
        set(key, value) { try { localStorage.setItem(key, value); } catch (e) { /* private mode */ } }
    };

    // =========================================================================
    // Render projects
    // =========================================================================
    const grid = document.querySelector('[data-list="active"]');
    if (grid) {
        const only = grid.dataset.only ? grid.dataset.only.split(' ') : null;
        grid.innerHTML = ACTIVE_PROJECTS.filter(p => !only || only.includes(p.id)).map((p, i) => (p.featured ? featuredCard : workCard)(p, i)).join('');
    }

    const archive = document.querySelector('[data-list="archive"]');
    if (archive) archive.innerHTML = ARCHIVE_PROJECTS.map(p => `
        <button class="archive-row" data-id="${p.id}">
            <span class="mono ar-date">${esc(p.date)}</span>
            <span class="ar-title">${esc(p.title)}</span>
            <span class="ar-desc">${esc(p.summary)}</span>
            <i class='bx bx-right-arrow-alt'></i>
        </button>`).join('');

    // =========================================================================
    // Theme toggle
    // =========================================================================
    const themeToggleBtn = document.querySelector('.theme-toggle');
    const portraitImg = document.querySelector('.portrait');
    const themeMeta = document.querySelector('meta[name="theme-color"]');

    const setPortrait = (theme) => {
        if (!portraitImg) return;
        portraitImg.srcset = [800, 1400, 1984].map(w => `assets/portrait-${theme}-${w}.webp ${w}w`).join(', ');
        portraitImg.src = `assets/portrait-${theme}-800.webp`;
    };

    const applyTheme = (theme) => {
        if (theme === 'light') rootEl.setAttribute('data-theme', 'light');
        else rootEl.removeAttribute('data-theme');
        storage.set('portfolio-theme', theme);
        setPortrait(theme);
        if (themeMeta) themeMeta.content = theme === 'light' ? '#f4f2ec' : '#0c0c0b';
    };

    applyTheme(storage.get('portfolio-theme') === 'light' ? 'light' : 'dark');

    themeToggleBtn.addEventListener('click', (e) => {
        const isSwitchingToDark = rootEl.hasAttribute('data-theme');
        const swapTheme = () => applyTheme(isSwitchingToDark ? 'dark' : 'light');

        if (!document.startViewTransition || reduceMotion) {
            swapTheme();
            return;
        }

        const rect = themeToggleBtn.getBoundingClientRect();
        const x = e.clientX || rect.left + rect.width / 2;
        const y = e.clientY || rect.top + rect.height / 2;
        const endRadius = Math.hypot(
            Math.max(x, window.innerWidth - x),
            Math.max(y, window.innerHeight - y)
        );

        const transition = document.startViewTransition(swapTheme);

        transition.ready.then(() => {
            const clipPath = [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${endRadius}px at ${x}px ${y}px)`
            ];

            document.documentElement.animate(
                {
                    clipPath: isSwitchingToDark ? clipPath : [...clipPath].reverse(),
                },
                {
                    duration: 600,
                    easing: "cubic-bezier(0.87, 0, 0.13, 1)",
                    pseudoElement: isSwitchingToDark
                        ? "::view-transition-new(root)"
                        : "::view-transition-old(root)",
                }
            );
        });
    });

    // =========================================================================
    // Navigation: mobile menu, scrolled state, progress, active link
    // =========================================================================
    const nav = document.querySelector('.site-nav');
    const menuToggle = document.querySelector('.menu-toggle');
    const navLinks = document.querySelectorAll('.nav-links a');
    const progress = document.querySelector('.scroll-progress');

    const setMenu = (open) => {
        rootEl.classList.toggle('menu-open', open);
        menuToggle.setAttribute('aria-expanded', String(open));
        menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };

    menuToggle.addEventListener('click', () => setMenu(!rootEl.classList.contains('menu-open')));
    navLinks.forEach(link => link.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
    window.matchMedia('(min-width: 860px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });

    let ticking = false;
    const onScroll = () => {
        const y = window.scrollY;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        nav.classList.toggle('scrolled', y > 10);
        progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
        ticking = false;
    };
    window.addEventListener('scroll', () => {
        if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
    }, { passive: true });
    onScroll();

    // =========================================================================
    // Experience accordion
    // =========================================================================
    document.querySelectorAll('.timeline-head').forEach(head => {
        head.addEventListener('click', () => {
            const item = head.closest('.timeline-item');
            const open = !item.classList.contains('open');
            item.classList.toggle('open', open);
            head.setAttribute('aria-expanded', String(open));
        });
    });

    // =========================================================================
    // Work: filter + detail modal
    // =========================================================================
    const cards = grid ? [...grid.querySelectorAll('.work-card')] : [];
    const filters = document.querySelectorAll('.filter');

    // When an odd number of regular cards is visible, let the last one span the row
    const balanceGrid = () => {
        const regular = cards.filter(c => !c.classList.contains('featured') && !c.classList.contains('is-hidden'));
        cards.forEach(c => c.classList.remove('span-full'));
        if (regular.length % 2 && regular.length > 1) regular[regular.length - 1].classList.add('span-full');
    };
    balanceGrid();

    filters.forEach(btn => {
        btn.addEventListener('click', () => {
            const filter = btn.dataset.filter;
            filters.forEach(f => {
                f.classList.toggle('active', f === btn);
                f.setAttribute('aria-pressed', String(f === btn));
            });

            const visible = [];
            cards.forEach(card => {
                const show = filter === 'all' || card.dataset.cats.split(' ').includes(filter);
                card.classList.toggle('is-hidden', !show);
                if (show) visible.push(card);
            });
            balanceGrid();

            if (hasGsap && !reduceMotion) {
                gsap.fromTo(visible, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.05, ease: 'power2.out', clearProps: 'transform,opacity' });
            }
            if (hasGsap && window.ScrollTrigger) ScrollTrigger.refresh();
        });
    });

    const modal = document.querySelector('.project-modal');
    const allProjects = Object.fromEntries([...ACTIVE_PROJECTS, ...ARCHIVE_PROJECTS].map(p => [p.id, p]));
    const activeIds = new Set(ACTIVE_PROJECTS.map(p => p.id));

    const openProject = (id) => {
        const p = allProjects[id];
        if (!p || !modal) return;
        modal.querySelector('.modal-date').textContent = p.date;
        modal.querySelector('.modal-status').innerHTML = activeIds.has(id) ? statusHTML : '';
        modal.querySelector('#modal-title').textContent = p.title;
        modal.querySelector('.modal-summary').textContent = p.summary;
        modal.querySelector('.modal-flow').innerHTML = flowHTML(p);
        modal.querySelector('.modal-features').innerHTML = p.features.map(f => `<li>${esc(f)}</li>`).join('');
        modal.querySelector('.modal-tags').innerHTML = tagsHTML(p.stack);
        if (typeof modal.showModal === 'function') modal.showModal();
        else modal.setAttribute('open', '');
        modal.scrollTop = 0;
    };

    document.querySelectorAll('[data-id]').forEach(el => {
        el.addEventListener('click', () => openProject(el.dataset.id));
        el.addEventListener('keydown', (e) => {
            if (el.tagName !== 'BUTTON' && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault();
                openProject(el.dataset.id);
            }
        });
    });

    if (modal) {
        const closeModal = () => (typeof modal.close === 'function' ? modal.close() : modal.removeAttribute('open'));
        modal.querySelector('.modal-close').addEventListener('click', closeModal);
        // A click on the backdrop lands on the dialog element itself
        modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
    }

    // Split the about statement into words for the scroll reveal
    const statement = document.querySelector('[data-words]');
    if (statement) statement.innerHTML = statement.textContent.trim().split(/\s+/).map(w => `<span class="w">${esc(w)}</span>`).join(' ');

    // =========================================================================
    // Copy to clipboard + toast
    // =========================================================================
    const toast = document.querySelector('.toast');
    let toastTimer;
    const showToast = (msg) => {
        if (!toast) return;
        toast.textContent = msg;
        toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove('show'), 2000);
    };

    document.querySelectorAll('[data-copy]').forEach(btn => {
        btn.addEventListener('click', async () => {
            const text = btn.dataset.copy;
            try {
                await navigator.clipboard.writeText(text);
                showToast(`Copied: ${text}`);
            } catch (e) {
                showToast(text);
            }
        });
    });

    // =========================================================================
    // Stat counters
    // =========================================================================
    const counterObserver = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            const target = Number(el.dataset.count);
            const suffix = el.dataset.suffix || '';
            obs.unobserve(el);
            if (reduceMotion) { el.textContent = target + suffix; return; }
            const start = performance.now();
            const duration = 1400;
            const step = (now) => {
                const t = Math.min((now - start) / duration, 1);
                el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3))) + (t === 1 ? suffix : '');
                if (t < 1) requestAnimationFrame(step);
            };
            requestAnimationFrame(step);
        });
    }, { threshold: 0.5 });
    const startCounters = () => document.querySelectorAll('.stat-num').forEach(c => counterObserver.observe(c));
    if (window.rrIntro) window.rrIntro.then(startCounters); else startCounters();

    // Website previews: load and play only while they are on screen
    const previews = document.querySelectorAll('.site-shot video');
    if (previews.length && !reduceMotion) {
        const watch = new IntersectionObserver(es => es.forEach(e => {
            if (e.isIntersecting) e.target.play().catch(() => { });
            else e.target.pause();
        }), { rootMargin: '120px' });
        previews.forEach(v => { v.muted = true; watch.observe(v); });
    }

    document.querySelectorAll('.year').forEach(y => { y.textContent = new Date().getFullYear(); });

    // =========================================================================
    // GSAP entrance & scroll animations
    // =========================================================================
    if (!hasGsap || reduceMotion) return;
    gsap.registerPlugin(ScrollTrigger);

    // On the home page this waits for the launch animation (intro.js)
    const entrance = gsap.timeline({ paused: !!window.rrIntro, defaults: { ease: 'power4.out' } })
        .from('.hero .kicker', { y: 14, opacity: 0, duration: 0.7 })
        .from('.hero-title .line > span', { yPercent: 110, duration: 1.1, stagger: 0.1 }, '-=0.4')
        .from('.hero-visual', { scale: 1.06, opacity: 0, duration: 1.8, ease: 'expo.out' }, 0.1)
        .from('.hero-sub, .hero-cta', { y: 18, opacity: 0, duration: 0.7, stagger: 0.08 }, '-=1.1')
        .from('.stats .stat', { y: 18, opacity: 0, duration: 0.6, stagger: 0.07 }, '-=0.7');
    if (window.rrIntro) window.rrIntro.then(() => entrance.play());

    gsap.utils.toArray('.section-head, .split-label, .sub-head').forEach(head => {
        gsap.from(head.children, {
            scrollTrigger: { trigger: head, start: 'top 88%' },
            y: 28, opacity: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out'
        });
    });

    ScrollTrigger.batch('.reveal, .work-card, .archive-row, .timeline-item', {
        start: 'top 92%',
        once: true,
        onEnter: batch => gsap.from(batch, { y: 36, opacity: 0, duration: 0.8, stagger: 0.07, ease: 'power3.out', clearProps: 'transform,opacity' })
    });

    gsap.utils.toArray('.chain').forEach(chain => {
        gsap.from(chain.children, {
            scrollTrigger: { trigger: chain, start: 'top 85%' },
            x: -16, opacity: 0, duration: 0.6, stagger: 0.09, ease: 'power3.out', clearProps: 'transform,opacity'
        });
    });

    if (document.querySelector('.statement')) gsap.fromTo('.statement .w', { opacity: 0.18 }, {
        opacity: 1,
        stagger: 0.05,
        ease: 'none',
        scrollTrigger: { trigger: '.statement', start: 'top 80%', end: 'bottom 50%', scrub: true }
    });

    gsap.from('.footer-title', {
        scrollTrigger: { trigger: '.site-footer', start: 'top 80%' },
        y: 50, opacity: 0, duration: 1.1, ease: 'power4.out'
    });
});
