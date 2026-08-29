import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Archive, ChevronDown, Clock, Droplets, Flame, Leaf, MapPin, ShoppingBag, Sparkles, ThumbsDown, UtensilsCrossed, Wheat } from 'lucide-react';
import { Seo } from '../components/Seo';
import { Reveal } from '../components/motion/Primitives';
import { Toaster, toast } from '../components/ui/sonner';
import { getGrainBySlug, GRAINS, USE_CASES, FORMATS, BEGINNER_LABELS } from '../data/grains';
import { getRecipesForGrain, formatIngredient } from '../data/recipes';
import { buildGrainCatalog } from '../lib/grainCatalog';
import { productAPI } from '../services/api';
import { useCart } from '../contexts/CartContext';
import { track } from '../lib/track';
import { logger } from '../utils/logger';

const labelForUse = (id) => USE_CASES.find((u) => u.id === id)?.label.split(' or ')[0] || id;

const BeginnerDots = ({ rating }) => (
  <span className="inline-flex items-center gap-1.5">
    {[1, 2, 3, 4, 5].map((i) => (
      <span key={i} className={`w-2.5 h-2.5 rounded-full ${i <= rating ? 'bg-leaf' : 'bg-cream3'}`}></span>
    ))}
  </span>
);

const Section = ({ eyebrow, title, children, testId }) => (
  <Reveal className="py-7 border-t border-cream3" data-testid={testId}>
    {eyebrow && <p className="text-eyebrow uppercase text-jaggery mb-2">{eyebrow}</p>}
    {title && <h2 className="font-display text-xl md:text-2xl text-charcoal mb-3">{title}</h2>}
    {children}
  </Reveal>
);

const RecipeAccordion = ({ recipe }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="bg-white rounded-2xl border border-cream3 p-4" data-testid={`passport-recipe-${recipe.slug}`}>
      <button type="button" onClick={() => setOpen(!open)} className="w-full flex items-center justify-between gap-3 text-left min-h-[44px]">
        <span>
          <span className="block text-sm font-medium text-charcoal">{recipe.title}</span>
          <span className="block text-xs text-ink mt-0.5">Serves {recipe.serves} · {recipe.difficulty}{recipe.is_kid_friendly ? ' · Kid-friendly' : ''}</span>
        </span>
        <ChevronDown className={`w-4 h-4 text-ink flex-shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="mt-3 grid sm:grid-cols-2 gap-4 text-sm text-ink animate-in fade-in duration-300">
          <div>
            <p className="text-xs uppercase tracking-wider text-charcoal font-semibold mb-2">Ingredients</p>            <ul className="space-y-1">{recipe.items.map((i) => <li key={i.label}>· {formatIngredient(i)}</li>)}</ul>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-charcoal font-semibold mb-2">Steps</p>
            <ol className="space-y-1 list-decimal list-inside">{recipe.steps.map((s) => <li key={s}>{s}</li>)}</ol>
            <Link to={`/recipes/${recipe.slug}?src=passport`} className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.06em] text-jaggery hover:text-soil transition-colors mt-3">
              Full recipe & basket <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default function GrainPassport() {
  const { slug } = useParams();
  const grain = getGrainBySlug(slug);
  const { addToCart } = useCart();
  const [catalog, setCatalog] = useState({});
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    productAPI.getAll({ per_page: 200 }).then((d) => {
      setCatalog(buildGrainCatalog(d.products || []));
    }).catch((e) => logger.error('Failed to load catalog', e));
    if (grain) track('passport_viewed', { slug, entry_point: 'direct' });
  }, [slug, grain]);

  const skus = useMemo(() => catalog[slug] || [], [catalog, slug]);
  const recipes = useMemo(() => getRecipesForGrain(slug).slice(0, 4), [slug]);

  const formatGroups = useMemo(() => {
    const groups = {};
    skus.forEach((s) => {
      if (!groups[s.format] || (s.product.base_price || Infinity) < (groups[s.format].product.base_price || Infinity)) {
        groups[s.format] = s;
      }
    });
    return groups;
  }, [skus]);

  const defaultSku = formatGroups.whole || skus[0];
  const heroImg = defaultSku?.product?.image;

  if (!grain) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center">
        <div className="text-center">
          <p className="font-display text-2xl text-charcoal mb-3">Grain not found</p>
          <Link to="/millets" className="text-jaggery underline">See all Grain Passports</Link>
        </div>
      </div>
    );
  }

  const handleAdd = async () => {
    if (!defaultSku) return;
    try {
      setAdding(true);
      await addToCart(defaultSku.product.id, defaultSku.product.sizes[0].size, 1);
      toast.success(`${defaultSku.product.name} added to cart`);
      track('passport_add_to_cart', { slug });
    } catch (e) {
      logger.error('Add to cart failed', e);
      toast.error('Could not add to cart — please try again.');
    } finally {
      setAdding(false);
    }
  };

  const lowestPrice = skus.length ? Math.min(...skus.map((s) => s.product.base_price || Infinity)) : null;

  const jsonLd = [
    {
      '@context': 'https://schema.org', '@type': 'Product',
      name: `${grain.name_en} (${grain.name_local})`,
      description: grain.one_line,
      brand: { '@type': 'Brand', name: 'Shathabdhi Organics' },
      ...(lowestPrice && Number.isFinite(lowestPrice) ? { offers: { '@type': 'AggregateOffer', priceCurrency: 'INR', lowPrice: Math.round(lowestPrice) } } : {}),
    },
    {
      '@context': 'https://schema.org', '@type': 'HowTo',
      name: `How to cook ${grain.name_en}`,
      totalTime: `PT${grain.cook_time_minutes}M`,
      step: [
        ...(grain.soak_required ? [{ '@type': 'HowToStep', text: `Soak for ${grain.soak_hours} hours. ${grain.soak_note}` }] : [{ '@type': 'HowToStep', text: grain.soak_note }]),
        { '@type': 'HowToStep', text: `Cook with water at a ratio of ${grain.water_ratio} for about ${grain.cook_time_minutes} minutes.` },
        { '@type': 'HowToStep', text: `Doneness cue: ${grain.doneness}` },
      ],
    },
  ];

  const glance = [
    { icon: Sparkles, label: 'Taste', value: grain.taste.join(', ') },
    { icon: Wheat, label: 'Texture', value: grain.texture.split('—')[0].split('.')[0] },
    { icon: Droplets, label: 'Soak', value: grain.soak_required ? `${grain.soak_hours} hrs` : 'No soak' },
    { icon: Clock, label: 'Cook time', value: `${grain.cook_time_minutes} min` },
    { icon: UtensilsCrossed, label: 'Best for', value: grain.best_for.map(labelForUse).join(', ') },
    { icon: Leaf, label: 'Beginner level', value: BEGINNER_LABELS[grain.beginner_rating] },
  ];

  return (
    <div className="min-h-screen bg-cream" data-testid="grain-passport-page">
      <Seo
        title={`${grain.name_en} (${grain.name_local}) — Taste, Cooking Time & Best Uses | Shathabdhi`}
        description={`${grain.one_line} Soak ${grain.soak_required ? grain.soak_hours + ' hours' : 'not needed'}, cook ${grain.cook_time_minutes} minutes at ${grain.water_ratio} water.`}
        keywords={[`${grain.name_en.toLowerCase()} uses`, `how to cook ${grain.name_en.toLowerCase()}`, `${grain.name_local} in english`, 'millet cooking guide']}
        path={`/millets/${slug}`}
        ogImage={heroImg}
        jsonLd={jsonLd}
      />
      <Toaster position="top-right" />

      <div className="max-w-3xl mx-auto px-4 py-8 md:py-12">
        <Link to="/millets" data-testid="passport-back-link" className="inline-flex items-center gap-2 text-[10px] tracking-[0.3em] uppercase text-ink hover:text-charcoal transition-colors mb-6">
          <ArrowLeft className="w-3.5 h-3.5" /> All grains
        </Link>

        {/* 1. Header */}
        <header className="flex items-start gap-5 mb-5" data-testid="passport-header">
          <div className="w-24 h-24 md:w-32 md:h-32 rounded-2xl overflow-hidden bg-cream2 flex-shrink-0">
            {heroImg && <img src={heroImg} alt={grain.name_en} className="w-full h-full object-cover" />}
          </div>
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-[0.25em] text-jaggery font-semibold mb-1">{grain.family}</p>
            <h1 className="font-display text-3xl md:text-4xl text-charcoal leading-tight" data-testid="passport-title">{grain.name_en}</h1>
            <p className="text-sm text-ink mt-1">{grain.name_local} · {grain.name_hi} · <span className="italic">{grain.botanical}</span></p>
            <span className="inline-flex items-center gap-2 mt-2 text-[10px] uppercase tracking-wider text-leaf font-semibold bg-leaf/10 rounded-full px-3 py-1">
              {BEGINNER_LABELS[grain.beginner_rating]} <BeginnerDots rating={grain.beginner_rating} />
            </span>
          </div>
        </header>

        {/* 2. One line */}
        <p className="font-display italic text-lg md:text-xl text-soil mb-7" data-testid="passport-one-line">{grain.one_line}</p>

        {/* 3. At a glance */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-2" data-testid="passport-glance">
          {glance.map((g) => (
            <div key={g.label} className="bg-white rounded-xl border border-cream3 p-3.5">
              <g.icon className="w-4 h-4 text-jaggery mb-1.5" />
              <p className="text-[10px] uppercase tracking-wider text-ink">{g.label}</p>
              <p className="text-sm text-charcoal capitalize leading-snug">{g.value}</p>
            </div>
          ))}
        </div>

        {/* 4. Origin */}
        <Section eyebrow="Origin" testId="passport-origin">
          <div className="flex items-start gap-3">
            <MapPin className="w-4 h-4 text-leaf mt-0.5 flex-shrink-0" />
            <p className="text-sm text-ink">
              <span className="text-charcoal font-medium">{grain.origin.region}</span> · {grain.origin.season} season. {grain.origin.note}.
            </p>
          </div>
        </Section>

        {/* 5. Taste & texture */}
        <Section eyebrow="Taste & texture" testId="passport-taste">
          <p className="text-sm text-charcoal capitalize mb-1">{grain.taste.join(' · ')}</p>
          <p className="text-body text-ink">{grain.texture}</p>
        </Section>

        {/* 6. How to cook */}
        <Section eyebrow="How to cook it" testId="passport-cooking">
          <div className="bg-white rounded-2xl border border-cream3 divide-y divide-cream2">
            <div className="flex items-center gap-3 px-4 py-3">
              <Droplets className="w-4 h-4 text-leaf flex-shrink-0" />
              <p className="text-sm text-ink"><span className="text-charcoal font-medium">Soak:</span> {grain.soak_required ? `${grain.soak_hours} hours. ` : ''}{grain.soak_note}</p>
            </div>
            <div className="flex items-center gap-3 px-4 py-3">
              <Flame className="w-4 h-4 text-jaggery flex-shrink-0" />
              <p className="text-sm text-ink"><span className="text-charcoal font-medium">Cook:</span> water ratio {grain.water_ratio}, about {grain.cook_time_minutes} minutes.</p>
            </div>
            <div className="flex items-center gap-3 px-4 py-3">
              <Sparkles className="w-4 h-4 text-gold flex-shrink-0" />
              <p className="text-sm text-ink"><span className="text-charcoal font-medium">Done when:</span> {grain.doneness}</p>
            </div>
          </div>
        </Section>

        {/* 7. Best uses */}
        <Section eyebrow="Best uses" testId="passport-best-uses">
          <div className="flex flex-wrap gap-2">
            {grain.best_for.map((b) => (
              <a key={b} href="#passport-recipes" className="text-xs bg-leaf/10 text-leaf border border-leaf/20 rounded-full px-4 py-2 hover:bg-leaf hover:text-cream transition-colors">{labelForUse(b)}</a>
            ))}
          </div>
        </Section>

        {/* 8. Not ideal for */}
        <Section eyebrow="Honestly, not ideal for" testId="passport-not-ideal">
          <div className="flex items-start gap-3">
            <ThumbsDown className="w-4 h-4 text-ink mt-0.5 flex-shrink-0" />
            <p className="text-sm text-ink">
              {grain.not_ideal_for.map(labelForUse).join(', ')} — {grain.slug === 'white-jowar' ? 'jowar makes a heavy porridge; use ragi or little millet instead.' : 'other grains in the range do this better. Check the pairings below.'}
            </p>
          </div>
        </Section>

        {/* 9. Beginner rating */}
        <Section eyebrow="Beginner rating" testId="passport-beginner">
          <div className="flex items-center gap-3 mb-1.5">
            <BeginnerDots rating={grain.beginner_rating} />
            <span className="text-sm text-charcoal font-medium">{BEGINNER_LABELS[grain.beginner_rating]}</span>
          </div>
          <p className="text-sm text-ink">{grain.beginner_why}</p>
        </Section>

        {/* 10. Available formats */}
        <Section eyebrow="Available formats" testId="passport-formats">
          {Object.keys(formatGroups).length === 0 ? (
            <p className="text-sm text-ink">Currently restocking — check back soon or <Link to="/collections/millets" className="text-leaf underline">browse all millets</Link>.</p>
          ) : (
            <div className="grid sm:grid-cols-2 gap-3">
              {Object.entries(formatGroups).map(([fmt, s]) => (
                <Link
                  key={fmt}
                  to={`/product/${s.product.id}`}
                  onClick={() => { track('passport_format_click', { slug, format: fmt }); track('passport_to_pdp', { slug, product_id: s.product.id }); }}
                  data-testid={`passport-format-${fmt}`}
                  className="group flex items-center gap-3 bg-white rounded-xl border border-cream3 p-3 hover:border-gold transition-colors"
                >
                  <div className="w-12 h-12 rounded-lg overflow-hidden bg-cream2 flex-shrink-0">
                    {s.product.image && <img src={s.product.image} alt={s.product.name} loading="lazy" className="w-full h-full object-cover" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] uppercase tracking-wider text-jaggery">{FORMATS.find((f) => f.id === fmt)?.label || fmt}</p>
                    <p className="text-sm text-charcoal leading-snug line-clamp-1 group-hover:text-jaggery transition-colors">{s.product.name}</p>
                  </div>
                  <p className="text-sm font-semibold text-soil flex-shrink-0 price">₹{Math.round(s.product.base_price)}</p>
                </Link>
              ))}
            </div>
          )}
        </Section>

        {/* 11. Storage */}
        <Section eyebrow="Storage & shelf life" testId="passport-storage">
          <div className="flex items-start gap-3">
            <Archive className="w-4 h-4 text-ink mt-0.5 flex-shrink-0" />
            <p className="text-sm text-ink">{grain.storage} Shelf life: about {Math.round(grain.shelf_life_days / 30)} months.</p>
          </div>
        </Section>

        {/* 12. Pairs well with */}
        <Section eyebrow="Pairs well with" testId="passport-pairs">
          <div className="flex flex-wrap gap-2">
            {grain.pairs_with.map((p) => {
              const pg = GRAINS.find((g) => g.slug === p);
              if (!pg) return null;
              return (
                <Link key={p} to={`/millets/${p}`} onClick={() => track('passport_viewed', { slug: p, entry_point: 'pairs_with' })} data-testid={`passport-pair-${p}`} className="inline-flex items-center gap-1.5 text-xs bg-white border border-cream3 rounded-full px-4 py-2 text-charcoal hover:border-leaf hover:text-leaf transition-colors">
                  {pg.name_en} <span className="text-ink">· {pg.name_local}</span> <ArrowRight className="w-3 h-3" />
                </Link>
              );
            })}
          </div>
        </Section>

        {/* 13. Recipes */}
        {recipes.length > 0 && (
          <div id="passport-recipes">
            <Section eyebrow="Cook with it" title={`Recipes with ${grain.name_en.toLowerCase()}`} testId="passport-recipes">
              <div className="space-y-3">
                {recipes.map((r) => <RecipeAccordion key={r.slug} recipe={r} />)}
              </div>
            </Section>
          </div>
        )}

        {/* 14. CTA block */}
        <div className="mt-4 bg-charcoal text-cream rounded-3xl p-6 md:p-8" data-testid="passport-cta">
          <h2 className="font-display text-2xl text-cream mb-1.5">Bring {grain.name_en.toLowerCase()} home</h2>
          <p className="text-sm text-cream/70 mb-5">{grain.origin.note}.</p>
          <div className="flex flex-wrap items-center gap-3">
            {defaultSku && (
              <button
                type="button"
                onClick={handleAdd}
                disabled={adding}
                data-testid="passport-add-to-cart-btn"
                className="inline-flex items-center gap-2.5 min-h-[50px] rounded-full bg-gold text-charcoal hover:bg-[#d4ad57] active:scale-[0.98] font-bold text-xs tracking-[0.08em] uppercase px-8 transition-all disabled:opacity-60"
              >
                <ShoppingBag className="w-4 h-4" /> {adding ? 'Adding…' : `Add to cart · ₹${Math.round(defaultSku.product.base_price)}`}
              </button>
            )}
            <Link
              to="/find-your-millet?src=passport"
              data-testid="passport-finder-link"
              className="inline-flex items-center gap-2 min-h-[50px] rounded-full border border-cream/40 text-cream hover:bg-cream hover:text-charcoal text-xs font-medium uppercase tracking-[0.08em] px-7 transition-colors"
            >
              <Sparkles className="w-4 h-4" /> Still comparing? Find your millet
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
