import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Check, ChevronDown, Copy, MessageCircle, Minus, Pencil, Plus, RotateCcw, ShoppingBag, Sparkles, UtensilsCrossed } from 'lucide-react';
import { Seo } from '../components/Seo';
import { Toaster, toast } from '../components/ui/sonner';
import { productAPI } from '../services/api';
import { useCart } from '../contexts/CartContext';
import { scoreFinder, decodeAnswers, buildReason } from '../lib/grainCatalog';
import { USE_CASES, FORMATS, PREP_BANDS, AUDIENCES, BEGINNER_LABELS } from '../data/grains';
import { formatIngredient } from '../data/recipes';
import { track } from '../lib/track';
import { logger } from '../utils/logger';
import { FINDER_STORAGE_KEY } from './FindYourMillet';

const chipLabels = (a) => {
  const chips = [];
  const use = USE_CASES.find((u) => u.id === a.use);
  if (use) chips.push(use.label);
  const time = PREP_BANDS.find((p) => p.id === a.time);
  if (time) chips.push(time.id === 'slow' ? 'Soak & slow-cook' : time.label);
  const aud = AUDIENCES.find((x) => x.id === a.audience);
  if (aud) chips.push(aud.label);
  if (a.taste) chips.push(a.taste.charAt(0).toUpperCase() + a.taste.slice(1));
  if (a.formats?.length) chips.push(a.formats.map((f) => FORMATS.find((x) => x.id === f)?.label).filter(Boolean).join(', '));
  return chips;
};

const RecipeCard = ({ recipe, onAddGrain, grainName }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="bg-white rounded-2xl border border-cream3 p-5" data-testid="finder-recipe-card">
      <p className="text-eyebrow uppercase text-jaggery mb-2 flex items-center gap-2">
        <UtensilsCrossed className="w-3.5 h-3.5" /> Try it tonight
      </p>
      <h3 className="font-display text-h3 text-charcoal">{recipe.title}</h3>
      <p className="text-xs text-ink mt-1 mb-3">Serves {recipe.serves} · {recipe.difficulty}{recipe.is_kid_friendly ? ' · Kid-friendly' : ''}</p>
      <Link
        to={`/recipes/${recipe.slug}?src=finder`}
        data-testid="finder-recipe-full-link"
        className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.06em] text-jaggery hover:text-soil transition-colors min-h-[40px] mr-4"
      >
        Full recipe & basket <ArrowRight className="w-3.5 h-3.5" />
      </Link>
      <button
        type="button"
        onClick={() => { setOpen(!open); if (!open) track('finder_recipe_click', { slug: recipe.slug }); }}
        data-testid="finder-recipe-toggle"
        className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.06em] text-leaf hover:text-jaggery transition-colors min-h-[40px]"
      >
        {open ? 'Hide' : 'See'} ingredients & steps
        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="mt-3 grid sm:grid-cols-2 gap-4 text-sm text-ink animate-in fade-in duration-300">
          <div>
            <p className="text-xs uppercase tracking-wider text-charcoal font-semibold mb-2">Ingredients</p>
            <ul className="space-y-1.5">{recipe.items.map((ing) => <li key={ing.label}>· {formatIngredient(ing)}</li>)}</ul>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-charcoal font-semibold mb-2">Steps</p>
            <ol className="space-y-1.5 list-decimal list-inside">{recipe.steps.map((s) => <li key={s}>{s}</li>)}</ol>
          </div>
        </div>
      )}
      {onAddGrain && (
        <button
          type="button"
          onClick={onAddGrain}
          data-testid="finder-recipe-add-grain-btn"
          className="mt-4 inline-flex items-center gap-2 min-h-[44px] rounded-full border border-soil text-soil hover:bg-soil hover:text-cream font-medium text-xs tracking-[0.06em] uppercase px-6 transition-colors"
        >
          <ShoppingBag className="w-3.5 h-3.5" /> Add {grainName} for this recipe
        </button>
      )}
    </div>
  );
};

export default function FinderResult() {
  const [searchParams] = useSearchParams();
  const code = searchParams.get('c') || '';
  const answers = useMemo(() => decodeAnswers(code), [code]);
  const { addToCart } = useCart();

  const [outcome, setOutcome] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    try { localStorage.setItem(FINDER_STORAGE_KEY, JSON.stringify(answers)); } catch (e) { /* ignore */ }
    (async () => {
      try {
        const data = await productAPI.getAll({ per_page: 200 });
        const products = data.products || [];
        const result = scoreFinder(answers, products);
        setOutcome(result);
        track('finder_result_viewed', { answer_hash: code, result_skus: result.results.map((r) => r.product.id) });
      } catch (err) {
        logger.error('Finder scoring failed', err);
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  const handleAdd = async (product, rank, quantity = 1) => {
    try {
      setAdding(product.id);
      await addToCart(product.id, product.sizes[0].size, quantity);
      toast.success(`${quantity} × ${product.name} added to cart`);
      track('finder_result_add_to_cart', { sku: product.id, rank });
    } catch (err) {
      logger.error('Add to cart failed', err);
      toast.error('Could not add to cart — please try again.');
    } finally {
      setAdding(null);
    }
  };

  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
  const copyLink = () => {
    navigator.clipboard?.writeText(shareUrl).then(() => toast.success('Link copied — share your match'));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center" data-testid="finder-result-loading">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-soil mx-auto"></div>
          <p className="mt-4 text-ink text-xs tracking-[0.3em] uppercase">Matching</p>
        </div>
      </div>
    );
  }

  const results = outcome?.results || [];
  const winner = results[0];
  const runnersUp = results.slice(1);

  return (
    <div className="min-h-screen bg-cream" data-testid="finder-result-page">
      <Seo
        title="Your Millet Match | Shathabdhi Organics"
        description="Your personal millet recommendation from Shathabdhi Organics — matched to what you cook, your time and your taste."
        path="/find-your-millet/result"
      />
      <Toaster position="top-right" />

      <div className="max-w-3xl mx-auto px-4 py-10 md:py-16">
        {/* Answer summary chips */}
        <div className="flex flex-wrap items-center gap-2 mb-8" data-testid="finder-answer-chips">
          {chipLabels(answers).map((c) => (
            <span key={c} className="text-xs bg-white border border-cream3 text-charcoal rounded-full px-3.5 py-1.5">{c}</span>
          ))}
          <Link
            to="/find-your-millet?edit=1"
            data-testid="finder-edit-answers-link"
            className="inline-flex items-center gap-1.5 text-xs text-leaf font-medium hover:text-jaggery underline underline-offset-4 transition-colors min-h-[32px]"
          >
            <Pencil className="w-3 h-3" /> Edit answers
          </Link>
        </div>

        {outcome?.note && (
          <p className="text-sm text-jaggery bg-gold/10 border border-gold/30 rounded-xl px-4 py-3 mb-6" data-testid="finder-result-note">{outcome.note}</p>
        )}

        {/* Empty fallback — bundle only */}
        {!winner && outcome?.bundle && (
          <div className="bg-white rounded-3xl border border-cream3 p-6 md:p-8" data-testid="finder-empty-fallback">
            <p className="text-eyebrow uppercase text-jaggery mb-3">Where most people start</p>
            <h1 className="font-display text-h2 text-charcoal mb-2">{outcome.bundle.product.name}</h1>
            <p className="text-sm text-ink mb-5">{outcome.bundle.note}</p>
            <button
              type="button"
              onClick={() => handleAdd(outcome.bundle.product, 0)}
              className="inline-flex items-center gap-2 min-h-[50px] rounded-full bg-soil text-cream hover:bg-jaggery font-bold text-xs tracking-[0.08em] uppercase px-8 transition-colors"
              data-testid="finder-empty-bundle-add-btn"
            >
              <ShoppingBag className="w-4 h-4" /> Add · ₹{Math.round(outcome.bundle.product.base_price)}
            </button>
          </div>
        )}

        {/* Your match */}
        {winner && (
          <section className="bg-white rounded-3xl border border-cream3 overflow-hidden shadow-[0_30px_60px_-25px_rgba(62,42,30,0.18)] mb-8" data-testid="finder-winner-card">
            <div className="grid sm:grid-cols-2">
              <div className="aspect-square sm:aspect-auto bg-cream2 relative">
                {winner.product.image && (
                  <img src={winner.product.image} alt={winner.product.name} className="absolute inset-0 w-full h-full object-cover" />
                )}
                <span className="absolute top-4 left-4 text-[10px] tracking-[0.25em] uppercase bg-gold text-charcoal font-semibold rounded-full px-3.5 py-1.5">Your match</span>
              </div>
              <div className="p-6 md:p-7 flex flex-col">
                <p className="text-eyebrow uppercase text-jaggery mb-1.5">{winner.grain.name_en} · {winner.grain.name_local}</p>
                <h1 className="font-display text-2xl md:text-3xl text-charcoal leading-tight mb-2" data-testid="finder-winner-name">{winner.product.name}</h1>
                <p className="text-sm text-ink mb-3" data-testid="finder-winner-reason">{buildReason(winner, answers)}</p>
                <p className="text-[11px] text-leaf uppercase tracking-wider mb-4">Beginner level: {BEGINNER_LABELS[winner.grain.beginner_rating]}</p>

                <p className="text-2xl font-display text-soil mb-4 price" data-testid="finder-winner-price">
                  ₹{Math.round(winner.product.sizes?.[0]?.price || winner.product.base_price)}
                  <span className="text-xs text-ink font-sans ml-2">{winner.product.sizes?.[0]?.size !== 'Default Title' ? `/ ${winner.product.sizes?.[0]?.size}` : ''}</span>
                </p>

                <div className="flex items-center gap-3 mb-3">
                  <div className="inline-flex items-center border border-cream3 rounded-full bg-cream overflow-hidden flex-shrink-0">
                    <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity" data-testid="finder-qty-decrease" className="w-10 h-11 flex items-center justify-center hover:bg-cream2 transition-colors"><Minus className="w-3.5 h-3.5" /></button>
                    <span className="w-8 text-center text-sm font-medium" data-testid="finder-qty-value">{qty}</span>
                    <button type="button" onClick={() => setQty((q) => Math.min(99, q + 1))} aria-label="Increase quantity" data-testid="finder-qty-increase" className="w-10 h-11 flex items-center justify-center hover:bg-cream2 transition-colors"><Plus className="w-3.5 h-3.5" /></button>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleAdd(winner.product, 1, qty)}
                    disabled={adding === winner.product.id}
                    data-testid="finder-winner-add-btn"
                    className="flex-1 inline-flex items-center justify-center gap-2 min-h-[46px] rounded-full bg-soil text-cream hover:bg-jaggery active:scale-[0.98] font-bold text-xs tracking-[0.06em] uppercase px-5 transition-all disabled:opacity-60"
                  >
                    <ShoppingBag className="w-4 h-4" /> {adding === winner.product.id ? 'Adding…' : 'Add to cart'}
                  </button>
                </div>
                <Link
                  to={`/millets/${winner.grain.slug}`}
                  onClick={() => track('passport_viewed', { slug: winner.grain.slug, entry_point: 'finder_result' })}
                  data-testid="finder-winner-passport-link"
                  className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.06em] text-leaf hover:text-jaggery hover:gap-2.5 transition-all mt-1"
                >
                  See full Grain Passport <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* Also works for you */}
        {runnersUp.length > 0 && (
          <section className="mb-8" data-testid="finder-runners-up">
            <p className="text-eyebrow uppercase text-ink mb-3">Also works for you</p>
            <div className="grid sm:grid-cols-2 gap-4">
              {runnersUp.map((r, i) => (
                <div key={r.product.id} className="bg-white rounded-2xl border border-cream3 p-4 flex items-center gap-4" data-testid={`finder-runner-up-${i}`}>
                  <Link to={`/product/${r.product.id}`} className="w-16 h-16 rounded-xl overflow-hidden bg-cream2 flex-shrink-0">
                    {r.product.image && <img src={r.product.image} alt={r.product.name} loading="lazy" className="w-full h-full object-cover" />}
                  </Link>
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] uppercase tracking-wider text-jaggery">{r.grain.name_en}</p>
                    <Link to={`/product/${r.product.id}`} className="text-sm text-charcoal font-medium leading-snug line-clamp-2 hover:text-jaggery transition-colors">{r.product.name}</Link>
                    <p className="text-sm text-soil font-semibold mt-0.5 price">₹{Math.round(r.product.base_price)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleAdd(r.product, i + 2)}
                    disabled={adding === r.product.id}
                    aria-label={`Add ${r.product.name} to cart`}
                    data-testid={`finder-runner-up-add-${i}`}
                    className="flex-shrink-0 w-10 h-10 rounded-full bg-cream2 hover:bg-soil hover:text-cream text-charcoal flex items-center justify-center transition-colors disabled:opacity-60"
                  >
                    {adding === r.product.id ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Try it tonight */}
        {outcome?.recipe && winner && (
          <section className="mb-8">
            <RecipeCard
              recipe={outcome.recipe}
              grainName={winner.grain.name_en}
              onAddGrain={() => handleAdd(winner.product, 1)}
            />
          </section>
        )}

        {/* Or start with a set */}
        {outcome?.bundle && winner && (
          <section className="mb-10" data-testid="finder-bundle-card">
            <p className="text-eyebrow uppercase text-ink mb-3">Or start with a set</p>
            <div className="bg-charcoal text-cream rounded-2xl p-5 md:p-6 flex flex-col sm:flex-row sm:items-center gap-5">
              <div className="w-20 h-20 rounded-xl overflow-hidden bg-white/10 flex-shrink-0">
                {outcome.bundle.product.image && <img src={outcome.bundle.product.image} alt={outcome.bundle.product.name} loading="lazy" className="w-full h-full object-cover" />}
              </div>
              <div className="flex-1">
                <h3 className="font-display text-xl text-cream">{outcome.bundle.title}</h3>
                <p className="text-sm text-cream/70 mt-1">{outcome.bundle.note}</p>
              </div>
              <button
                type="button"
                onClick={() => { track('finder_bundle_click', { slug: outcome.bundle.slug }); handleAdd(outcome.bundle.product, 0); }}
                disabled={adding === outcome.bundle.product.id}
                data-testid="finder-bundle-add-btn"
                className="flex-shrink-0 inline-flex items-center justify-center gap-2 min-h-[48px] rounded-full bg-gold text-charcoal hover:bg-[#d4ad57] font-bold text-xs tracking-[0.06em] uppercase px-7 transition-colors disabled:opacity-60"
              >
                <ShoppingBag className="w-4 h-4" /> Add · ₹{Math.round(outcome.bundle.product.base_price)}
              </button>
            </div>
          </section>
        )}

        {/* Secondary actions — deliberately no catalogue grid here */}
        <div className="flex flex-wrap items-center gap-3 border-t border-cream3 pt-7" data-testid="finder-secondary-actions">
          <button
            type="button"
            onClick={copyLink}
            data-testid="finder-copy-link-btn"
            className="inline-flex items-center gap-2 min-h-[44px] rounded-full border border-cream3 bg-white text-charcoal hover:border-soil text-xs font-medium uppercase tracking-[0.06em] px-5 transition-colors"
          >
            <Copy className="w-3.5 h-3.5" /> Copy my result link
          </button>
          <a
            href={`https://wa.me/?text=${encodeURIComponent(`My millet match on Shathabdhi Organics: ${shareUrl}`)}`}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="finder-whatsapp-share-btn"
            className="inline-flex items-center gap-2 min-h-[44px] rounded-full border border-cream3 bg-white text-charcoal hover:border-leaf text-xs font-medium uppercase tracking-[0.06em] px-5 transition-colors"
          >
            <MessageCircle className="w-3.5 h-3.5 text-leaf" /> Share on WhatsApp
          </a>
          <Link
            to="/find-your-millet"
            onClick={() => { track('finder_restart'); try { localStorage.removeItem(FINDER_STORAGE_KEY); } catch (e) { /* ignore */ } }}
            data-testid="finder-start-over-btn"
            className="inline-flex items-center gap-2 min-h-[44px] rounded-full text-ink hover:text-charcoal text-xs font-medium uppercase tracking-[0.06em] px-3 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Start over
          </Link>
          <a
            href="https://wa.me/916301851597?text=Hi%20Shathabdhi!%20I%20took%20the%20millet%20finder%20and%20have%20a%20question."
            target="_blank"
            rel="noopener noreferrer"
            data-testid="finder-talk-to-us-btn"
            className="inline-flex items-center gap-2 min-h-[44px] text-xs font-medium uppercase tracking-[0.06em] text-leaf hover:text-jaggery px-3 transition-colors ml-auto"
          >
            <Sparkles className="w-3.5 h-3.5" /> Talk to us
          </a>
        </div>
      </div>
    </div>
  );
}
