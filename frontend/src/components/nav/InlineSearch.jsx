import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, Search, Sparkles, X } from 'lucide-react';
import { productAPI } from '../../services/api';
import { logger } from '../../utils/logger';

export const useProductSearch = (query) => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) { setResults([]); setLoading(false); return undefined; }
    setLoading(true);
    const t = setTimeout(async () => {
      try {
        const data = await productAPI.search(q, 6);
        setResults(data.results || data.products || []);
      } catch (e) {
        logger.error('Search failed', e);
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 250);
    return () => clearTimeout(t);
  }, [query]);

  return { results, loading };
};

export const SearchResultRows = ({ query, results, loading, onSelect }) => {
  if (query.trim().length < 2) return null;
  if (loading) {
    return <div className="flex items-center justify-center py-6"><Loader2 className="w-4 h-4 animate-spin text-ink" /></div>;
  }
  if (!results.length) {
    return (
      <div className="py-4 px-4 text-center">
        <p className="text-sm text-ink mb-2">No matches for &ldquo;{query}&rdquo;</p>
        <Link
          to="/find-your-millet?src=search_empty"
          onClick={onSelect}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-leaf hover:text-jaggery transition-colors"
        >
          <Sparkles className="w-3.5 h-3.5" /> Let us help you choose →
        </Link>
      </div>
    );
  }
  return (
    <ul>
      {results.map((p) => (
        <li key={p.id}>
          <Link
            to={`/product/${p.id}`}
            onClick={onSelect}
            data-testid={`search-result-${p.id}`}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-cream2 focus-visible:bg-cream2 transition-colors"
          >
            <span className="w-10 h-10 rounded-lg overflow-hidden bg-cream2 flex-shrink-0">
              {p.image && <img src={p.image} alt="" loading="lazy" className="w-full h-full object-cover" />}
            </span>
            <span className="flex-1 min-w-0">
              <span className="block text-sm text-charcoal leading-snug line-clamp-1">{p.name}</span>
              <span className="block text-[11px] text-ink">{p.category}</span>
            </span>
            <span className="text-sm font-semibold text-soil flex-shrink-0 price">₹{Math.round(p.base_price)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
};

export const InlineSearch = ({ pathname }) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const { results, loading } = useProductSearch(query);
  const wrapRef = useRef(null);
  const inputRef = useRef(null);
  const iconRef = useRef(null);

  const close = (refocus = false) => {
    setOpen(false);
    setQuery('');
    if (refocus) iconRef.current?.focus();
  };

  useEffect(() => { close(); }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => { if (wrapRef.current && !wrapRef.current.contains(e.target)) close(); };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (open) inputRef.current?.focus(); }, [open]);

  return (
    <div ref={wrapRef} className="relative flex items-center">
      {!open ? (
        <button
          ref={iconRef}
          type="button"
          data-testid="header-search-btn"
          onClick={() => setOpen(true)}
          aria-label="Open search"
          aria-expanded={open}
          className="flex items-center justify-center w-11 h-11 rounded-full hover:bg-cream2 active:scale-95 transition-all duration-200 motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-jaggery"
        >
          <Search className="w-4 h-4 text-charcoal" />
        </button>
      ) : (
        <div className="flex items-center gap-1 animate-in fade-in slide-in-from-right-2 duration-200 motion-reduce:animate-none">
          <div className="relative">
            <Search className="w-4 h-4 text-ink absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); close(true); } }}
              onBlur={() => { if (!query.trim()) setTimeout(() => close(), 150); }}
              placeholder="Search millets, oils, spices…"
              aria-label="Search products"
              data-testid="header-search-input"
              className="w-[280px] h-11 rounded-full border border-cream3 bg-white pl-10 pr-9 text-sm text-charcoal placeholder:text-ink/60 focus:border-gold focus:outline-none transition-colors"
            />
            {query && (
              <button type="button" onClick={() => { setQuery(''); inputRef.current?.focus(); }} aria-label="Clear search" className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full hover:bg-cream2 flex items-center justify-center">
                <X className="w-3.5 h-3.5 text-ink" />
              </button>
            )}
          </div>
        </div>
      )}

      {open && query.trim().length >= 2 && (
        <div
          data-testid="header-search-results"
          className="absolute right-0 top-full mt-2 w-[360px] bg-white border border-cream3 rounded-2xl shadow-[0_12px_32px_rgba(62,42,30,0.12)] p-2 z-50 animate-in fade-in slide-in-from-top-1 duration-200 motion-reduce:animate-none"
        >
          <SearchResultRows query={query} results={results} loading={loading} onSelect={() => close()} />
        </div>
      )}
    </div>
  );
};
