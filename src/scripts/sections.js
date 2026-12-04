(() => {
    const sections = [...document.querySelectorAll('[data-section-src]')];
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pending = new Map();
    const scripts = new Map();
    const supportsObserver = 'IntersectionObserver' in window;
    const revealInset = 100;

    function loadScript(src) {
        if (!scripts.has(src)) {
            scripts.set(src, new Promise((resolve, reject) => {
                const script = document.createElement('script');
                script.src = src;
                script.onload = resolve;
                script.onerror = () => {
                    scripts.delete(src);
                    script.remove();
                    reject(new Error('Section controls could not load'));
                };
                document.body.append(script);
            }));
        }
        return scripts.get(src);
    }

    function reveal(section) {
        if (!section.hasAttribute('data-loaded')) return;
        // Commit the initial opacity before starting the transition.
        getComputedStyle(section).opacity;
        section.classList.add('is-visible');
        revealObserver?.unobserve(section);
    }

    const revealObserver = supportsObserver ? new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) reveal(entry.target);
        });
    }, { threshold: 0, rootMargin: `0px 0px -${revealInset}px 0px` }) : null;

    async function load(section) {
        if (section.hasAttribute('data-loaded')) return true;
        if (pending.has(section)) return pending.get(section);
        const task = (async () => {
            section.setAttribute('aria-busy', 'true');
            try {
                const response = await fetch(section.dataset.sectionSrc);
                if (!response.ok) throw new Error(`Section request failed: ${response.status}`);
                const doc = new DOMParser().parseFromString(await response.text(), 'text/html');
                const content = doc.getElementById(section.id);
                if (!content) throw new Error('Section content missing');
                section.classList.add('section-reveal');
                section.replaceChildren(...content.childNodes);
                await loadScript(section.dataset.sectionScript);
                section.setAttribute('data-loaded', '');
                loadObserver?.unobserve(section);
                if (revealObserver) {
                    revealObserver.observe(section);
                    const bounds = section.getBoundingClientRect();
                    if (motion.matches || (bounds.top < window.innerHeight - revealInset && bounds.bottom > 0)) reveal(section);
                } else reveal(section);
                return true;
            } catch (error) {
                section.classList.remove('section-reveal');
                const message = document.createElement('p');
                message.className = 'section-loading';
                message.setAttribute('role', 'status');
                message.append('This section could not load. ');
                const retry = document.createElement('button');
                retry.type = 'button';
                retry.textContent = 'Try again';
                retry.addEventListener('click', () => load(section));
                message.append(retry);
                section.replaceChildren(message);
                return false;
            } finally {
                section.removeAttribute('aria-busy');
                pending.delete(section);
            }
        })();
        pending.set(section, task);
        return task;
    }

    // Only the next approaching section is fetched; its images and script are
    // not present in the initial document and cannot load before insertion.
    const loadObserver = supportsObserver ? new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) load(entry.target);
        });
    }, { rootMargin: '150px 0px', threshold: 0 }) : null;

    sections.forEach(section => {
        if (loadObserver) loadObserver.observe(section);
        else load(section);
    });

    function sectionFor(id) {
        return sections.find(section => section.id === id ||
            (section.dataset.sectionAnchors || '').split(' ').includes(id));
    }

    async function navigate() {
        let id;
        try { id = decodeURIComponent(location.hash.slice(1)); }
        catch { return; }
        const section = sectionFor(id);
        if (!section) return;
        if (await load(section)) {
            reveal(section);
            document.getElementById(id)?.scrollIntoView();
        }
    }

    document.addEventListener('click', event => {
        const link = event.target.closest('a[href^="#"]');
        if (!link || event.defaultPrevented || event.button !== 0 ||
            event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        let id;
        try { id = decodeURIComponent(link.hash.slice(1)); }
        catch { return; }
        if (!sectionFor(id)) return;
        event.preventDefault();
        if (location.hash !== link.hash) history.pushState(null, '', link.hash);
        navigate();
    });
    window.addEventListener('hashchange', navigate);
    navigate();
    document.addEventListener('focusin', event => {
        const section = event.target.closest('[data-section-src]');
        if (section) reveal(section);
    });
    motion.addEventListener('change', () => {
        if (motion.matches) sections.forEach(reveal);
    });
})();
