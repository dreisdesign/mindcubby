/**
 * Product Card Component
 * Purpose-built for product showcases (Etsy-style listings)
 * 
 * Container query responsive:
 * - Narrow cards: image full-width top
 * - Wide cards (≥320px): image left, content right
 * 
 * @slot image - Legacy product image (optional fallback)
 * @slot primary - Primary image (logo/cover)
 * @slot secondary - Secondary image (app preview screenshot)
 * @slot title - Product title/name
 * @slot description - Optional supporting description text
 * @slot actions - Action buttons (e.g., "Order on Etsy", "Buy Files")
 * 
 * @attr [no-image] - Hide image slot (useful for text-only products)
 * @attr [prefer-secondary] - Always prioritize secondary image when both primary and secondary are provided
 * 
 * @cssprop --product-card-gap - Internal spacing (default: 1rem)
 * @cssprop --product-card-radius - Border radius (default: 0.5rem)
 * @cssprop --product-card-shadow - Box shadow (default: 0 2px 8px rgba(0,0,0,0.1))
 * @cssprop --color-surface - Card background
 * @cssprop --font-size-h4 - Title font size (default: 1rem)
 * @cssprop --color-on-surface - Title color
 */
class LabsProductCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.render();
    this.slotListeners = [];
    this.updateState = this.updateState.bind(this);
  }

  connectedCallback() {
    this.setupSlotListeners();
    this.updateState();
  }

  disconnectedCallback() {
    for (const { slot, handler } of this.slotListeners) {
      slot.removeEventListener('slotchange', handler);
    }
    this.slotListeners = [];
  }

  setupSlotListeners() {
    this.disconnectedCallback();
    const slotNames = ['video', 'image', 'primary', 'secondary', 'description'];

    for (const name of slotNames) {
      const slot = this.shadowRoot.querySelector(`slot[name="${name}"]`);
      if (!slot) continue;

      const handler = this.updateState;
      slot.addEventListener('slotchange', handler);
      this.slotListeners.push({ slot, handler });
    }
  }

  hasSlottedContent(slotName) {
    return this.querySelector(`[slot="${slotName}"]`) !== null;
  }

  updateState() {
    const hasVideo = this.hasSlottedContent('video');
    const hasImage = this.hasSlottedContent('image');
    const hasPrimary = this.hasSlottedContent('primary');
    const hasSecondary = this.hasSlottedContent('secondary');
    const hasDescription = this.hasSlottedContent('description');

    this.toggleAttribute('has-video', hasVideo);
    this.toggleAttribute('has-image', hasImage);
    this.toggleAttribute('has-primary', hasPrimary);
    this.toggleAttribute('has-secondary', hasSecondary);
    this.toggleAttribute('has-description', hasDescription);
  }

  render() {
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          --product-card-gap: 1rem;
          --product-card-radius: 0.5rem;
          --product-card-shadow: 0 2px 8px rgba(0,0,0,0.1);
          --product-image-size: 120px;
          
          display: grid;
          grid-template-columns: 1fr;
          grid-template-rows: auto auto 1fr;
          gap: var(--product-card-gap);
          background: var(--color-surface, #fff);
          border-radius: var(--product-card-radius);
          box-shadow: var(--product-card-shadow);
          overflow: hidden;
          width: 100%;
          box-sizing: border-box;
          padding: var(--product-card-gap);
          container-type: inline-size;
        }

        .product-image {
          grid-column: 1;
          grid-row: 1;
          width: 100%;
          aspect-ratio: 1;
          overflow: hidden;
          background: var(--color-surface-variant, #f5f5f5);
          border-radius: calc(var(--product-card-radius) * 0.5);
        }

        .media {
          width: 100%;
          height: 100%;
          display: none;
        }

        .media ::slotted(*) {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }

        .media-legacy {
          display: block;
        }

        .media-secondary {
          align-items: center;
          justify-content: center;
          padding: var(--space-xs, 0.5rem);
          box-sizing: border-box;
        }

        .phone-frame {
          width: min(62%, 184px);
          aspect-ratio: 9 / 16;
          border-radius: 1.125rem;
          border: 2px solid var(--color-outline-variant, #c8c0ff);
          box-shadow: 0 8px 18px rgba(0, 0, 0, 0.08);
          background: var(--color-surface, #fff);
          overflow: hidden;
        }

        .phone-frame ::slotted(*) {
          object-position: top center;
        }

        :host([has-primary]) .media-legacy,
        :host([has-secondary]) .media-legacy {
          display: none;
        }

        :host([has-primary]) .media-primary {
          display: block;
        }

        :host([has-secondary]) .media-secondary {
          display: flex;
        }

        :host([has-primary][has-secondary]) .media-primary {
          display: none;
        }

        :host([prefer-secondary][has-secondary]) .media-primary {
          display: none;
        }

        :host([prefer-secondary][has-secondary]) .media-secondary {
          display: flex;
        }

        :host([no-image]) .product-image {
          display: none;
        }

        :host([no-image]) {
          grid-template-columns: 1fr;
          grid-template-rows: auto 1fr;
        }

        :host([no-image]) .product-content,
        :host([no-image]) .product-actions {
          grid-column: 1;
          width: 100%;
        }

        .product-video {
          grid-column: 1;
          grid-row: 1;
          width: 100%;
          height: 100%;
          overflow: hidden;
          background: var(--color-surface-variant, #f5f5f5);
          border-radius: calc(var(--product-card-radius) * 0.5);
          display: none;
        }

        .product-video ::slotted(*) {
          width: 100%;
          height: 100%;
          display: block;
        }

        :host([has-video]) {
          padding: 0;
          grid-template-rows: 1fr;
        }

        :host([has-video]) .product-image,
        :host([has-video]) .product-content,
        :host([has-video]) .product-actions {
          display: none;
        }

        :host([has-video]) .product-video {
          grid-column: 1;
          grid-row: 1;
          display: block;
        }

        .product-content {
          grid-column: 1;
          grid-row: 2;
          display: flex;
          flex-direction: column;
          gap: var(--space-xs, 0.5rem);
          min-width: 0;
        }

        .product-title {
          font-size: var(--font-size-h4, 1rem);
          font-weight: 600;
          line-height: 1.3;
          color: var(--color-on-surface, #000);
          margin: 0;
          display: flex;
          flex-direction: column;
        }

        .product-title ::slotted(*) {
          display: block;
        }

        .product-description {
          display: none;
          color: var(--color-on-surface-variant, #535353);
          font-size: var(--font-size-sm, 0.9375rem);
          line-height: 1.4;
          margin: 0;
        }

        .product-description ::slotted(*) {
          margin: 0;
        }

        :host([has-description]) .product-description {
          display: block;
        }

        .product-actions {
          grid-column: 1;
          grid-row: 3;
          display: flex;
          gap: var(--space-sm, 0.75rem);
          flex-wrap: wrap;
          align-content: flex-end;
          margin-top: auto;
        }

        .product-actions ::slotted(*) {
          flex: 1;
          min-width: 100px;
        }

        /* If the slotted content is a wrapper div with multiple buttons, make it flex */
        .product-actions ::slotted(div) {
          display: flex !important;
          flex-direction: row;
          flex-wrap: wrap;
          gap: var(--space-xs, 0.5rem);
          width: 100%;
          align-items: center;
        }

        /* Progressive enhancement: wider cards (>320px) use compact layout with image on left */
        @container (min-width: 320px) {
          :host {
            grid-template-columns: var(--product-image-size) 1fr;
            grid-template-rows: auto 1fr;
          }

          .product-image {
            grid-column: 1;
            grid-row: 1 / 3;
            width: var(--product-image-size);
          }

          .product-content {
            grid-column: 2;
            grid-row: 1;
          }

          .product-actions {
            grid-column: 2;
            grid-row: 2;
            row-gap: calc(var(--product-card-gap) * 0.5);
          }

          :host([has-primary][has-secondary]) .media-primary {
            display: block;
          }

          :host([has-primary][has-secondary]) .media-secondary {
            display: none;
          }

          :host([prefer-secondary][has-secondary]) .media-primary {
            display: none;
          }

          :host([prefer-secondary][has-secondary]) .media-secondary {
            display: flex;
          }

          :host([no-image]) {
            grid-template-columns: 1fr;
            grid-template-rows: auto 1fr;
          }

          :host([no-image]) .product-content,
          :host([no-image]) .product-actions {
            grid-column: 1;
          }
        }
      </style>

      <div class="product-image">
        <div class="media media-primary">
          <slot name="primary"></slot>
        </div>
        <div class="media media-secondary">
          <div class="phone-frame">
            <slot name="secondary"></slot>
          </div>
        </div>
        <div class="media media-legacy">
          <slot name="image"></slot>
        </div>
      </div>

      <div class="product-video">
        <slot name="video"></slot>
      </div>

      <div class="product-content">
        <div class="product-title">
          <slot name="title"></slot>
        </div>
        <div class="product-description">
          <slot name="description"></slot>
        </div>
      </div>

      <div class="product-actions">
        <slot name="actions"></slot>
      </div>
    `;
  }
}

if (!customElements.get('labs-product-card')) {
  customElements.define('labs-product-card', LabsProductCard);
}
