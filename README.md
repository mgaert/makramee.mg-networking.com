# Michaels Makramee-Atelier

A responsive shop design for hand-knotted jewelry, styled with the clean navy-blue color palette of the CV project.

## License

All rights reserved. Use of the project is not permitted without prior written consent. See the [license](./LICENSE) for details.

## Local development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## GitHub Pages

Under **Settings → Pages → Build and deployment**, select **GitHub Actions** as the source. The website is automatically built and published after a push to `master`. The workflow can also be started manually from the Actions tab.

The current configuration expects deployment at the root of a domain, for example using a custom domain configured in GitHub Pages. For a project URL such as `https://<name>.github.io/<repository>/`, the Vite base path and absolute image paths must be adjusted.

## Before publishing

- Maintain products in `src/data/products.json`. Each entry has a name, price, description, and image path. The category is optional and automatically creates a corresponding filter.
- For local images, specify the image path relative to the `public/` directory, for example `/images/sonnenfaden.webp`; HTTPS image URLs also work.

Example:

```json
{
  "name": "Sonnenfaden",
  "price": 28,
  "description": "Adjustable cotton bracelet in sand color.",
  "imagePath": "/images/sonnenfaden.webp",
  "category": "Bracelets"
}
```
- The example images are loaded from Unsplash; use your own authorized product photos for the live shop.
- Product purchase links open the corresponding Etsy listings. Add an `etsyUrl` to each product in `src/data/products.json`; the Etsy shop link is configured in `src/main.ts`. Keep listing details and availability up to date on Etsy.
- The imprint is in `public/impressum.html` and the privacy notice is in `public/datenschutz.html`. Keep both up to date with the site's operator, services, and data processing.
