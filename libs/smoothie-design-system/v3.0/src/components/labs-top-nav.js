/**
 * Smoothie documentation top navigation.
 *
 * Attributes:
 * - title: Accessible label for the navigation region
 * - root-href: Base URL for the Smoothie section links
 * - active: Current section id (tokens, foundations, components, patterns, templates)
 */

import './labs-button.js';
import './labs-icon.js';
import './labs-appearance-controls.js';
import './labs-mobile-menu.js';

const sections = [
  { id: 'tokens', label: 'Tokens' },
  { id: 'foundations', label: 'Foundations' },
  { id: 'components', label: 'Components' },
  { id: 'patterns', label: 'Patterns' },
  { id: 'templates', label: 'Templates' }
];

class LabsTopNav extends HTMLElement {
  static get observedAttributes() {
    return ['title', 'root-href', 'active', 'home'];
  }

  connectedCallback() {
    this.render();
  }

  attributeChangedCallback() {
    if (this.isConnected) this.render();
  }

  render() {
    if (!this.shadowRoot) this.attachShadow({ mode: 'open' });

    const title = this.getAttribute('title') || 'Smoothie Design System';
    const rootHref = this.getAttribute('root-href') || './';
    const active = this.getAttribute('active') || this.inferActiveSection();
    const homeLink = `
      <a class="home-link" href="${rootHref}" aria-label="Smoothie home">
        <img src="/libs/smoothie-design-system/v3.0/labs_logo--smoothie.svg" alt="" width="36" height="36">
      </a>
    `;
    const links = (slot = '') => sections.map(({ id, label }) => `
      <a ${slot} class="nav-link ${active === id ? 'active' : ''}" href="${rootHref}${id}/" title="${label}" aria-label="${label}" ${active === id ? 'aria-current="page"' : ''}>
        <labs-button variant="transparent" size="small" ${slot ? 'fullwidth' : ''}>
          ${label}
        </labs-button>
      </a>
    `).join('');

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          position: sticky;
          top: 0;
          z-index: 100;
          background: var(--color-surface, #f5f5f5);
          border-bottom: 1px solid var(--color-on-surface-variant, #ddd);
          color: var(--color-on-background);
        }

        header {
          width: 100%;
          margin: 0 auto;
          padding: 1rem 2rem;
          box-sizing: border-box;
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .home-link,
        .nav-link {
          display: inline-flex;
          text-decoration: none;
          color: inherit;
        }

        .home-link {
          flex: 0 0 auto;
          border-radius: 50%;
        }

        .home-link img {
          display: block;
          width: 36px;
          height: 36px;
        }

        .home-link:focus-visible {
          outline: 2px solid var(--color-primary);
          outline-offset: 3px;
        }

        .desktop-nav .nav-link {
          border-bottom: 2px solid transparent;
        }

        .desktop-nav .nav-link.active {
          border-color: var(--color-primary);
        }

        .mobile-nav .nav-link.active {
          color: var(--color-primary);
        }

        .controls {
          width: 18rem;
          margin-left: auto;
          flex: 0 1 18rem;
          min-width: 44px;
        }

        .desktop-nav {
          display: flex;
          align-items: center;
          justify-content: flex-start;
          flex-wrap: wrap;
          gap: 0.5rem;
          min-width: max-content;
        }

        .mobile-nav {
          display: none;
          flex: 0 0 auto;
        }

        :host([compact]) .desktop-nav {
          display: none;
        }

        :host([compact]) .mobile-nav {
          display: block;
        }

        @media (max-width: 700px) {
          header {
            padding: 0.875rem 1rem;
          }
        }

        @media (max-width: 520px) {
          .controls {
            width: clamp(44px, 24vw, 120px);
          }
        }
      </style>

      <header aria-label="${title}">
        ${homeLink}
        <nav class="desktop-nav" aria-label="Smoothie sections">
          ${links()}
        </nav>
        <div class="controls">
          <labs-appearance-controls id="appearance-controls"></labs-appearance-controls>
        </div>
        <labs-mobile-menu class="mobile-nav" breakpoint="99999px">
          ${links('slot="menu-item"')}
        </labs-mobile-menu>
      </header>
    `;

    this.updateCompactState();
  }

  updateCompactState() {
    if (this.resizeObserver) this.resizeObserver.disconnect();
    if (this.resizeFrame) cancelAnimationFrame(this.resizeFrame);
    this.expandedRequiredWidth = null;

    const header = this.shadowRoot.querySelector('header');
    const desktopNav = this.shadowRoot.querySelector('.desktop-nav');
    if (!header || !desktopNav) return;

    const evaluate = () => {
      const styles = getComputedStyle(header);
      const available = header.clientWidth
        - parseFloat(styles.paddingLeft)
        - parseFloat(styles.paddingRight);
      const isCompact = this.hasAttribute('compact');

      if (!isCompact || this.expandedRequiredWidth === null) {
        this.expandedRequiredWidth = this.shadowRoot.querySelector('.home-link')?.offsetWidth
          + desktopNav.offsetWidth
          + 88
          + 4 * 12;
      }

      this.toggleAttribute('compact', this.expandedRequiredWidth > available);
    };

    const scheduleEvaluate = () => {
      cancelAnimationFrame(this.resizeFrame);
      this.resizeFrame = requestAnimationFrame(evaluate);
    };

    this.resizeObserver = new ResizeObserver(scheduleEvaluate);
    this.resizeObserver.observe(header);
    scheduleEvaluate();
  }

  disconnectedCallback() {
    this.resizeObserver?.disconnect();
    cancelAnimationFrame(this.resizeFrame);
  }

  inferActiveSection() {
    const path = window.location.pathname;
    return sections.find(({ id }) => path.includes(`/smoothie/${id}/`))?.id || '';
  }
}

if (!customElements.get('labs-top-nav')) customElements.define('labs-top-nav', LabsTopNav);
