(() => {
    const header = document.getElementById('site-header');
    const nav = header.querySelector('.site-nav');
    const toggle = nav.querySelector('.site-nav__toggle');
    const label = toggle.querySelector('.site-nav__toggle-label');
    const links = nav.querySelector('.site-nav__links');
    const compact = window.matchMedia('(max-width: 1199px)');
    let lastScrollY = window.scrollY;

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const backgroundState = new Map();
    let closeTimer;

    function finishClose() {
        clearTimeout(closeTimer);
        nav.classList.remove('is-closing');
        header.classList.remove('menu-active');
    }

    function setOpen(open, restoreFocus = false) {
        const wasOpen = nav.classList.contains('is-open');
        clearTimeout(closeTimer);
        nav.classList.remove('is-closing');
        nav.classList.toggle('is-open', open);
        header.classList.toggle('menu-active', open);
        document.body.classList.toggle('menu-open', open);
        toggle.setAttribute('aria-expanded', String(open));
        label.textContent = open ? 'Close' : 'Menu';
        if (restoreFocus) toggle.focus();
        links.inert = compact.matches && !open;
        if (open) {
            header.classList.remove('-translate-y-full');
            for (const element of document.body.children) {
                if (element === header || element.tagName === 'SCRIPT') continue;
                backgroundState.set(element, element.inert);
                element.inert = true;
            }
        } else {
            backgroundState.forEach((inert, element) => { element.inert = inert; });
            backgroundState.clear();
            if (wasOpen && compact.matches && !motion.matches) {
                nav.classList.add('is-closing');
                header.classList.add('menu-active');
                closeTimer = setTimeout(finishClose, 400);
            }
        }
    }

    links.addEventListener('animationend', event => {
        if (event.animationName === 'menu-exit') finishClose();
    });
    links.inert = compact.matches;

    nav.classList.add('is-enhanced');
    toggle.hidden = false;
    toggle.addEventListener('click', () => {
        setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });
    links.addEventListener('click', event => {
        if (event.target.closest('a') && compact.matches) setOpen(false, true);
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Tab' && nav.classList.contains('is-open')) {
            const focusable = [...nav.querySelectorAll('a, button')];
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        }
        if (event.key === 'Escape' && nav.classList.contains('is-open')) {
            setOpen(false, true);
        }
    });
    document.addEventListener('click', event => {
        if (!nav.contains(event.target)) setOpen(false);
    });
    nav.addEventListener('focusout', event => {
        if (!nav.contains(event.relatedTarget)) setOpen(false);
    });
    compact.addEventListener('change', () => {
        const toggleFocused = document.activeElement === toggle;
        const linksFocused = links.contains(document.activeElement);
        setOpen(false);
        if (!compact.matches && toggleFocused) links.querySelector('a').focus();
        if (compact.matches && linksFocused) toggle.focus();
    });

    window.addEventListener('scroll', () => {
        const currentScrollY = Math.max(0, window.scrollY);
        const keepVisible = currentScrollY <= 50 ||
            nav.classList.contains('is-open') || nav.classList.contains('is-closing') || header.contains(document.activeElement);
        header.classList.toggle('-translate-y-full', !keepVisible && currentScrollY > lastScrollY);
        lastScrollY = currentScrollY;
    }, { passive: true });
})();
