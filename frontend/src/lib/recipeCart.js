import { RECIPES } from '../data/recipes';
import { GRAINS } from '../data/grains';

const PACK_RE = /(\d+(?:\.\d+)?)\s*(kg|g|gm|ml|l|ltr)\b/i;

export const parsePackSize = (product) => {
  const sizeLabel = product.sizes?.[0]?.size;
  const src = sizeLabel && sizeLabel !== 'Default Title' ? sizeLabel : product.name;
  const m = src && src.match(PACK_RE);
  if (!m) return null;
  const n = parseFloat(m[1]);
  const unit = m[2].toLowerCase();
  const amount = unit === 'kg' || unit === 'l' || unit === 'ltr' ? n * 1000 : n;
  return { amount, label: `${m[1]}${unit === 'gm' ? 'g' : unit}` };
};

export const resolveRecipe = (recipe, products) => {
  return recipe.items
    .filter((i) => !i.pantry)
    .map((item) => {
      const matches = products.filter((p) => item.match && item.match.test(p.name) && p.sizes?.length);
      matches.sort((a, b) => (a.base_price || 1e9) - (b.base_price || 1e9));
      const product = matches[0] || null;
      if (!product) {
        if (process.env.NODE_ENV === 'development') console.warn(`[recipes] "${recipe.slug}" ingredient "${item.label}" resolved to no SKU`);
        return { item, product: null, available: false, pack: null, packs: 1, price: 0, batches: null };
      }
      const pack = parsePackSize(product);
      const price = product.sizes[0].price ?? product.base_price;
      let packs = 1;
      let batches = null;
      if (pack && item.need) {
        packs = Math.max(1, Math.ceil(item.need / pack.amount));
        batches = Math.floor((packs * pack.amount) / item.need);
      }
      return { item, product, available: true, pack, packs, price, batches };
    });
};

export const recipesForProduct = (product) => {
  const grain = GRAINS.find((g) => g.match.test(product.name));
  const scored = RECIPES.map((r) => {
    let s = 0;
    if (r.items.some((i) => i.match && i.match.test(product.name))) s += 2;
    if (grain && r.grain_slugs.includes(grain.slug)) s += 1;
    return { r, s };
  }).filter((x) => x.s > 0);
  scored.sort((a, b) => b.s - a.s);
  return scored.slice(0, 4).map((x) => x.r);
};
