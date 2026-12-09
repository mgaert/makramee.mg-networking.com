// Vite handles this stylesheet import at build time.
// @ts-expect-error CSS modules are provided by the bundler, not TypeScript.
import './style.css';
import productData from './data/products.json';

type Product = {
  id: number;
  name: string;
  price: number;
  description: string;
  imagePath: string;
  category?: string;
};

const products: Product[] = productData.map((product, index) => ({
  ...product,
  id: index + 1,
}));
const categories = [...new Set(products.flatMap((product) => product.category ? [product.category] : []))];
const contactEmail = 'michael.gaertner@mg-networking.com';
const htmlEntities: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

const cart = new Map<number, number>();
let activeCategory = 'Alles';
let searchTerm = '';

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => htmlEntities[character]);
}

const euro = (amount: number) =>
  new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(amount);

function renderFilters(): string {
  return [
    `<button type="button" class="filter-chip active" data-category="Alles" aria-pressed="true">Alles <span>${String(products.length).padStart(2, '0')}</span></button>`,
    ...categories.map((category) => `<button type="button" class="filter-chip" data-category="${escapeHtml(category)}" aria-pressed="false">${escapeHtml(category)}</button>`),
  ].join('');
}

function renderProducts(): string {
  const visibleProducts = products.filter((product) => {
    const matchesCategory = activeCategory === 'Alles' || product.category === activeCategory;
    const matchesSearch = `${product.name} ${product.category ?? ''} ${product.description}`
      .toLocaleLowerCase('de')
      .includes(searchTerm.toLocaleLowerCase('de'));
    return matchesCategory && matchesSearch;
  });

  if (visibleProducts.length === 0) {
    return '<p class="empty-products">Dazu haben wir gerade kein passendes Schmuckstück gefunden.</p>';
  }

  return visibleProducts.map((product) => `
    <article class="product-card">
      <div class="product-image-wrap">
        <img class="product-image" src="${escapeHtml(product.imagePath)}" alt="${escapeHtml(product.description)}" loading="lazy" />
        <button class="quick-add" type="button" data-add="${product.id}" aria-label="${escapeHtml(product.name)} in den Warenkorb legen">+</button>
      </div>
      <div class="product-info">
        <div>
          <p class="product-note">${escapeHtml(product.description)}</p>
          <h3>${escapeHtml(product.name)}</h3>
        </div>
        <span class="product-price">${euro(product.price)}</span>
      </div>
    </article>
  `).join('');
}

function cartCount(): number {
  return [...cart.values()].reduce((total, quantity) => total + quantity, 0);
}

function renderCartItems(): string {
  const items = [...cart.entries()];
  if (items.length === 0) {
    return '<p class="cart-empty">Dein Warenkorb wartet auf ein Lieblingsstück.</p>';
  }

  return items.map(([id, quantity]) => {
    const product = products.find((item) => item.id === id);
    if (!product) return '';
    return `
      <div class="cart-item">
        <img src="${escapeHtml(product.imagePath)}" alt="" />
        <div class="cart-item-copy">
          <strong>${escapeHtml(product.name)}</strong>
          <span>${quantity} × ${euro(product.price)}</span>
        </div>
        <button class="remove-item" type="button" data-remove="${id}" aria-label="${escapeHtml(product.name)} entfernen">×</button>
      </div>
    `;
  }).join('');
}

function renderCart(): void {
  const items = document.querySelector<HTMLElement>('[data-cart-items]');
  const total = document.querySelector<HTMLElement>('[data-cart-total]');
  const checkout = document.querySelector<HTMLAnchorElement>('[data-checkout]');
  document.querySelectorAll<HTMLElement>('[data-cart-count]').forEach((counter) => {
    counter.textContent = String(cartCount());
  });
  if (items) items.innerHTML = renderCartItems();
  if (total) {
    const sum = [...cart.entries()].reduce((value, [id, quantity]) => {
      const product = products.find((item) => item.id === id);
      return value + (product ? product.price * quantity : 0);
    }, 0);
    total.textContent = euro(sum);
  }
  if (checkout) {
    const lines = [...cart.entries()]
      .map(([id, quantity]) => {
        const product = products.find((item) => item.id === id);
        return product ? `${quantity}x ${product.name} (${euro(product.price * quantity)})` : '';
      })
      .filter(Boolean);
    checkout.href = lines.length > 0
      ? `mailto:${contactEmail}?subject=${encodeURIComponent('Meine Schmuck-Anfrage')}&body=${encodeURIComponent(`Hallo! Ich interessiere mich für:\n${lines.join('\n')}\n\nBitte informiert mich zu Versand und Verfügbarkeit.`)}`
      : '#';
    checkout.setAttribute('aria-disabled', String(lines.length === 0));
    checkout.tabIndex = lines.length === 0 ? -1 : 0;
    checkout.classList.toggle('is-disabled', lines.length === 0);
  }
}

const app = document.querySelector<HTMLDivElement>('#app');

if (!app) {
  throw new Error('Das App-Element wurde nicht gefunden.');
}

app.innerHTML = `
  <div class="announcement">Mit Liebe geknüpft, mit Sorgfalt verschickt <span>✳</span> Versandkostenfrei ab 60 €</div>
  <header class="site-header">
    <a class="brand" href="#" aria-label="Michaels Makramee-Atelier Startseite">
      <img class="brand-logo" src="/images/logo.png" alt="" />
      <span class="brand-name">Michaels<small>MAKRAMÉ-ATELIER</small></span>
    </a>
    <nav class="desktop-nav" aria-label="Hauptnavigation">
      <a href="#kollektion">Kollektion</a>
      <a href="#handwerk">Unser Handwerk</a>
      <a href="#kontakt">Kontakt</a>
    </nav>
    <div class="header-actions">
      <label class="search-box">
        <span aria-hidden="true">⌕</span>
        <input type="search" placeholder="Suchen" aria-label="Schmuck suchen" />
      </label>
      <button class="cart-button" type="button" data-open-cart aria-label="Warenkorb öffnen">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3.5 4.5h2l2.2 10.1a2 2 0 0 0 2 1.6h7.8a2 2 0 0 0 1.9-1.4l1.5-6.3H6.3M10 20a.8.8 0 1 1-1.6 0 .8.8 0 0 1 1.6 0Zm9 0a.8.8 0 1 1-1.6 0 .8.8 0 0 1 1.6 0Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
        <span>Warenkorb</span><b data-cart-count>0</b>
      </button>
      <button class="mobile-nav-toggle" type="button" aria-label="Menü öffnen" aria-expanded="false" aria-controls="mobile-nav">☰</button>
    </div>
    <nav class="mobile-nav" id="mobile-nav" aria-label="Mobile Hauptnavigation">
      <a href="#kollektion">Kollektion</a>
      <a href="#handwerk">Unser Handwerk</a>
      <a href="#kontakt">Kontakt</a>
    </nav>
  </header>

  <main>
    <img class="site-banner" src="/images/banner.png" alt="MichaelMakramee – handgemachter Makramée-Schmuck" width="2172" height="724" fetchpriority="high" />
    <section class="hero">
      <div class="hero-copy">
        <p class="eyebrow"><span></span> MIT DEN HÄNDEN GEMACHT. MIT DEM HERZEN GEDACHT.</p>
        <h1>Ein kleines Stück<br /><em>du selbst.</em></h1>
        <p class="hero-text">Handgeknüpfter Schmuck für all die Seiten an dir, die nicht laut sein müssen, um aufzufallen.</p>
        <a class="button button-dark" href="#kollektion">Lieblingsstück finden <span aria-hidden="true">↗</span></a>
        <div class="hero-proof"><span class="proof-stars" aria-hidden="true">✳</span><span>Knoten für Knoten von Hand gemacht</span></div>
      </div>
      <div class="hero-art">
        <div class="hero-photo">
          <img src="/images/sample.png" alt="Makramee-Ohrring aus mauvefarbenem Garn mit silberfarbenen Perlen" />
        </div>
        <div class="hero-sticker"><span>MIT LIEBE</span><strong>geknotet</strong><span>FÜR DICH ♡</span></div>
        <div class="hero-caption"><span class="caption-line"></span> Naturmaterialien · kleine Serien</div>
      </div>
      <span class="hero-sparkle sparkle-one" aria-hidden="true">✳</span>
      <span class="hero-sparkle sparkle-two" aria-hidden="true">✳</span>
    </section>

    <div class="values-strip" aria-label="Unsere Werte">
      <span><b>✳</b> Handgemacht in kleinen Serien</span>
      <span><b>✳</b> Natürliche Materialien</span>
      <span><b>✳</b> Gemacht, um lange zu bleiben</span>
    </div>

    <section class="collection section-wrap" id="kollektion">
      <div class="section-heading">
        <div><p class="eyebrow">FINDE DEINEN FADEN</p><h2>Lieblingsstücke, <em>von Hand.</em></h2></div>
        <p>Jeder Knoten erzählt eine kleine Geschichte.<br />Welche wird deine?</p>
      </div>
      <div class="collection-toolbar">
        <div class="filters" role="group" aria-label="Kollektion filtern" data-filters></div>
        <span class="handmade-note"><span>✳</span> Jedes Stück ein Unikat</span>
      </div>
      <div class="product-grid" data-products></div>
    </section>

    <section class="craft section-wrap" id="handwerk">
      <div class="craft-image">
        <img src="https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=85" alt="Kreative Handarbeit in einem hellen Atelier" loading="lazy" />
        <div class="craft-seal"><span>VON HAND</span><strong>✳</strong><span>MIT HERZ</span></div>
      </div>
      <div class="craft-copy">
        <p class="eyebrow">FADEN FÜR FADEN</p>
        <h2>Schönheit steckt<br />in den <em>Details.</em></h2>
        <p>Kein Fließband, kein «fast wie handgemacht». Jedes Stück entsteht Knoten für Knoten in unserem kleinen Atelier – mit natürlichen Garnen, viel Geduld und einer guten Tasse Tee.</p>
        <a class="text-link" href="#kontakt">Lern uns kennen <span aria-hidden="true">↗</span></a>
        <div class="craft-signature">Mit ruhiger Hand <span>♡</span></div>
      </div>
    </section>

    <section class="quote-band">
      <span aria-hidden="true">“</span>
      <blockquote>Am liebsten trage ich Schmuck, der sich anfühlt wie eine kleine Erinnerung an mich selbst.</blockquote>
      <p>— Ein Gedanke aus unserem Atelier</p>
    </section>

    <section class="newsletter section-wrap" id="kontakt">
      <div class="newsletter-icon" aria-hidden="true">✳</div>
      <div><p class="eyebrow">EIN WENIG POST, VIEL LIEBE</p><h2>Post aus dem <em>Atelier.</em></h2><p>Neue Stücke, kleine Geschichten und ab und zu eine Überraschung.</p></div>
      <form class="newsletter-form">
        <label class="visually-hidden" for="email">Deine E-Mail-Adresse</label>
        <input id="email" type="email" placeholder="Deine E-Mail-Adresse" required />
        <button type="submit" class="button button-dark">Dabei sein <span aria-hidden="true">↗</span></button>
        <p class="form-message" aria-live="polite"></p>
      </form>
    </section>
  </main>

  <footer class="site-footer">
    <a class="brand footer-brand" href="#" aria-label="Michaels Makramee-Atelier Startseite">
      <img class="brand-logo" src="/images/logo.png" alt="" />
      <span class="brand-name">Michaels<small>MAKRAMÉ-ATELIER</small></span>
    </a>
    <p>Mit Liebe geknüpft. Für dich gemacht. <span>♡</span></p>
    <div class="footer-links"><a href="mailto:${contactEmail}">Kontakt</a><span>Impressum · ergänzen</span><span>Datenschutz · ergänzen</span></div>
    <small>© 2026 Michaels Makramee-Atelier · Alle Stücke handgemacht</small>
  </footer>

  <div class="cart-backdrop" data-cart-backdrop></div>
  <aside class="cart-panel" aria-label="Warenkorb" aria-hidden="true" data-cart-panel>
    <div class="cart-header"><div><p class="eyebrow">DEINE AUSWAHL</p><h2>Warenkorb <span data-cart-count>0</span></h2></div><button type="button" class="cart-close" aria-label="Warenkorb schließen" data-close-cart>×</button></div>
    <div class="cart-items" data-cart-items></div>
    <div class="cart-footer"><div class="cart-total"><span>Zwischensumme</span><strong data-cart-total>0,00 €</strong></div><p>Versandkosten berechnen wir persönlich bei deiner Anfrage.</p><a class="button button-dark checkout-button is-disabled" data-checkout aria-disabled="true">Unverbindlich anfragen <span aria-hidden="true">↗</span></a></div>
  </aside>
  <div class="toast" role="status" aria-live="polite" data-toast></div>
`;

const productGrid = document.querySelector<HTMLElement>('[data-products]');
const filterContainer = document.querySelector<HTMLElement>('[data-filters]');
const searchInput = document.querySelector<HTMLInputElement>('.search-box input');

function updateProducts(): void {
  if (productGrid) productGrid.innerHTML = renderProducts();
}

if (filterContainer) filterContainer.innerHTML = renderFilters();

function showToast(message: string): void {
  const toast = document.querySelector<HTMLElement>('[data-toast]');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('visible');
  window.setTimeout(() => toast.classList.remove('visible'), 2300);
}

function toggleCart(open: boolean): void {
  const panel = document.querySelector<HTMLElement>('[data-cart-panel]');
  const backdrop = document.querySelector<HTMLElement>('[data-cart-backdrop]');
  panel?.classList.toggle('open', open);
  backdrop?.classList.toggle('visible', open);
  panel?.setAttribute('aria-hidden', String(!open));
  document.body.classList.toggle('cart-open', open);
  if (open) document.querySelector<HTMLButtonElement>('[data-close-cart]')?.focus();
}

updateProducts();
renderCart();

filterContainer?.addEventListener('click', (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const button = target.closest<HTMLButtonElement>('[data-category]');
  if (!button) return;
  activeCategory = button.dataset.category ?? 'Alles';
  filterContainer.querySelectorAll<HTMLButtonElement>('[data-category]').forEach((filter) => {
    const selected = filter === button;
    filter.classList.toggle('active', selected);
    filter.setAttribute('aria-pressed', String(selected));
  });
  updateProducts();
});

searchInput?.addEventListener('input', () => {
  searchTerm = searchInput.value.trim();
  updateProducts();
});

productGrid?.addEventListener('click', (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const button = target.closest<HTMLButtonElement>('[data-add]');
  if (!button) return;
  const id = Number(button.dataset.add);
  cart.set(id, (cart.get(id) ?? 0) + 1);
  renderCart();
  const product = products.find((item) => item.id === id);
  if (product) showToast(`${product.name} ist im Warenkorb ♡`);
});

document.querySelector('[data-open-cart]')?.addEventListener('click', () => toggleCart(true));
document.querySelector('[data-close-cart]')?.addEventListener('click', () => toggleCart(false));
document.querySelector('[data-cart-backdrop]')?.addEventListener('click', () => toggleCart(false));
document.querySelector<HTMLAnchorElement>('[data-checkout]')?.addEventListener('click', (event) => {
  if (cartCount() === 0) event.preventDefault();
});

const mobileMenuButton = document.querySelector<HTMLButtonElement>('.mobile-nav-toggle');
const mobileNav = document.querySelector<HTMLElement>('.mobile-nav');
mobileMenuButton?.addEventListener('click', () => {
  const isOpen = mobileNav?.classList.toggle('open') ?? false;
  mobileMenuButton.setAttribute('aria-expanded', String(isOpen));
  mobileMenuButton.setAttribute('aria-label', isOpen ? 'Menü schließen' : 'Menü öffnen');
});
mobileNav?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    mobileNav.classList.remove('open');
    mobileMenuButton?.setAttribute('aria-expanded', 'false');
    mobileMenuButton?.setAttribute('aria-label', 'Menü öffnen');
  });
});

document.querySelector('[data-cart-items]')?.addEventListener('click', (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const button = target.closest<HTMLButtonElement>('[data-remove]');
  if (!button) return;
  cart.delete(Number(button.dataset.remove));
  renderCart();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') toggleCart(false);
});

document.querySelector<HTMLFormElement>('.newsletter-form')?.addEventListener('submit', (event) => {
  event.preventDefault();
  const message = document.querySelector<HTMLElement>('.form-message');
  if (message) message.textContent = 'Danke! Der Newsletter ist noch nicht angebunden – schreib uns gern direkt.';
});
