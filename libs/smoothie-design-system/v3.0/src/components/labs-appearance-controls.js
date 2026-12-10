/**
 * Labs Appearance Controls
 * Dynamic, container-query-driven progressive disclosure for Flavor Theme
 * (`labs-theme-button`) and Light/Dark Appearance (`labs-appearance-toggle`).
 *
 * Responsive states based on container inline-size:
 * - Compact (< 120px): Three-dot overflow button opening a Settings modal
 * - Intermediate (120px – 419px): Inline icon-only buttons
 * - Wide (>= 420px): Inline buttons with full text labels
 *
 * Attributes:
 * - `align`: "start" | "center" | "end" (default: "end")
 * - `leading-actions`: reserve space for responsive actions in the `before` slot
 *
 * Slots:
 * - `before`: Optional leading action kept with the responsive controls
 * - `overflow-actions`: Optional leading actions shown in the compact menu
 */

import './labs-theme-button.js?v=88';
import './labs-appearance-toggle.js?v=88';
import './labs-button.js?v=89';
import './labs-icon.js';
import './labs-overlay.js';
import './labs-modal-card.js';

const template = document.createElement('template');
template.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      min-width: 44px;
      min-height: 44px;
      box-sizing: border-box;
    }

    .controls-container {
      width: 100%;
      container-type: inline-size;
    }

    .controls-shell {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 0.5rem;
      width: 100%;
      min-height: 44px;
    }

    :host([align="start"]) .controls-shell {
      justify-content: flex-start;
    }

    :host([align="center"]) .controls-shell {
      justify-content: center;
    }

    .overflow-trigger {
      display: inline-flex;
      align-items: center;
    }

    .inline-icons,
    .inline-full {
      display: none;
      align-items: center;
      gap: 0.5rem;
      flex-wrap: nowrap;
    }

    .modal-header-title {
      margin: 0;
      font-size: 1.25rem;
      color: var(--color-on-surface, #333);
    }

    .modal-content {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .modal-content labs-theme-button,
    .modal-content labs-appearance-toggle {
      width: 100%;
    }

    ::slotted([slot="overflow-actions"]) {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    ::slotted([slot="overflow-actions"]) > a {
      display: block;
      width: 100%;
      text-decoration: none;
    }

    ::slotted([slot="before"]) {
      display: inline-flex;
      align-items: center;
      flex: 0 0 auto;
    }

    /* Intermediate container: show icon-only buttons inline */
    @container (min-width: 120px) {
      .overflow-trigger {
        display: none;
      }

      .inline-icons {
        display: flex;
      }
    }

    /* Wide container: show full text + icon buttons inline */
    @container (min-width: 420px) {
      .overflow-trigger {
        display: none;
      }

      .inline-icons {
        display: none;
      }

      .inline-full {
        display: flex;
      }
    }

    .controls-container.leading-actions .overflow-trigger {
      display: inline-flex;
    }

    .controls-container.leading-actions slot[name="before"],
    .controls-container.leading-actions .inline-icons,
    .controls-container.leading-actions .inline-full {
      display: none;
    }

    @container (min-width: 300px) {
      .controls-container.leading-actions .overflow-trigger {
        display: none;
      }

      .controls-container.leading-actions slot[name="before"],
      .controls-container.leading-actions .inline-icons {
        display: inline-flex;
      }
    }

    @container (min-width: 520px) {
      .controls-container.leading-actions .inline-icons {
        display: none;
      }

      .controls-container.leading-actions .inline-full {
        display: inline-flex;
      }
    }
  </style>

  <div class="controls-container">
    <div class="controls-shell">
      <slot name="before"></slot>
      <div class="overflow-trigger">
        <labs-button id="menu-btn" variant="icon" size="small" aria-label="Open appearance settings">
          <labs-icon slot="icon-left" name="more_vert"></labs-icon>
        </labs-button>
      </div>

      <div class="inline-icons" aria-label="Theme and appearance controls">
        <labs-theme-button icon-only size="small"></labs-theme-button>
        <labs-appearance-toggle icon-only size="small"></labs-appearance-toggle>
      </div>

      <div class="inline-full" aria-label="Theme and appearance controls">
        <labs-theme-button size="small"></labs-theme-button>
        <labs-appearance-toggle size="small"></labs-appearance-toggle>
      </div>
    </div>
  </div>

  <labs-overlay id="settings-overlay" size="medium" transparent>
    <labs-modal-card>
      <div slot="header" style="text-align: left;">
        <h2 class="modal-header-title">Settings</h2>
      </div>
      <div slot="content" class="modal-content">
        <slot name="overflow-actions"></slot>
        <labs-theme-button variant="secondary" size="large"></labs-theme-button>
        <labs-appearance-toggle variant="secondary" size="large"></labs-appearance-toggle>
      </div>
    </labs-modal-card>
  </labs-overlay>
`;

class LabsAppearanceControls extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        this.shadowRoot.appendChild(template.content.cloneNode(true));
        this._onMenuClick = this._onMenuClick.bind(this);
    }

    connectedCallback() {
        this.shadowRoot.querySelector('.controls-container')
            .classList.toggle('leading-actions', this.hasAttribute('leading-actions'));
        this._menuBtn = this.shadowRoot.getElementById('menu-btn');
        this._overlay = this.shadowRoot.getElementById('settings-overlay');

        if (this._menuBtn) {
            this._menuBtn.addEventListener('click', this._onMenuClick);
        }
    }

    disconnectedCallback() {
        if (this._menuBtn) {
            this._menuBtn.removeEventListener('click', this._onMenuClick);
        }
    }

    _onMenuClick() {
        if (this._overlay && typeof this._overlay.toggle === 'function') {
            this._overlay.toggle();
        }
    }
}

if (!customElements.get('labs-appearance-controls')) {
    customElements.define('labs-appearance-controls', LabsAppearanceControls);
}
