import React, { useMemo, useState } from 'react';
import { Seo } from '../components/Seo';
import { Reveal } from '../components/motion/Primitives';
import { RecipeCard } from '../components/recipes/RecipeCard';
import { RECIPES } from '../data/recipes';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'lunch', label: 'Lunch' },
  { id: 'dinner', label: 'Dinner' },
  { id: 'sweet', label: 'Sweets' },
  { id: 'quick', label: 'Under 15 min' },
];

export default function Recipes() {
  const [filter, setFilter] = useState('all');

  const list = useMemo(() => {
    if (filter === 'all') return RECIPES;
    if (filter === 'quick') return RECIPES.filter((r) => r.time_minutes <= 15 && !r.time_label);
    return RECIPES.filter((r) => r.tags.includes(filter));
  }, [filter]);

  return (
    <div className="min-h-screen bg-cream" data-testid="recipes-page">
      <Seo
        title="Millet Recipes — Cook It Tonight, Shop Every Ingredient | Shathabdhi Organics"
        description="Weeknight millet recipes from ragi dosa to kodo pongal. Every recipe maps to real Shathabdhi ingredients — one tap adds the full basket to your cart."
        keywords={['millet recipes', 'ragi dosa recipe', 'millet recipes for diabetes', 'easy millet dinner']}
        path="/recipes"
      />

      <div className="max-w-7xl mx-auto px-4 py-12 md:py-20">
        <Reveal className="mb-10 max-w-2xl">
          <p className="text-eyebrow uppercase text-jaggery mb-3">Recipe to cart</p>
          <h1 className="font-display text-4xl sm:text-5xl text-charcoal leading-tight mb-4">
            Cook it once, <em className="italic text-leaf">and it sticks.</em>
          </h1>
          <p className="text-body text-ink">
            Every recipe here maps to the exact Shathabdhi ingredients it needs. One tap puts the whole basket in your cart — you handle the stove.
          </p>
        </Reveal>

        <div className="flex flex-wrap gap-2 mb-8" data-testid="recipes-filters">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              data-testid={`recipes-filter-${f.id}`}
              className={`min-h-[40px] rounded-full px-5 text-xs font-medium uppercase tracking-[0.06em] border transition-colors
                ${filter === f.id ? 'bg-soil text-cream border-soil' : 'bg-white text-charcoal border-cream3 hover:border-gold'}`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5" data-testid="recipes-grid">
          {list.map((r, i) => (
            <Reveal key={r.slug} delay={Math.min(i * 0.05, 0.3)}>
              <RecipeCard recipe={r} source="index" />
            </Reveal>
          ))}
        </div>
        {!list.length && <p className="text-ink text-sm py-10">No recipes in this filter yet.</p>}
      </div>
    </div>
  );
}
