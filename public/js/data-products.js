/* HalalCheck GBEN – seed product & brand database.
 * s (status): halal = halal-certified | vegan | veg = vegetarian-labelled | doubtful | haram
 * c (countries): NL, DE, BE, EN (England / UK)
 * Certification changes – every entry says "check the logo on the pack". Last reviewed: Dec 2026.
 */
(function (root) {
  const P = [
    // ─────────── NETHERLANDS – halal ranges seen in Albert Heijn (ah.nl halal categories, Dec 2026) ───────────
    { n: 'Halal kipfilet blokjes', b: 'Wahid', c: ['NL'], cat: 'Meat · chicken', s: 'halal', where: 'Albert Heijn (halal kip)', note: 'Wahid is AH’s main halal meat & cheese line.', k: 'kip chicken diced' },
    { n: 'Halal kipmerguez', b: 'Wahid', c: ['NL'], cat: 'Meat · chicken sausage', s: 'halal', where: 'Albert Heijn', k: 'merguez kip worst sausage' },
    { n: 'Runderrookvlees (smoked beef slices)', b: 'Wahid', c: ['NL'], cat: 'Cold cuts · beef', s: 'halal', where: 'Albert Heijn (halal vleeswaren)', k: 'rookvlees beef vleeswaren broodbeleg' },
    { n: 'Hamburger sucukkruiden', b: 'Wahid', c: ['NL'], cat: 'Meat · beef burger', s: 'halal', where: 'Albert Heijn (halal rund)', k: 'burger sucuk rund beef' },
    { n: 'Halal kaas plakken', b: 'Wahid', c: ['NL'], cat: 'Cheese', s: 'halal', where: 'Albert Heijn (halal kaas)', k: 'cheese kaas' },
    { n: 'Spicy pepperoni', b: 'Marhaba', c: ['NL'], cat: 'Cold cuts', s: 'halal', where: 'Albert Heijn (halal broodbeleg)', k: 'pepperoni' },
    { n: 'Cordon bleu', b: 'Marhaba', c: ['NL'], cat: 'Meat · chicken', s: 'halal', where: 'Albert Heijn (halal kip)', k: 'cordon bleu kip chicken' },
    { n: 'Kip curry salade', b: 'Kasmi', c: ['NL'], cat: 'Sandwich spread', s: 'halal', where: 'Albert Heijn (halal broodbeleg)', k: 'salade curry kip spread' },
    { n: 'Hot dogs', b: 'Firat', c: ['NL', 'BE'], cat: 'Meat · sausages', s: 'halal', where: 'Albert Heijn, Turkish shops', k: 'hotdog worstjes sausages' },
    { n: 'Goudse kaas jong 48+ plakken', b: 'Silifke', c: ['NL'], cat: 'Cheese', s: 'halal', where: 'Albert Heijn (halal kaas)', k: 'gouda cheese kaas' },
    { n: 'Halal kaas', b: 'Sütdiyari', c: ['NL'], cat: 'Cheese', s: 'halal', where: 'Albert Heijn (halal kaas)', k: 'cheese kaas sutdiyari' },
    { n: 'Dilim tavuk (sliced chicken)', b: 'Egetürk', c: ['NL', 'DE', 'BE'], cat: 'Cold cuts · chicken', s: 'halal', where: 'Albert Heijn, Turkish shops', k: 'egeturk tavuk chicken' },
    { n: 'Halal rundvlees', b: 'Omar', c: ['NL'], cat: 'Meat · beef', s: 'halal', where: 'Albert Heijn (halal rund)', k: 'beef rund' },
    { n: 'Halal sandwich fillings', b: 'Chatar', c: ['NL'], cat: 'Sandwich spread', s: 'halal', where: 'Albert Heijn (halal broodbeleg)', k: 'broodbeleg spread' },
    { n: 'Halal sandwich fillings', b: 'Efepasa', c: ['NL'], cat: 'Sandwich spread', s: 'halal', where: 'Albert Heijn (halal broodbeleg)', k: 'broodbeleg spread' },
    { n: 'Halal meat & charcuterie', b: 'Isla Délice', c: ['NL', 'BE'], cat: 'Meat · cold cuts', s: 'halal', where: 'Albert Heijn, Carrefour BE, Delhaize', note: 'Large European halal brand (France).', k: 'isla delice beef chicken charcuterie' },
    { n: 'Halal filter in the AH app (“Dieetwensen → Halal”)', b: 'Albert Heijn', c: ['NL', 'BE'], cat: 'Store tip', s: 'halal', where: 'ah.nl / AH app', note: 'Use AH’s own halal filter to browse their current halal range.', k: 'ah albert heijn app filter tip' },

    // ─────────── ENGLAND / UK ───────────
    { n: 'Halal fresh chicken, lamb & beef', b: 'Tesco', c: ['EN'], cat: 'Fresh meat', s: 'halal', cert: 'HFA', where: 'Selected Tesco stores', note: 'HFA allows pre-stunned meat.', k: 'tesco chicken lamb beef' },
    { n: 'Halal fresh chicken, lamb & beef', b: "Sainsbury's", c: ['EN'], cat: 'Fresh meat', s: 'halal', cert: 'HFA', where: "Selected Sainsbury's stores", k: 'sainsburys chicken lamb beef' },
    { n: 'Halal fresh meat', b: 'Asda', c: ['EN'], cat: 'Fresh meat', s: 'halal', cert: 'HMC (selected stores) / HFA (others)', where: 'Selected Asda stores', note: 'Asda is the main UK supermarket with HMC (non-stunned) halal in some branches – check the logo.', k: 'asda hmc hfa' },
    { n: 'Halal meat range', b: 'Al Noor', c: ['EN'], cat: 'Meat', s: 'halal', where: 'Asda and other UK supermarkets', k: 'al noor alnoor' },
    { n: 'Halal ready meals', b: 'Shazans', c: ['EN'], cat: 'Ready meals', s: 'halal', where: 'Tesco World Foods aisle', k: 'curry ready meal' },
    { n: 'Halal ready meals', b: 'Imams Kitchen', c: ['EN'], cat: 'Ready meals', s: 'halal', where: 'Tesco World Foods aisle', k: 'ready meal' },
    { n: 'Halal range', b: 'Co-op', c: ['EN'], cat: 'Mixed', s: 'halal', where: 'Selected Co-op stores', k: 'coop co op' },
    { n: 'Halal frozen & chilled range', b: 'Tahira', c: ['EN'], cat: 'Meat · frozen', s: 'halal', where: 'UK supermarkets & halal shops', note: 'Long-standing UK halal brand – check certifier logo.', k: 'tahira' },
    { n: 'Own-label fresh meat', b: 'Aldi UK', c: ['EN'], cat: 'Fresh meat', s: 'doubtful', where: 'Aldi UK', note: 'Not halal-certified (Aldi UK states no certified halal meat).', k: 'aldi meat chicken' },

    // ─────────── GERMANY ───────────
    { n: 'Halal sausages & convenience meat', b: 'Mekkafood', c: ['DE'], cat: 'Meat · convenience', s: 'halal', where: 'German supermarkets & Turkish shops', k: 'mekka wurst sucuk' },
    { n: 'Halal gummies (made in Turkey)', b: 'Haribo', c: ['DE', 'NL', 'BE', 'EN'], cat: 'Sweets', s: 'halal', where: 'Turkish/halal shops, some supermarkets', note: 'Only packs printed with “Halal” and a Turkish certifier logo.', k: 'haribo gummy bears goldbaren halal sweets snoep' },
    { n: 'Goldbären (standard EU recipe)', b: 'Haribo', c: ['DE', 'NL', 'BE', 'EN'], cat: 'Sweets', s: 'haram', note: 'Standard European Haribo gummies use pork gelatine. Choose the Halal or vegan packs instead.', k: 'haribo goldbaren gummy bears goudbeertjes snoep gelatine' },
    { n: 'Biscuits & chocolate', b: 'Ülker', c: ['DE', 'NL', 'BE', 'EN'], cat: 'Biscuits / chocolate', s: 'halal', where: 'Turkish shops, many supermarkets', note: 'Turkish brand, halal-certified in Turkey – check logo.', k: 'ulker biscuit chocolate godiva' },
    { n: 'Biscuits & cakes', b: 'Eti', c: ['DE', 'NL', 'BE', 'EN'], cat: 'Biscuits', s: 'halal', where: 'Turkish shops', note: 'Turkish brand, halal-certified – check logo.', k: 'eti biscuit cake' },
    { n: 'Dairy & meat products', b: 'Pınar', c: ['DE', 'NL', 'BE'], cat: 'Dairy / meat', s: 'halal', where: 'Turkish shops', note: 'Turkish brand – check halal logo per product.', k: 'pinar sucuk cheese' },
    { n: 'White cheese (Turkish style)', b: 'Gazi', c: ['DE', 'NL'], cat: 'Cheese', s: 'halal', where: 'German supermarkets (Rewe, Kaufland, Edeka), Turkish shops', note: 'Check the halal logo on the specific pack.', k: 'gazi peynir feta cheese kase' },
    { n: 'Vegetarian & vegan range', b: 'Rügenwalder Mühle', c: ['DE', 'NL'], cat: 'Meat alternatives', s: 'veg', where: 'Most German supermarkets', note: 'The company also makes pork products – buy only packs labelled “vegetarisch/vegan”.', k: 'rugenwalder muhle vegan vegetarisch' },
    { n: 'Fruit gums', b: 'Katjes', c: ['DE', 'NL', 'BE'], cat: 'Sweets', s: 'veg', where: 'Most supermarkets', note: 'Gelatine-free; many are vegan. Check each pack.', k: 'katjes fruchtgummi gummy' },

    // ─────────── BELGIUM ───────────
    { n: 'Halal butcher counter & halal-friendly range', b: 'Colruyt', c: ['BE'], cat: 'Store', s: 'halal', where: 'Colruyt butcher counters (66+ stores)', k: 'colruyt butcher boucherie' },
    { n: 'Halal-certified fresh meat', b: 'Delhaize', c: ['BE'], cat: 'Store', s: 'halal', where: 'Butcher dept. in Brussels, Charleroi, Liège, Ghent', k: 'delhaize butcher' },
    { n: 'Halal & organic baby food', b: 'Little Maryam', c: ['BE'], cat: 'Baby food', s: 'halal', where: 'Belgian supermarkets', k: 'baby food bebe' },
    { n: 'Biscoff biscuits & spread', b: 'Lotus', c: ['BE', 'NL', 'DE', 'EN'], cat: 'Biscuits', s: 'vegan', where: 'Everywhere', note: 'Plant-based recipe.', k: 'lotus biscoff speculoos speculaas' },
    { n: 'Plant-based drinks & desserts', b: 'Alpro', c: ['BE', 'NL', 'DE', 'EN'], cat: 'Dairy alternatives', s: 'vegan', where: 'Everywhere', k: 'alpro soy oat milk' },

    // ─────────── VEGETARIAN / VEGAN (all four) ───────────
    { n: 'Meat-free range', b: 'Quorn', c: ['EN', 'NL', 'BE', 'DE'], cat: 'Meat alternatives', s: 'veg', where: 'Most supermarkets', note: 'Many products contain egg; vegan line is labelled.', k: 'quorn mycoprotein' },
    { n: 'Vegetarian range', b: "Linda McCartney's", c: ['EN'], cat: 'Meat alternatives', s: 'veg', where: 'UK supermarkets', k: 'linda mccartney sausages' },
    { n: 'Vegetarian & vegan range', b: 'Vivera', c: ['NL', 'BE', 'DE', 'EN'], cat: 'Meat alternatives', s: 'veg', where: 'Most supermarkets', k: 'vivera' },
    { n: 'Plant-based range', b: 'Garden Gourmet', c: ['NL', 'DE', 'BE', 'EN'], cat: 'Meat alternatives', s: 'vegan', where: 'Most supermarkets', k: 'garden gourmet sensational' },
    { n: 'Oat drinks', b: 'Oatly', c: ['NL', 'DE', 'BE', 'EN'], cat: 'Dairy alternatives', s: 'vegan', where: 'Everywhere', k: 'oatly oat haver' },
    { n: 'Vegetarische Slager range', b: 'De Vegetarische Slager', c: ['NL', 'BE', 'DE', 'EN'], cat: 'Meat alternatives', s: 'veg', where: 'Albert Heijn, Jumbo, Delhaize', k: 'vegetarische slager vegetarian butcher' },

    // ─────────── COMMON TRAPS (generic) ───────────
    { n: 'Spekjes / marshmallows', b: 'Generic', c: ['NL', 'BE'], cat: 'Sweets', s: 'doubtful', note: 'Usually contain (pork) gelatine. Halal/vegan versions exist.', k: 'spekjes marshmallow schuimpjes' },
    { n: 'Winegums / Weingummi', b: 'Generic', c: ['NL', 'DE', 'BE', 'EN'], cat: 'Sweets', s: 'doubtful', note: 'Normally no wine, but usually gelatine – check source.', k: 'winegum wijngom weingummi gelatine' },
    { n: 'Frikandel', b: 'Generic', c: ['NL', 'BE'], cat: 'Snacks', s: 'doubtful', note: 'Mixed meat that often includes pork – only eat halal-labelled.', k: 'frikandel snack' },
    { n: 'Tiramisu (supermarket)', b: 'Generic', c: ['NL', 'DE', 'BE', 'EN'], cat: 'Desserts', s: 'haram', note: 'Usually contains Marsala/alcohol and gelatine.', k: 'tiramisu dessert' },
    { n: 'Bratwurst / Currywurst', b: 'Generic', c: ['DE'], cat: 'Meat · sausages', s: 'haram', note: 'Pork unless labelled “Geflügel/Rind” AND halal.', k: 'bratwurst currywurst wurst' },
    { n: 'Rumrosinen / rum-raisin products', b: 'Generic', c: ['DE', 'NL'], cat: 'Desserts', s: 'haram', note: 'Raisins soaked in rum.', k: 'rum raisin rumrosinen ice cream eis' },
    { n: 'Christmas pudding / Stollen with rum', b: 'Generic', c: ['EN', 'DE'], cat: 'Seasonal', s: 'doubtful', note: 'Often contains brandy/rum and suet – read the label.', k: 'christmas pudding stollen mince pies suet brandy' }
  ];

  if (typeof module !== 'undefined' && module.exports) module.exports = P;
  else root.HC_PRODUCTS = P;
})(typeof window !== 'undefined' ? window : globalThis);
