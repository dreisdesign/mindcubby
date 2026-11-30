/**
 * Shared Smoothie Hub Script
 * Initializes theme/appearance syncing across the hub header and preview iframes.
 */
(function () {
    if (window.self !== window.top) {
        document.documentElement.classList.add('in-iframe');
    } else {
        const footer = document.createElement('footer');
        footer.className = 'site-footer';
        footer.innerHTML = `&copy; ${new Date().getFullYear()} MindCubby`;
        document.body.appendChild(footer);
    }
    const appearanceControls = document.getElementById('appearance-controls');
    const root = document.documentElement;
    const iframes = document.querySelectorAll('.component-preview iframe');

    iframes.forEach((iframe) => {
        iframe.setAttribute('scrolling', 'no');
        iframe.setAttribute('tabindex', '-1');
        iframe.setAttribute('aria-hidden', 'true');
    });

    const savedTheme = localStorage.getItem('smoothie-theme') || 'vanilla';
    const savedAppearance = localStorage.getItem('smoothie-appearance') || 'light';
    let currentAppearance = savedAppearance;

    root.classList.add(`theme-${savedTheme}`, `appearance-${savedAppearance}`);

    function broadcastToIframes() {
        const currentTheme = [...root.classList]
            .find((c) => c.startsWith('theme-'))
            ?.replace('theme-', '') || 'vanilla';

        iframes.forEach((iframe) => {
            try {
                iframe.contentWindow.postMessage(
                    {
                        type: 'smoothie-theme-update',
                        theme: currentTheme,
                        appearance: currentAppearance
                    },
                    '*'
                );
            } catch (e) {
                // iframe not ready yet; handled on load
            }

            const updateIframe = () => {
                try {
                    if (!iframe.contentDocument) return;
                    const iframeRoot = iframe.contentDocument.documentElement;
                    if (!iframeRoot) return;
                    iframeRoot.classList.remove(
                        'theme-vanilla',
                        'theme-blueberry',
                        'theme-strawberry',
                        'appearance-light',
                        'appearance-dark'
                    );
                    iframeRoot.classList.add(`theme-${currentTheme}`, `appearance-${currentAppearance}`);
                } catch (e) {
                    // Cross-origin or not ready
                }
            };

            if (!iframe._themeListenerAdded) {
                iframe.addEventListener('load', updateIframe);
                iframe._themeListenerAdded = true;
            }

            setTimeout(updateIframe, 100);
        });
    }

    broadcastToIframes();

    if (appearanceControls) {
        appearanceControls.addEventListener('theme-changed', (e) => {
            const theme = e.detail.theme;
            root.classList.remove('theme-vanilla', 'theme-blueberry', 'theme-strawberry');
            root.classList.add(`theme-${theme}`);
            localStorage.setItem('smoothie-theme', theme);
            broadcastToIframes();
        });

        appearanceControls.addEventListener('appearance-changed', (e) => {
            const appearance = e.detail.appearance;
            currentAppearance = appearance;
            root.classList.remove('appearance-light', 'appearance-dark');
            root.classList.add(`appearance-${appearance}`);
            localStorage.setItem('smoothie-appearance', appearance);
            broadcastToIframes();
        });
    }
})();
