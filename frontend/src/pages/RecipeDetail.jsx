import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Clock, Leaf, Users } from 'lucide-react';
import { Seo } from '../components/Seo';
import { Img } from '../components/Img';
import { Toaster } from '../components/ui/sonner';
import { RecipeCard } from '../components/recipes/RecipeCard';
import { ShopRecipeModule } from '../components/recipes/ShopRecipeModule';
import { getRecipeBySlug, formatIngredient, timeLabel, RECIPES } from '../data/recipes';
import { resolveRecipe } from '../lib/recipeCart';
import { productAPI } from '../services/api';
import { track } from '../lib/track';
import { logger } from '../utils/logger';

export default function RecipeDetail() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const recipe = getRecipeBySlug(slug);
  const [products, setProducts] = useState(null);
  const moduleRef = useRef(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    productAPI.getAll({ per_page: 200 })
      .then((d) => setProducts(d.products || []))
      .catch((e) => logger.error('Failed to load products for recipe', e));
    if (recipe) track('recipe_viewed', { recipe_id: slug, entry_source: searchParams.get('src') || 'direct' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const rows = useMemo(() => (recipe && products ? resolveRecipe(recipe, products) : []), [recipe, products]);

  useEffect(() => {
    if (searchParams.get('shop') === '1' && rows.length && moduleRef.current) {
      setTimeout(() => moduleRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 300);
    }
  }, [rows.length, searchParams]);

  if (!recipe) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center">
        <div className="text-center">
          <p className="font-display text-2xl text-charcoal mb-3">Recipe not found</p>
          <Link to="/recipes" className="text-jaggery underline">Browse all recipes</Link>
        </div>
      </div>
    );
  }

  const related = RECIPES.filter((r) => r.slug !== slug && r.grain_slugs.some((g) => recipe.grain_slugs.includes(g))).slice(0, 3);
  const jsonLd = {
    '@context': 'https://schema.org', '@type': 'Recipe',
    name: recipe.title, image: recipe.hero_image, description: recipe.benefit_line,
    totalTime: `PT${recipe.time_minutes}M`, recipeYield: `${recipe.serves} servings`,
    recipeIngredient: recipe.items.map(formatIngredient),
    recipeInstructions: recipe.steps.map((s) => ({ '@type': 'HowToStep', text: s })),
  };

  return (
    <div className="min-h-screen bg-cream pb-24 md:pb-0" data-testid="recipe-detail-page">
      <Seo
        title={`${recipe.title} in ${timeLabel(recipe)} — Shop Every Ingredient | Shathabdhi Organics`}
        description={`${recipe.benefit_line} Serves ${recipe.serves}, ${recipe.difficulty.toLowerCase()}. Every Shathabdhi ingredient, one tap to cart.`}
        path={`/recipes/${slug}`}
        ogImage={recipe.hero_image}
        jsonLd={jsonLd}
      />
      <Toaster position="top-right" />

      <div className="max-w-6xl mx-auto px-4 py-8 md:py-12">
        <Link to="/recipes" data-testid="recipe-back-link" className="inline-flex items-center gap-2 text-[10px] tracking-[0.3em] uppercase text-ink hover:text-charcoal transition-colors mb-6">
          <ArrowLeft className="w-3.5 h-3.5" /> All recipes
        </Link>

        {/* Hero */}
        <div className="grid md:grid-cols-2 gap-6 md:gap-10 items-center mb-10">
          <div className="rounded-3xl overflow-hidden">
            <Img src={recipe.hero_image} alt={recipe.title} ratio="4/3" sizes="(min-width: 768px) 50vw, 100vw" />
          </div>
          <div>
            <div className="flex flex-wrap gap-2 mb-3">
              {recipe.tags.map((t) => (
                <span key={t} className="text-[10px] uppercase tracking-wider bg-white border border-cream3 text-ink rounded-full px-3 py-1">{t}</span>
              ))}
            </div>
            <h1 className="font-display text-4xl sm:text-5xl text-charcoal leading-tight mb-3" data-testid="recipe-title">{recipe.title}</h1>
            <p className="font-display italic text-lg text-soil mb-5" data-testid="recipe-benefit-line">
              <Leaf className="w-4 h-4 text-leaf inline mr-2 -mt-1" />{recipe.benefit_line}
            </p>
            <div className="flex flex-wrap gap-3">
              <span className="inline-flex items-center gap-2 text-sm text-charcoal bg-white border border-cream3 rounded-full px-4 py-2"><Clock className="w-4 h-4 text-jaggery" /> {timeLabel(recipe)}</span>
              <span className="inline-flex items-center gap-2 text-sm text-charcoal bg-white border border-cream3 rounded-full px-4 py-2"><Users className="w-4 h-4 text-leaf" /> Serves {recipe.serves}</span>
              <span className="inline-flex items-center text-sm text-charcoal bg-white border border-cream3 rounded-full px-4 py-2">{recipe.difficulty}</span>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-5 gap-8 lg:gap-12">
          {/* Left: ingredients + method */}
          <div className="md:col-span-3 order-2 md:order-1">
            <section className="mb-10" data-testid="recipe-ingredients-section">
              <p className="text-eyebrow uppercase text-jaggery mb-4">Ingredients</p>
              <ul className="space-y-2.5">
                {recipe.items.map((i) => (
                  <li key={i.label} className="flex items-center gap-3 text-sm">
                    <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${i.pantry ? 'bg-cream3' : 'bg-leaf'}`}></span>
                    <span className={i.pantry ? 'text-ink' : 'text-charcoal font-medium'}>{formatIngredient(i)}</span>
                    {!i.pantry && <span className="text-[9px] uppercase tracking-wider text-leaf bg-leaf/10 rounded-full px-2 py-0.5">Shathabdhi</span>}
                    {i.pantry && <span className="text-[9px] uppercase tracking-wider text-ink/60">pantry</span>}
                  </li>
                ))}
              </ul>
            </section>

            <section className="mb-10" data-testid="recipe-method-section">
              <p className="text-eyebrow uppercase text-jaggery mb-4">Method</p>
              <ol className="space-y-4">
                {recipe.steps.map((s, i) => (
                  <li key={s} className="flex gap-4">
                    <span className="w-7 h-7 rounded-full bg-charcoal text-cream text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">{i + 1}</span>
                    <p className="text-body text-ink pt-1">{s}</p>
                  </li>
                ))}
              </ol>
            </section>
          </div>

          {/* Right: sticky shop module */}
          <div className="md:col-span-2 order-1 md:order-2" ref={moduleRef} id="shop">
            <div className="md:sticky md:top-24">
              {products === null ? (
                <div className="bg-white rounded-3xl border border-cream3 p-10 text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-soil mx-auto"></div>
                </div>
              ) : (
                <ShopRecipeModule recipe={recipe} rows={rows} />
              )}
            </div>
          </div>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <section className="mt-14 pt-10 border-t border-cream3" data-testid="recipe-related-section">
            <p className="text-eyebrow uppercase text-jaggery mb-2">Keep the grain in play</p>
            <h2 className="font-display text-h2 text-charcoal mb-6">More with the same base</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {related.map((r) => <RecipeCard key={r.slug} recipe={r} source="related" />)}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
