(() => {
  const triggers = document.querySelectorAll('.faq-trigger');

  function setExpanded(trigger, expanded) {
    const item = trigger.closest('.faq-item');
    const content = item.querySelector('.faq-content');
    const icon = item.querySelector('.faq-icon');

    trigger.setAttribute('aria-expanded', String(expanded));
    content.style.maxHeight = expanded ? content.scrollHeight + 'px' : '0px';
    content.classList.toggle('opacity-100', expanded);
    content.classList.toggle('opacity-0', !expanded);
    icon.classList.toggle('rotate-180', expanded);
  }

  triggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const shouldOpen = trigger.getAttribute('aria-expanded') !== 'true';
      triggers.forEach((other) => setExpanded(other, other === trigger && shouldOpen));
    });
  });
})();

// Initialise pricing tabs when the pricing section is inserted.

        const pricingTabs = document.querySelectorAll('[data-pricing-tab]');
        const pricingPanels = document.querySelectorAll('[data-pricing-panel]');

        pricingTabs.forEach((tab) => {
            tab.addEventListener('click', () => {

                const selectedPanel = tab.dataset.pricingTab;

                /*
                 * Reset all tabs.
                 */
                pricingTabs.forEach((item) => {
                    item.setAttribute('aria-selected', 'false');

                    item.classList.remove(
                        'bg-ridgeway-plum',
                        'text-white'
                    );

                    item.classList.add(
                        'text-ridgeway-aubergine'
                    );
                });

                /*
                 * Activate selected tab.
                 */
                tab.setAttribute('aria-selected', 'true');

                tab.classList.remove(
                    'text-ridgeway-aubergine'
                );

                tab.classList.add(
                    'bg-ridgeway-plum',
                    'text-white'
                );

                /*
                 * Change visible panel.
                 */
                pricingPanels.forEach((panel) => {

                    if (
                        panel.dataset.pricingPanel === selectedPanel
                    ) {
                        panel.classList.remove('hidden');
                    } else {
                        panel.classList.add('hidden');
                    }

                });

            });
        });
