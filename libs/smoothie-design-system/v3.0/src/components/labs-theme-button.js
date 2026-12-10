/**
 * Labs Theme Button
 * Cycling button to select theme (Vanilla, Blueberry, Strawberry)
 * 
 * Events:
 * - `theme-changed` (CustomEvent): emitted when theme is changed
 *   Detail: { theme: 'vanilla' | 'blueberry' | 'strawberry' }
 */

const template = document.createElement('template');
template.innerHTML = `
  <style>
    :host {
      display: inline-block;
    }

    button {
      all: unset;
      display: flex;
      align-items: center;
      gap: 0.5em;
      padding: 0.75em 1.5em;
      border: 1px solid var(--color-on-surface-variant, #999);
      border-radius: 24px;
      background: var(--color-surface, #fff);
      color: var(--color-on-surface, #333);
      font-family: inherit;
      font-size: 1.125rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.15s ease-out;
      width: 100%;
      justify-content: flex-start;
      box-sizing: border-box;
    }

    :host([variant="secondary"]) button {
      background: transparent;
      border-color: var(--color-on-surface-variant, #999);
    }

    button:hover {
      background: var(--color-surface-container, #f5f5f5);
      border-color: var(--color-on-surface-variant, #999);
    }

    :host([size="small"]) button {
      padding: 0.375em 0.75em;
      font-size: 0.875rem;
      min-height: 44px;
      box-sizing: border-box;
    }

    :host([size="small"]) .theme-label {
      font-size: inherit;
    }

    :host([size="large"]) button {
      height: 52px;
      padding: 0.75em 1rem 0.75em calc(1rem - 2px);
      font-size: 1.125rem;
      line-height: 1.2;
      min-height: 52px;
    }

    button:active {
      background: var(--color-surface-container-highest, #e8e8e8);
    }

    button:focus-visible {
      outline: 2px solid var(--color-primary, #333);
      outline-offset: 2px;
    }

    .theme-label {
      font-size: 1.125rem;
      font-weight: 600;
      white-space: nowrap;
    }

    :host([icon-only]) button {
      width: 44px;
      height: 44px;
      min-width: 44px;
      padding: 0;
      border-radius: 50%;
      justify-content: center;
    }

    :host([size="small"][icon-only]) button {
      width: 44px;
      height: 44px;
      min-width: 44px;
    }

    :host([icon-only]) .theme-label {
      display: none;
    }

    .icon-slot {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 1.25em;
      min-width: 1.25em;
      font-size: 1.25em;
      line-height: 1;
      margin-right: 0;
    }

    :host([icon-only]) .icon-slot {
      margin-right: 0;
    }
  </style>

  <button aria-label="Cycle through themes" title="Click to cycle through themes">
    <span class="icon-slot" id="icon-slot"></span>
    <span class="theme-label" id="label-slot">Vanilla</span>
  </button>
`;

class LabsThemeButton extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        this.shadowRoot.appendChild(template.content.cloneNode(true));
        this._themes = ['vanilla', 'blueberry', 'strawberry'];
    }

    async connectedCallback() {
        // Dynamic import of labs-icon
        await import('./labs-icon.js');

        const button = this.shadowRoot.querySelector('button');
        const labelSlot = this.shadowRoot.getElementById('label-slot');
        const iconSlot = this.shadowRoot.getElementById('icon-slot');

        // Load current theme
        const currentTheme = this.getCurrentTheme();
        this.updateDisplay(currentTheme, labelSlot, iconSlot);

        // Cycle on click
        button.addEventListener('click', () => {
            const currentTheme = this.getCurrentTheme();
            const currentIndex = this._themes.indexOf(currentTheme);
            const nextTheme = this._themes[(currentIndex + 1) % this._themes.length];

            this.applyTheme(nextTheme);
            this.updateDisplay(nextTheme, labelSlot, iconSlot);

            // Emit custom event
            this.dispatchEvent(new CustomEvent('theme-changed', {
                detail: { theme: nextTheme },
                bubbles: true,
                composed: true
            }));

            // Broadcast to iframes
            if (window.self === window.top) {
                const iframes = document.querySelectorAll('iframe');
                const appearance = localStorage.getItem('smoothie-appearance') || 'light';
                iframes.forEach(iframe => {
                    if (iframe.contentWindow) {
                        iframe.contentWindow.postMessage(
                            { type: 'smoothie-theme-update', theme: nextTheme, appearance: appearance },
                            '*'
                        );
                    }
                });
            }
        });

        // Listen for external updates (from iframe or other source)
        window.addEventListener('message', (event) => {
            if (event.data.type === 'smoothie-theme-update' && event.data.theme) {
                const theme = event.data.theme;
                this.applyTheme(theme);
                this.updateDisplay(theme, labelSlot, iconSlot);

                // Also apply appearance if provided
                if (event.data.appearance) {
                    const root = document.documentElement;
                    root.classList.remove('appearance-light', 'appearance-dark');
                    root.classList.add(`appearance-${event.data.appearance}`);
                    localStorage.setItem('smoothie-appearance', event.data.appearance);
                }
            }
        });

        // Listen for localStorage changes
        window.addEventListener('storage', (event) => {
            if (event.key === 'smoothie-theme' && event.newValue) {
                this.updateDisplay(event.newValue, labelSlot, iconSlot);
            }
        });

        // Watch for class changes on root
        const observer = new MutationObserver(() => {
            const theme = this.getCurrentTheme();
            this.updateDisplay(theme, labelSlot, iconSlot);
        });
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    }

    getCurrentTheme() {
        const root = document.documentElement;
        for (const theme of this._themes) {
            if (root.classList.contains(`theme-${theme}`)) {
                return theme;
            }
        }
        return 'vanilla';
    }

    applyTheme(theme) {
        const root = document.documentElement;

        // Remove old theme class
        this._themes.forEach(t => root.classList.remove(`theme-${t}`));

        // Add new theme class
        root.classList.add(`theme-${theme}`);

        // Persist
        localStorage.setItem('smoothie-theme', theme);
    }

    updateDisplay(theme, labelSlot, iconSlot) {
        const label = theme.charAt(0).toUpperCase() + theme.slice(1);
        labelSlot.textContent = label;
        if (iconSlot) {
            iconSlot.innerHTML = `<labs-icon name="colors"></labs-icon>`;
        }
    }
}

if (!customElements.get('labs-theme-button')) customElements.define('labs-theme-button', LabsThemeButton);
