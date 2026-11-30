/**
 * labs-page-layout
 * 
 * A consistent page layout component for all Smoothie Design System documentation pages.
 * Provides standardized structure with top navigation, labs-container, breadcrumbs,
 * page title, and a standard footer.
 * 
 * Usage:
 * <labs-page-layout title="Component Name" subtitle="Description" back-href="../../">
 *   <labs-breadcrumbs slot="breadcrumbs">
 *     <labs-breadcrumb-item>Category</labs-breadcrumb-item>
 *     <labs-breadcrumb-item active>Current Page</labs-breadcrumb-item>
 *   </labs-breadcrumbs>
 *   
 *   <!-- Page content goes here -->
 *   <div class="section">...</div>
 * </labs-page-layout>
 * 
 * Attributes:
 * - title: Page title (h1)
 * - subtitle: Page subtitle (p.subtitle)
 * - nav-root-href: Explicit Smoothie root URL when path inference is not available
 * - back-href: Compatibility fallback for pages outside /smoothie/
 * 
 * Slots:
 * - breadcrumbs: For labs-breadcrumbs component
 * - (default): Page content
 */

import './labs-top-nav.js';
import './labs-container.js';
import './labs-breadcrumbs.js';

class LabsPageLayout extends HTMLElement {
  connectedCallback() {
    this.setupShadowDOM();
    this.setupIframeDetection();
    this.setupDocumentStyles();
  }

  setupShadowDOM() {
    const title = this.getAttribute('title') || 'Page';
    const subtitle = this.getAttribute('subtitle') || '';
    const rootHref = this.getSmoothieRootHref();

    if (!this.shadowRoot) {
      this.attachShadow({ mode: 'open' });
    }

    // Build the shadow DOM structure
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
        }

        /* Hide navigation elements when embedded in iframe */
        :host(.in-iframe) labs-top-nav,
        :host(.in-iframe) slot[name="breadcrumbs"] {
          display: none !important;
        }

        :host(.in-iframe) .subtitle {
          display: none !important;
        }

        :host(.in-iframe) h1,
        :host(.in-iframe) .page-footer {
          display: none !important;
        }

        h1 {
          margin: 0;
          font: var(--font-weight-heading, 700) var(--font-size-h1, 2rem)/1.2 var(--font-family-base, system-ui, sans-serif);
          color: var(--color-on-background);
        }

        .subtitle {
          color: var(--color-on-surface, #666);
          margin-bottom: 2rem;
          font-size: 0.9rem;
        }

        .container {
          width: 100%;
          min-width: 0;
          max-width: 1200px;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .subtitle {
          margin-bottom: 0;
        }

        .page-footer {
          width: 100%;
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 2rem 2rem;
          box-sizing: border-box;
          color: var(--color-on-surface-variant);
          font-size: 0.875rem;
          text-align: left;
        }
      </style>

      <labs-top-nav title="${title}" root-href="${rootHref}"></labs-top-nav>
      <labs-container id="main-container" full-width>
        <div class="container">
          <slot name="breadcrumbs"></slot>
          <h1>${title}</h1>
          ${subtitle ? `<p class="subtitle">${subtitle}</p>` : ''}

          <slot></slot>
        </div>
      </labs-container>
      <footer class="page-footer">&copy; ${new Date().getFullYear()} MindCubby</footer>
    `;
  }

  setupDocumentStyles() {
    if (document.querySelector('style[data-smoothie-doc-styles]')) return;

    const style = document.createElement('style');
    style.setAttribute('data-smoothie-doc-styles', '');
    style.textContent = `
      .floating-toolbar:not(:has(#size-select)) {
        display: none !important;
      }

      .floating-toolbar:has(#size-select) > div:not(:has(#size-select)) {
        display: none !important;
      }

      body:has(labs-page-layout) {
        margin: 0;
        padding: 0;
      }

      html.in-iframe .component-link,
      html.in-iframe .layout-card-header a {
        display: none !important;
      }
    `;
    document.head.appendChild(style);
  }

  setupIframeDetection() {
    // Check if we're in an iframe
    if (window.self !== window.top) {
      // Add class to host element for shadow DOM styling
      this.classList.add('in-iframe');

      // Add class to html element for document-level styling
      document.documentElement.classList.add('in-iframe');

      // Inject global styles for iframe behavior (only once per page)
      if (!document.querySelector('style[data-iframe-styles]')) {
        const style = document.createElement('style');
        style.setAttribute('data-iframe-styles', 'true');
        style.textContent = `
          /* Prevent scrolling in iframe */
          html.in-iframe body {
            overflow: hidden !important;
          }

          /* Hide floating toolbar in iframe */
          html.in-iframe .floating-toolbar {
            display: none !important;
          }

          /* Hide floating toolbar select elements in iframe */
          html.in-iframe .floating-toolbar label,
          html.in-iframe .floating-toolbar select {
            display: none !important;
          }
        `;
        document.head.appendChild(style);
      }
    }
  }

  getSmoothieRootHref() {
    const configuredRoot = this.getAttribute('nav-root-href');
    if (configuredRoot) return configuredRoot;

    const segments = window.location.pathname.split('/').filter(Boolean);
    const smoothieIndex = segments.lastIndexOf('smoothie');
    if (smoothieIndex === -1) return this.getAttribute('back-href') || '../../';

    const depth = segments
      .slice(smoothieIndex + 1)
      .filter(segment => segment !== 'index.html')
      .length;
    return '../'.repeat(Math.max(1, depth));
  }

  // Allow attribute updates to trigger re-render
  static get observedAttributes() {
    return ['title', 'subtitle', 'back-href', 'back-text', 'nav-root-href'];
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue !== newValue && this.shadowRoot) {
      this.setupShadowDOM();
    }
  }
}

if (!customElements.get('labs-page-layout')) customElements.define('labs-page-layout', LabsPageLayout);
