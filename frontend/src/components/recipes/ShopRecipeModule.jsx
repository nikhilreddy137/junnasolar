import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Check, ChevronDown, Minus, Plus, ShoppingBag } from 'lucide-react';
import { toast } from '../ui/sonner';
import { useCart } from '../../contexts/CartContext';
import { track } from '../../lib/track';
import { logger } from '../../utils/logger';

export const ShopRecipeModule = ({ recipe, rows }) => {
  const { addToCart } = useCart();
  const [checked, setChecked] = useState({});
  const [packsMap, setPacksMap] = useState({});
  const [busy, setBusy] = useState(false);
  const [added, setAdded] = useState(null);
  const [haveOpen, setHaveOpen] = useState(false);

  useEffect(() => {
    const init = {};
    rows.forEach((r) => { init[r.item.label] = r.available && r.item.essential !== false; });
    setChecked(init);
    setPacksMap({});
    setAdded(null);
  }, [rows]);

  const selected = useMemo(() => rows.filter((r) => r.available && checked[r.item.label]), [rows, checked]);
  const total = useMemo(() => selected.reduce((s, r) => s + (packsMap[r.item.label] ?? r.packs) * r.price, 0), [selected, packsMap]);

  useEffect(() => {
    if (rows.length) track('recipe_shop_module_viewed', { recipe_id: recipe.slug, item_count: rows.length, basket_value: Math.round(total) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recipe.slug, rows.length]);

  const toggle = (label) => {
    setChecked((c) => {
      const next = { ...c, [label]: !c[label] };
      track('recipe_item_toggled', { recipe_id: recipe.slug, sku: label, new_state: next[label] ? 'checked' : 'unchecked' });
      return next;
    });
  };

  const stepPacks = (r, delta) => {
    setPacksMap((m) => ({ ...m, [r.item.label]: Math.min(20, Math.max(1, (m[r.item.label] ?? r.packs) + delta)) }));
  };

  const handleAdd = async () => {
    if (!selected.length || busy) return;
    setBusy(true);
    try {
      for (const r of selected) {
        // eslint-disable-next-line no-await-in-loop
        await addToCart(r.product.id, r.product.sizes[0].size, packsMap[r.item.label] ?? r.packs);
      }
      track('recipe_add_to_cart', { recipe_id: recipe.slug, skus: selected.map((r) => r.product.id), item_count: selected.length, basket_value: Math.round(total) });
      const unchecked = rows.filter((r) => r.available && !checked[r.item.label]);
      if (unchecked.length) track('recipe_partial_add', { recipe_id: recipe.slug, skus_omitted: unchecked.map((r) => r.item.label), reason: 'unchecked' });
      const oos = rows.filter((r) => !r.available);
      if (oos.length) track('recipe_partial_add', { recipe_id: recipe.slug, skus_omitted: oos.map((r) => r.item.label), reason: 'oos' });
      setAdded(selected.length);
      toast.success(`${selected.length} item${selected.length > 1 ? 's' : ''} added to cart`);
    } catch (e) {
      logger.error('Recipe bulk add failed', e);
      toast.error('Could not add everything — please try again.');
    } finally {
      setBusy(false);
    }
  };

  const notifyMe = (r) => {
    track('notify_request', { recipe_id: recipe.slug, ingredient: r.item.label });
    toast.success(`We'll flag ${r.item.label} for restock`);
  };

  const openCart = () => window.dispatchEvent(new Event('open-cart-drawer'));
  const anyOos = rows.some((r) => !r.available);
  const ctaLabel = added !== null ? null : `Add ${selected.length} item${selected.length === 1 ? '' : 's'} to cart · ₹${Math.round(total)}`;

  return (
    <div className="bg-white rounded-3xl border border-cream3 shadow-[0_25px_50px_-25px_rgba(62,42,30,0.2)] overflow-hidden" data-testid="shop-recipe-module">
      <div className="px-5 pt-5 pb-3 flex items-center justify-between">
        <h2 className="font-display text-xl text-charcoal">Shop this recipe</h2>
        <span className="text-[10px] uppercase tracking-wider text-jaggery font-semibold bg-gold/15 rounded-full px-3 py-1">{rows.length} items</span>
      </div>

      <div className="divide-y divide-cream2">
        {rows.map((r, idx) => (
          <div key={r.item.label} className={`px-5 py-3 flex items-center gap-3 ${!r.available ? 'opacity-60' : ''}`} data-testid={`shop-row-${idx}`}>
            {r.available ? (
              <button
                type="button"
                role="checkbox"
                aria-checked={!!checked[r.item.label]}
                aria-label={`Include ${r.item.label}`}
                onClick={() => toggle(r.item.label)}
                data-testid={`shop-row-checkbox-${idx}`}
                className={`w-5 h-5 rounded-md border flex items-center justify-center flex-shrink-0 transition-colors ${checked[r.item.label] ? 'bg-leaf border-leaf text-cream' : 'border-cream3 bg-white hover:border-leaf'}`}
              >
                {checked[r.item.label] && <Check className="w-3.5 h-3.5" />}
              </button>
            ) : (
              <span className="w-5 h-5 rounded-md border border-cream3 bg-cream2 flex-shrink-0"></span>
            )}
            <div className="flex-1 min-w-0">
              {r.available ? (
                <>
                  <Link to={`/product/${r.product.id}`} className="text-sm text-charcoal leading-snug line-clamp-1 hover:text-jaggery transition-colors">{r.product.name}</Link>
                  <p className="text-[11px] text-ink mt-0.5">
                    {r.pack ? `${r.pack.label} pack` : 'Single pack'}
                    {r.item.essential === false && <span className="text-jaggery"> · optional</span>}
                    {r.batches >= 2 && <span className="text-leaf"> · enough for ~{r.batches > 8 ? '8+' : r.batches} batches</span>}
                  </p>
                </>
              ) : (
                <>
                  <p className="text-sm text-charcoal leading-snug">{r.item.label}</p>
                  <button type="button" onClick={() => notifyMe(r)} data-testid={`shop-row-notify-${idx}`} className="inline-flex items-center gap-1 text-[11px] text-jaggery hover:underline mt-0.5">
                    <Bell className="w-3 h-3" /> Unavailable — notify me
                  </button>
                </>
              )}
            </div>
            {r.available && (
              <>
                <div className="inline-flex items-center border border-cream3 rounded-full overflow-hidden flex-shrink-0">
                  <button type="button" onClick={() => stepPacks(r, -1)} aria-label="Fewer packs" className="w-7 h-8 flex items-center justify-center hover:bg-cream2 transition-colors"><Minus className="w-3 h-3" /></button>
                  <span className="w-5 text-center text-xs font-medium" data-testid={`shop-row-packs-${idx}`}>{packsMap[r.item.label] ?? r.packs}</span>
                  <button type="button" onClick={() => stepPacks(r, 1)} aria-label="More packs" className="w-7 h-8 flex items-center justify-center hover:bg-cream2 transition-colors"><Plus className="w-3 h-3" /></button>
                </div>
                <p className="text-sm font-semibold text-soil w-14 text-right flex-shrink-0 price">₹{Math.round((packsMap[r.item.label] ?? r.packs) * r.price)}</p>
              </>
            )}
          </div>
        ))}
      </div>

      <div className="p-5 bg-cream2/60">
        {added === null ? (
          <>
            <button
              type="button"
              onClick={handleAdd}
              disabled={!selected.length || busy}
              data-testid="shop-recipe-add-btn"
              className="w-full inline-flex items-center justify-center gap-2.5 min-h-[52px] rounded-full bg-soil text-cream hover:bg-jaggery active:scale-[0.99] font-bold text-xs tracking-[0.08em] uppercase px-6 transition-all disabled:opacity-50"
            >
              <ShoppingBag className="w-4 h-4" />
              {busy ? 'Adding…' : anyOos && selected.length ? `Add ${selected.length} available item${selected.length === 1 ? '' : 's'} · ₹${Math.round(total)}` : ctaLabel}
            </button>
            <button
              type="button"
              onClick={() => setHaveOpen(!haveOpen)}
              data-testid="shop-recipe-already-have-link"
              className="mt-3 w-full inline-flex items-center justify-center gap-1.5 text-xs text-ink hover:text-charcoal underline underline-offset-4 transition-colors"
            >
              Already have some of these? <ChevronDown className={`w-3 h-3 transition-transform ${haveOpen ? 'rotate-180' : ''}`} />
            </button>
            {haveOpen && (
              <p className="mt-2 text-[11px] text-ink text-center animate-in fade-in duration-300">Untick anything in the list above — the total updates as you go.</p>
            )}
          </>
        ) : (
          <div className="text-center animate-in fade-in zoom-in-95 duration-300" data-testid="shop-recipe-added-state">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-leaf text-cream mb-2"><Check className="w-5 h-5" /></span>
            <p className="text-sm text-charcoal font-medium mb-3">{added} item{added > 1 ? 's' : ''} in your cart</p>
            <div className="flex items-center justify-center gap-3">
              <button type="button" onClick={openCart} data-testid="shop-recipe-view-cart-btn" className="inline-flex items-center gap-2 min-h-[44px] rounded-full bg-charcoal text-cream hover:bg-soil text-xs font-bold uppercase tracking-[0.06em] px-6 transition-colors">View cart</button>
              <Link to="/recipes" data-testid="shop-recipe-keep-browsing-btn" className="inline-flex items-center min-h-[44px] rounded-full border border-cream3 bg-white text-charcoal hover:border-soil text-xs font-medium uppercase tracking-[0.06em] px-6 transition-colors">Keep browsing recipes</Link>
            </div>
          </div>
        )}
      </div>

      {/* Mobile sticky bar */}
      {added === null && (
        <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-charcoal/95 backdrop-blur-md px-4 py-3 flex items-center gap-3" style={{ paddingBottom: 'calc(0.75rem + env(safe-area-inset-bottom))' }} data-testid="shop-recipe-mobile-bar">
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-wider text-cream/60">{selected.length} item{selected.length === 1 ? '' : 's'}</p>
            <p className="text-lg font-display text-gold price">₹{Math.round(total)}</p>
          </div>
          <button
            type="button"
            onClick={handleAdd}
            disabled={!selected.length || busy}
            data-testid="shop-recipe-mobile-add-btn"
            className="flex-1 inline-flex items-center justify-center gap-2 min-h-[46px] rounded-full bg-gold text-charcoal font-bold text-xs tracking-[0.06em] uppercase px-4 transition-all disabled:opacity-50"
          >
            <ShoppingBag className="w-4 h-4" /> {busy ? 'Adding…' : 'Add to cart'}
          </button>
        </div>
      )}
    </div>
  );
};
