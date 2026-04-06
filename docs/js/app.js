/* ========================================
   IA Intuitive - Main JavaScript
   Interactivité du site éducatif
   ======================================== */

(function() {
    'use strict';

    // ========================================
    // Configuration
    // ========================================
    const CONFIG = {
      storageKeys: {
        theme: 'ia-intuitive-theme',
        progress: 'ia-intuitive-progress',
        navState: 'ia-intuitive-nav'
      },
      defaultTheme: 'dark',
      scrollOffset: 100
    };

    const NAV_STRUCTURE = [
        { title: "Introduction", slug: "index", path: "index.html" },
        {
            title: "Fondamentaux des LLM",
            slug: "fundamentals",
            children: [
                { title: "Benchmarks des LLM", slug: "benchmarks", path: "pages/benchmarks.html" },
                { title: "La Tokenisation", slug: "tokenisation", path: "pages/tokenisation.html" },
                { title: "L'Embedding", slug: "embedding", path: "pages/embedding.html" },
                { title: "Encodage Positionnel", slug: "positional-encoding", path: "pages/positional-encoding.html" },
                { title: "L'Attention", slug: "attention", path: "pages/attention.html" },
                { title: "Couches de Compréhension", slug: "couches", path: "pages/couches.html" },
                { title: "Apprendre à Prédire", slug: "prediction", path: "pages/prediction.html" },
                { title: "Instruction Tuning", slug: "fine-tuning", path: "pages/fine-tuning.html" },
                { title: "GPT-2 from Scratch", slug: "gpt2-scratch", path: "pages/gpt2-scratch.html" },
            ]
        },
        {
            title: "Module 1 - Exercices",
            slug: "module1-exercices",
            children: [
                { title: "📋 Quiz d'Évaluation LLM", slug: "quiz-llm", path: "pages/quiz-llm.html" },
            ]
        },
        {
            title: "Prompt Engineering",
            slug: "prompt-engineering",
            children: [
                { title: "Introduction au Prompting", slug: "prompt-intro", path: "pages/prompt-intro.html" },
                { title: "Techniques Avancées", slug: "prompt-techniques", path: "pages/prompt-techniques.html" },
            ]
        },
        {
            title: "Claude Code",
            slug: "claude",
            children: [
                { title: "Introduction à Claude Code", slug: "claude-intro", path: "pages/claude/claude.html" },
                { title: "Module 1 : Installation et Configuration", slug: "project-setup", path: "pages/claude/modules/project-setup.html" },
                { title: "Module 2 : Utilisation des Commandes Intelligentes", slug: "smart-commands", path: "pages/claude/modules/smart-commands.html" },
                { title: "Module 3 : Commandes Slash (`/`) Essentielles", slug: "slash-commands", path: "pages/claude/modules/slash-commands.html" },
                { title: "Module 4 : Personnalisation avec .clauderc", slug: "memory-context", path: "pages/claude/modules/memory-context.html" },
                { title: "Module 5 : Exécution de Scripts Personnalisés", slug: "hooks", path: "pages/claude/modules/hooks.html" },
                { title: "Module 6 : Plugins et Outils MCP", slug: "mcp", path: "pages/claude/modules/mcp.html" },
                { title: "Module 7 : Gestion du Contexte et des Fichiers", slug: "plugins", path: "pages/claude/modules/plugins.html" },
                { title: "Module 8 : Recherche et Refactoring Global", slug: "workflows", path: "pages/claude/modules/workflows.html" },
                { title: "Module 9 : Débogage Avancé", slug: "advanced-features", path: "pages/claude/modules/advanced-features.html" },
                { title: "Module 10 : Sécurité des Données", slug: "skills", path: "pages/claude/modules/skills.html" },
                { title: "Module 11 : Scripts d'Automatisation (Workflows)", slug: "subagents", path: "pages/claude/modules/subagents.html" },
                { title: "Outil : Simulateur Interactif", slug: "playground", path: "pages/claude/playground.html" },
                { title: "Outil : Générateur .clauderc", slug: "config-builder", path: "pages/claude/config-builder.html" }
            ]
        }
    ];

    // ========================================
    // État de l'application
    // ========================================
    const state = {
      theme: CONFIG.defaultTheme,
      sidebarOpen: false,
      progress: {},
      navState: {}
    };

    // ========================================
    // Utilitaires
    // ========================================
    const utils = {
        save(key, value) {
            try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { console.warn('LocalStorage non disponible:', e); }
        },
        load(key, defaultValue = null) {
            try { const item = localStorage.getItem(key); return item ? JSON.parse(item) : defaultValue; } catch (e) { return defaultValue; }
        },
        debounce(func, wait) {
            let timeout;
            return function(...args) {
                const later = () => { clearTimeout(timeout); func(...args); };
                clearTimeout(timeout);
                timeout = setTimeout(later, wait);
            };
        },
        getCurrentSlug() {
            const path = window.location.pathname;
            if (path.endsWith('/') || path.endsWith('index.html')) return 'index';
            const match = path.match(/([^/]+)\.html$/);
            return match ? match[1] : 'index';
        },
        isRoot() {
             return !window.location.pathname.includes('/pages/');
        },
                resolvePath(path) {
            if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('file://')) return path;
            const currentPath = window.location.pathname;
            const pagesIndex = currentPath.indexOf('/pages/');
            let depth = 0;
            if (pagesIndex !== -1) {
                const afterPages = currentPath.substring(pagesIndex + 7);
                depth = (afterPages.match(/\//g) || []).length + 1;
            }
            const rootPrefix = depth > 0 ? '../'.repeat(depth) : '';
            return rootPrefix + path;
        }
    };

    // ========================================
    // Génération de la Sidebar
    // ========================================
    const sidebarBuilder = {
        init() {
            const sidebar = document.getElementById('sidebar');
            if (!sidebar) return;

            const logoHtml = `
            <div class="brand">
                <div class="brand-icon">
                    <i data-lucide="brain-circuit"></i>
                </div>
                <span class="brand-name">Nabil Mohammed</span>
            </div>`;

            const navHtml = `
            <nav class="sidebar-nav">
                ${NAV_STRUCTURE.map(item => this.buildItem(item)).join('')}
            </nav>`;

            // Add footer or extra links if needed
            const footerHtml = ``;

            sidebar.innerHTML = logoHtml + navHtml + footerHtml;

            // Lucide icons will be refreshed in main init
        },

        buildItem(item) {
            if (item.children) {
                return `
                <div class="nav-chapter" data-chapter="${item.slug}">
                    <button class="nav-chapter-header">
                        <span>${item.title}</span>
                        <i data-lucide="chevron-down" class="nav-chevron"></i>
                    </button>
                    <div class="nav-children">
                        ${item.children.map(child => this.buildLink(child)).join('')}
                    </div>
                </div>`;
            }
            return this.buildLink(item);
        },

        buildLink(item) {
            const finalPath = utils.resolvePath(item.path);
            const isActive = item.slug === utils.getCurrentSlug();
            return `
            <a href="${finalPath}" class="nav-item ${isActive ? 'active' : ''}" data-slug="${item.slug}">
                <span class="nav-text">${item.title}</span>
                ${isActive ? '<span class="active-indicator"></span>' : ''}
            </a>`;
        }
    };

    // ========================================
    // Gestion du Thème (Sombre/Clair)
    // ========================================
    const themeManager = {
      init() {
        const savedTheme = utils.load(CONFIG.storageKeys.theme);
        const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        state.theme = savedTheme || (systemPrefersDark ? 'dark' : 'light');
        this.apply();
        this.bindEvents();
      },
      apply() {
        document.documentElement.classList.remove('theme-light', 'theme-dark');
        document.documentElement.classList.add(`theme-${state.theme}`);

        const toggleBtn = document.querySelector('.theme-toggle i');
        if (toggleBtn) {
            toggleBtn.setAttribute('data-lucide', state.theme === 'dark' ? 'sun' : 'moon');
            if(window.lucide && window.lucide.createIcons) lucide.createIcons({ root: toggleBtn.parentElement });
        }
      },
      toggle() {
        state.theme = state.theme === 'dark' ? 'light' : 'dark';
        utils.save(CONFIG.storageKeys.theme, state.theme);
        this.apply();
      },
      bindEvents() {
        const btn = document.querySelector('.theme-toggle');
        if (btn) btn.addEventListener('click', () => this.toggle());
      }
    };

    // ========================================
    // Menu Mobile
    // ========================================
    const mobileMenu = {
      init() {
        this.sidebar = document.getElementById('sidebar');
        this.btn = document.querySelector('.mobile-menu-toggle');

        if (!document.querySelector('.sidebar-overlay')) {
            const overlay = document.createElement('div');
            overlay.className = 'sidebar-overlay';
            document.body.appendChild(overlay);
            this.overlay = overlay;
        } else {
            this.overlay = document.querySelector('.sidebar-overlay');
        }

        this.bindEvents();
      },
      toggle() {
        this.sidebar.classList.toggle('open');
        this.overlay.classList.toggle('active');
      },
      close() {
        this.sidebar.classList.remove('open');
        this.overlay.classList.remove('active');
      },
      bindEvents() {
        if (this.btn) this.btn.addEventListener('click', () => this.toggle());
        if (this.overlay) this.overlay.addEventListener('click', () => this.close());
      }
    };

    // ========================================
    // Navigation Arborescente (Expand/Collapse)
    // ========================================
    const navTree = {
      init() {
        state.navState = utils.load(CONFIG.storageKeys.navState, {});

        const activeItem = document.querySelector('.nav-item.active');
        if (activeItem) {
            const chapter = activeItem.closest('.nav-chapter');
            if (chapter) {
                const chapterId = chapter.getAttribute('data-chapter');
                state.navState[chapterId] = true;
            }
        }

        this.restoreState();
        this.bindEvents();
      },
      restoreState() {
        document.querySelectorAll('.nav-chapter').forEach(chapter => {
            const id = chapter.getAttribute('data-chapter');
            if (state.navState[id]) {
                const children = chapter.querySelector('.nav-children');
                const chevron = chapter.querySelector('.nav-chevron');
                if(children) children.classList.add('open');
                if(chevron) chevron.classList.add('open');
            }
        });
      },
      toggle(chapter) {
        const id = chapter.getAttribute('data-chapter');
        const children = chapter.querySelector('.nav-children');
        const chevron = chapter.querySelector('.nav-chevron');

        const isOpen = children.classList.toggle('open');
        chevron.classList.toggle('open');

        state.navState[id] = isOpen;
        utils.save(CONFIG.storageKeys.navState, state.navState);
      },
      bindEvents() {
        document.querySelectorAll('.nav-chapter-header').forEach(header => {
            header.addEventListener('click', (e) => {
                e.preventDefault();
                this.toggle(header.closest('.nav-chapter'));
            });
        });
      }
    };

    // ========================================
    // Table des Matières (Auto-Generated)
    // ========================================
    const tocManager = {
        init() {
            const tocContainer = document.querySelector('.toc');
            if (!tocContainer) return;

            const headings = Array.from(document.querySelectorAll('.content-body h2, .content-body h3'));
            if (headings.length === 0) return;

            const tocTitle = document.createElement('h3');
            tocTitle.textContent = "Sur cette page";
            tocTitle.className = "toc-title";
            tocContainer.appendChild(tocTitle);

            const tocList = document.createElement('ul');
            tocList.className = "toc-list";

            headings.forEach(heading => {
                if (!heading.id) {
                    heading.id = heading.textContent.toLowerCase().replace(/[^a-z0-9]+/g, '-');
                }

                const li = document.createElement('li');
                li.className = `toc-item toc-${heading.tagName.toLowerCase()}`;
                const a = document.createElement('a');
                a.href = `#${heading.id}`;
                a.textContent = heading.textContent;
                li.appendChild(a);
                tocList.appendChild(li);
            });

            tocContainer.appendChild(tocList);
        }
    };

    // ========================================
    // Initialisation Globale
    // ========================================
    function initApp() {
        sidebarBuilder.init();
        themeManager.init();
        mobileMenu.init();
        navTree.init();
        tocManager.init();

        if(window.lucide && window.lucide.createIcons) lucide.createIcons();
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initApp);
    } else {
      initApp();
    }

})();


