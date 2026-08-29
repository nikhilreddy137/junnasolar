import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, UtensilsCrossed } from 'lucide-react';
import { RecipeCard } from './RecipeCard';
import { recipesForProduct } from '../../lib/recipeCart';
import { track } from '../../lib/track';

export const CookWithThis = ({ product }) => {
  const recipes = useMemo(() => (product ? recipesForProduct(product) : []), [product]);
  if (!recipes.length) return null;

  return (
    <section className="max-w-7xl mx-auto px-4 py-12 md:py-16 border-t border-cream3" data-testid="cook-with-this-strip">
      <div className="flex items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-eyebrow uppercase text-jaggery mb-2 flex items-center gap-2">
            <UtensilsCrossed className="w-3.5 h-3.5" /> Cook with this
          </p>
          <h2 className="font-display text-h2 text-charcoal">What this becomes at home</h2>
        </div>
        <Link to="/recipes" className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.06em] text-leaf hover:text-jaggery hover:gap-2.5 transition-all flex-shrink-0">
          All recipes <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {recipes.map((r) => (
          <RecipeCard
            key={r.slug}
            recipe={r}
            source="pdp"
            onNavigate={() => track('product_recipe_strip_click', { source_sku: product.id, recipe_id: r.slug })}
          />
        ))}
      </div>
    </section>
  );
};
