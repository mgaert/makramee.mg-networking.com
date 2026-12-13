import './style.css';
import productData from './data/products.json';

type Product = {
  id: number;
  name: string;
  price: number;
  description: string;
  imagePath: string;
  etsyUrl?: string;
  category?: string;
};

const products: Product[] = productData.map((product, index) => ({
  ...product,
  id: index + 1,
}));
const categories = [...new Set(products.flatMap((product) => product.category ? [product.category] : []))];
const contactEmail = 'michael.gaertner@mg-networking.com';
const etsyShopUrl = 'https://www.etsy.com/de/shop/MichaelMakramee';
const htmlEntities: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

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
        ${product.etsyUrl ? `<a class="etsy-buy" href="${escapeHtml(product.etsyUrl)}" target="_blank" rel="noopener noreferrer">Auf Etsy kaufen <span aria-hidden="true">↗</span></a>` : ''}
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
      <a class="text-link" href="${etsyShopUrl}" target="_blank" rel="noopener noreferrer">Etsy-Shop <span aria-hidden="true">↗</span></a>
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

  </main>

  <footer class="site-footer">
    <a class="brand footer-brand" href="#" aria-label="Michaels Makramee-Atelier Startseite">
      <img class="brand-logo" src="/images/logo.png" alt="" />
      <span class="brand-name">Michaels<small>MAKRAMÉ-ATELIER</small></span>
    </a>
    <p>Mit Liebe geknüpft. Für dich gemacht. <span>♡</span></p>
    <div class="footer-links"><a href="mailto:${contactEmail}">Kontakt</a><a href="/impressum.html">Impressum</a><a href="/datenschutz.html">Datenschutz</a></div>
    <small>© 2026 Michaels Makramee-Atelier · Alle Stücke handgemacht</small>
  </footer>

`;

const productGrid = document.querySelector<HTMLElement>('[data-products]');
const filterContainer = document.querySelector<HTMLElement>('[data-filters]');
const searchInput = document.querySelector<HTMLInputElement>('.search-box input');

function updateProducts(): void {
  if (productGrid) productGrid.innerHTML = renderProducts();
}

if (filterContainer) filterContainer.innerHTML = renderFilters();

updateProducts();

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

