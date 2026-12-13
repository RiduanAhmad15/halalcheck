# HalalCheck <sup>GBEN</sup> edition

Quick supermarket halal & vegetarian checker for **G**ermany, **B**elgium, **E**ngland and the **N**etherlands.
Live at **https://halalcheck.listedin.org**

## What it does
- **One search box** for product names, brands, single ingredients, E-numbers, barcodes, or a whole pasted ingredient list.
- **Multilingual ingredient analyser**: about 100 ingredient groups with Dutch, German, French and English terms (including German/Dutch compound words like *Schweinegelatine* and *varkensvet*), plus about 150 E-numbers. It sorts each ingredient into Halal / Check / Doubtful (mushbooh) / Haram and gives vegetarian and vegan badges.
- **Translates the label into English**: each recognised word is highlighted with its English meaning.
- **📷 Scan**: photograph an ingredient label. Text is read on the device with Tesseract.js (eng+nld+deu+fra), so images are never uploaded. If the phone supports it, barcodes are detected too.
- **Seed database** of halal-certified brands and ranges (AH halal range, Tesco/Sainsbury's/Asda HFA/HMC, Colruyt/Delhaize halal butchers, Turkish brands), vegetarian/vegan brands, and common traps.
- **Online fallback** via Open Food Facts (community data).
- Guide tab: a haram-words cheat sheet in 4 languages and the main certifier logos per country.
- Works offline (service worker) except OCR on first use and online lookups.

## Files
```
public/index.html            UI (single page, mobile-first)
public/js/data-ingredients.js ingredient dictionary + E-numbers  ← edit to extend
public/js/data-products.js    product / brand database            ← edit to extend
public/js/analyser.js         matching engine (also runs in Node for tests)
public/js/app.js              UI logic, OCR, Open Food Facts
wrangler.jsonc                Cloudflare Worker (static assets) + custom domain
```

## Deploy (Cloudflare)
Cloudflare dashboard → Workers & Pages → Create → **Import a repository** → `halalcheck`.
Leave the build command empty. The deploy command is `npx wrangler deploy`.
`wrangler.jsonc` attaches the custom domain `halalcheck.listedin.org` on deploy.

## Disclaimer
A quick guide, not a fatwa or a certificate. Recipes and certificates change, so always confirm the logo and ingredients on the pack.

Done by MohdRiduan · v1.0 · Dec 2026
