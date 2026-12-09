# Michaels Makramee-Atelier

Ein responsiver Shop-Entwurf für handgeknüpften Schmuck, gestaltet mit der klaren navy-blauen Farbwelt des CV-Projekts.

## Lokal starten

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## GitHub Pages

Unter **Settings → Pages → Build and deployment** die Quelle **GitHub Actions** auswählen. Nach einem Push auf `master` wird die Website automatisch erstellt und veröffentlicht. Der Workflow kann auch manuell über den Actions-Tab gestartet werden.

Die aktuelle Konfiguration erwartet die Veröffentlichung im Wurzelverzeichnis einer Domain, beispielsweise über eine in GitHub Pages konfigurierte eigene Domain. Für eine Projekt-URL wie `https://<name>.github.io/<repository>/` müssen die Vite-Basis und die absoluten Bildpfade angepasst werden.

## Vor einer Veröffentlichung

- Produkte in `src/data/products.json` pflegen. Pro Eintrag gibt es Name, Preis, Beschreibung und Bildpfad. Die Kategorie ist optional und erzeugt automatisch einen passenden Filter.
- Für lokale Bilder den Bildpfad relativ zum `public/`-Ordner angeben, zum Beispiel `/images/sonnenfaden.webp`; HTTPS-Bild-URLs funktionieren ebenfalls.

Beispiel:

```json
{
  "name": "Sonnenfaden",
  "price": 28,
  "description": "Verstellbares Armband aus Baumwolle in Sandfarben.",
  "imagePath": "/images/sonnenfaden.webp",
  "category": "Armbänder"
}
```
- Die Beispielbilder werden von Unsplash geladen; für den Live-Shop eigene, freigegebene Produktfotos einbinden.
- Warenkorb-Anfragen und Newsletter sind Frontend-Demos. Vor dem Einsatz eine echte Bestell-/Zahlungslösung, Newsletter-Verarbeitung, Kontaktadresse sowie Impressum und Datenschutzhinweise ergänzen.
