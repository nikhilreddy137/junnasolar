import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';

export const FinderBar = () => (
  <div className="bg-leaf text-cream" data-testid="finder-entry-shop">
    <Link
      to="/find-your-millet?src=shop"
      className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-3 group"
    >
      <p className="text-sm flex items-center gap-2.5 min-w-0">
        <Sparkles className="w-4 h-4 text-gold flex-shrink-0" />
        <span className="truncate">Not sure which millet? <span className="font-semibold">Take 60 seconds</span></span>
      </p>
      <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.08em] text-gold group-hover:gap-3 transition-all flex-shrink-0">
        Find yours <ArrowRight className="w-3.5 h-3.5" />
      </span>
    </Link>
  </div>
);
