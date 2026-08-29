import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, ShoppingBag } from 'lucide-react';
import { Img } from '../Img';
import { shoppableCount, timeLabel } from '../../data/recipes';

export const RecipeCard = ({ recipe, source = 'index', onNavigate }) => {
  const n = shoppableCount(recipe);
  return (
    <article
      className="group bg-white rounded-2xl border border-cream3 overflow-hidden hover:shadow-[0_20px_45px_-20px_rgba(62,42,30,0.25)] hover:-translate-y-0.5 transition-all duration-300 flex flex-col"
      data-testid={`recipe-card-${recipe.slug}`}
    >
      <Link to={`/recipes/${recipe.slug}?src=${source}`} onClick={onNavigate} className="block relative">
        <Img
          src={recipe.hero_image}
          alt={recipe.title}
          ratio="4/3"
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
          imgClassName="group-hover:scale-[1.04] transition-transform duration-700"
        />
        <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider bg-cream/95 text-charcoal rounded-full px-3 py-1.5">
          <Clock className="w-3 h-3 text-jaggery" /> {timeLabel(recipe)}
        </span>
      </Link>
      <div className="p-4 flex flex-col flex-1">
        <Link to={`/recipes/${recipe.slug}?src=${source}`} onClick={onNavigate}>
          <h3 className="font-display text-lg text-charcoal leading-snug group-hover:text-jaggery transition-colors">{recipe.title}</h3>
        </Link>
        <p className="text-xs text-ink mt-1 mb-3">{recipe.difficulty} · {n} Shathabdhi ingredient{n > 1 ? 's' : ''}</p>
        <Link
          to={`/recipes/${recipe.slug}?shop=1&src=${source}`}
          onClick={onNavigate}
          data-testid={`recipe-card-shop-${recipe.slug}`}
          className="mt-auto inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.06em] text-leaf hover:text-jaggery hover:gap-3 transition-all min-h-[40px]"
        >
          <ShoppingBag className="w-3.5 h-3.5" /> Shop all ingredients <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </article>
  );
};
