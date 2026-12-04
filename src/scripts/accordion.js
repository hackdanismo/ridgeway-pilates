
  document.querySelectorAll('.faq-trigger').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const item = trigger.closest('.faq-item');
      const content = item.querySelector('.faq-content');
      const icon = item.querySelector('.faq-icon');
      const isOpen = trigger.getAttribute('aria-expanded') === 'true';

      trigger.setAttribute('aria-expanded', String(!isOpen));

      if (isOpen) {
        content.style.maxHeight = '0px';
        content.classList.remove('opacity-100');
        content.classList.add('opacity-0');
        icon.classList.remove('rotate-180');
      } else {
        content.style.maxHeight = content.scrollHeight + 'px';
        content.classList.remove('opacity-0');
        content.classList.add('opacity-100');
        icon.classList.add('rotate-180');
      }
    });
  });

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
