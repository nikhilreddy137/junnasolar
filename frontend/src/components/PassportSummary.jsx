import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Droplets, UtensilsCrossed } from 'lucide-react';
import { GRAINS, USE_CASES, BEGINNER_LABELS } from '../data/grains';
import { track } from '../lib/track';

const labelForUse = (id) => USE_CASES.find((u) => u.id === id)?.label.split(' or ')[0] || id;

const GRAIN_CATEGORIES = ['Millets', 'Millet Flours', 'Idli & Upma Ravas'];

export const PassportSummary = ({ product }) => {
  if (!GRAIN_CATEGORIES.includes(product.category)) return null;
  const grain = GRAINS.find((g) => g.match.test(product.name));
  if (!grain) return null;

  return (
    <div className="bg-cream2 border border-cream3 rounded-2xl p-4 mb-7" data-testid="pdp-passport-summary">
      <div className="flex items-center justify-between gap-3 mb-3">
        <p className="text-[10px] uppercase tracking-[0.25em] text-jaggery font-semibold">
          Grain Passport · {grain.name_local}
        </p>
        <span className="text-[10px] uppercase tracking-wider text-leaf font-semibold bg-leaf/10 rounded-full px-2.5 py-1">
          {BEGINNER_LABELS[grain.beginner_rating]}
        </span>
      </div>
      <div className="grid grid-cols-3 gap-2 mb-3 text-center">
        <div className="bg-white rounded-lg py-2 px-1">
          <Droplets className="w-3.5 h-3.5 text-leaf mx-auto mb-1" />
          <p className="text-[11px] text-charcoal leading-tight">{grain.soak_required ? `Soak ${grain.soak_hours}h` : 'No soak'}</p>
        </div>
        <div className="bg-white rounded-lg py-2 px-1">
          <Clock className="w-3.5 h-3.5 text-jaggery mx-auto mb-1" />
          <p className="text-[11px] text-charcoal leading-tight">Cook {grain.cook_time_minutes} min</p>
        </div>
        <div className="bg-white rounded-lg py-2 px-1">
          <UtensilsCrossed className="w-3.5 h-3.5 text-soil mx-auto mb-1" />
          <p className="text-[11px] text-charcoal leading-tight line-clamp-1">{grain.best_for.slice(0, 2).map(labelForUse).join(', ')}</p>
        </div>
      </div>
      <Link
        to={`/millets/${grain.slug}`}
        onClick={() => track('passport_viewed', { slug: grain.slug, entry_point: 'pdp' })}
        data-testid="pdp-passport-link"
        className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.06em] text-leaf hover:text-jaggery hover:gap-2.5 transition-all"
      >
        Full Grain Passport — taste, cooking & uses <ArrowRight className="w-3.5 h-3.5" />
      </Link>
    </div>
  );
};
