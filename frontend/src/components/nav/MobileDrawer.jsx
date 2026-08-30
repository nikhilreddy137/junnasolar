import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown, Instagram, MessageCircle, Phone, Search, X } from 'lucide-react';
import { SHOP_MENU, LEARN_MENU, ABOUT_MENU, GRAIN_GUIDE } from './navData';
import { useProductSearch, SearchResultRows } from './InlineSearch';

const AccordionRow = ({ id, label, open, onToggle, children }) => (
  <div className="border-b border-cream3">
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      aria-controls={`drawer-section-${id}`}
      data-testid={`drawer-accordion-${id}`}
      className="w-full flex items-center justify-between min-h-[56px] px-1 text-[17px] text-charcoal focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-jaggery"
    >
      {label}
      <ChevronDown className={`w-4 h-4 text-ink transition-transform duration-200 motion-reduce:transition-none ${open ? 'rotate-180' : ''}`} />
    </button>
    {open && (
      <div id={`drawer-section-${id}`} className="pb-4 animate-in fade-in slide-in-from-top-1 duration-200 motion-reduce:animate-none">
        {children}
      </div>
    )}
  </div>
);

const DrawerLink = ({ to, children, onClose, testId }) => (
  <Link
    to={to}
    onClick={onClose}
    data-testid={testId}
    className="block py-2.5 pl-3 text-[15px] text-ink hover:text-charcoal min-h-[44px] flex items-center focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-jaggery"
  >
    {children}
  </Link>
);

export const MobileDrawer = ({ open, onClose, returnFocusRef }) => {
  const location = useLocation();
  const panelRef = useRef(null);
  const [section, setSection] = useState(null);
  const [query, setQuery] = useState('');
  const { results, loading } = useProductSearch(query);

  // Close on route change
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return; }
    if (open) onClose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  // Body scroll lock + Esc + focus management
  useEffect(() => {
    if (!open) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusables = () => Array.from(panelRef.current?.querySelectorAll('a[href], button, input') || []);
    setTimeout(() => focusables()[0]?.focus(), 50);
    const onKey = (e) => {
      if (e.key === 'Escape') { onClose(); return; }
      if (e.key !== 'Tab') return;
      const els = focusables();
      if (!els.length) return;
      const first = els[0];
      const last = els[els.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKey);
      returnFocusRef?.current?.focus();
    };
  }, [open, onClose, returnFocusRef]);

  useEffect(() => { if (!open) { setSection(null); setQuery(''); } }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
      <div className="absolute inset-0 bg-charcoal/50 animate-in fade-in duration-200 motion-reduce:animate-none" onClick={onClose} data-testid="drawer-scrim"></div>
      <div
        ref={panelRef}
        data-testid="mobile-drawer"
        className="absolute inset-y-0 left-0 w-full md:w-[420px] bg-cream flex flex-col animate-in slide-in-from-left duration-300 ease-out motion-reduce:animate-none shadow-2xl"
      >
        {/* Top bar */}
        <div className="flex items-center justify-between px-4 h-[60px] border-b border-cream3 flex-shrink-0">
          <Link to="/" onClick={onClose} className="text-lg font-light text-charcoal tracking-widest leading-tight" style={{ fontFamily: 'Instrument Serif, serif' }}>
            SHATHABDHI<br /><span className="text-[9px] tracking-[0.3em] text-ink">ORGANICS</span>
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            data-testid="drawer-close-btn"
            className="flex items-center justify-center w-11 h-11 rounded-full hover:bg-cream2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-jaggery"
          >
            <X className="w-5 h-5 text-charcoal" />
          </button>
        </div>

        {/* Pinned search */}
        <div className="px-4 pt-4 pb-2 flex-shrink-0">
          <div className="relative">
            <Search className="w-4 h-4 text-ink absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search millets, oils, spices…"
              aria-label="Search products"
              data-testid="drawer-search-input"
              className="w-full h-12 rounded-full border border-cream3 bg-white pl-11 pr-4 text-[15px] text-charcoal placeholder:text-ink/60 focus:border-gold focus:outline-none"
            />
          </div>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-4 pb-6">
          {query.trim().length >= 2 ? (
            <div className="pt-2" data-testid="drawer-search-results">
              <SearchResultRows query={query} results={results} loading={loading} onSelect={onClose} />
            </div>
          ) : (
            <>
              <nav aria-label="Mobile main">
                <AccordionRow id="shop" label="Shop" open={section === 'shop'} onToggle={() => setSection(section === 'shop' ? null : 'shop')}>
                  {SHOP_MENU.columns.map((col) => (
                    <div key={col.heading} className="mb-3">
                      <p className="text-[11px] uppercase tracking-[0.08em] text-ink pl-3 pt-2 pb-1">{col.heading}</p>
                      {col.links.map((l) => (
                        <DrawerLink key={l.name} to={l.href} onClose={onClose} testId={`drawer-link-${(l.id || l.href.split('/').pop()).replace(/[^a-zA-Z0-9-]/g, '-')}`}>{l.name}</DrawerLink>
                      ))}
                    </div>
                  ))}
                  <Link to={SHOP_MENU.promo.href} onClick={onClose} data-testid="drawer-shop-all" className="flex items-center gap-2 pl-3 py-2 text-[15px] font-semibold text-jaggery min-h-[44px]">
                    Shop all products →
                  </Link>
                </AccordionRow>

                <Link
                  to={GRAIN_GUIDE.href}
                  onClick={onClose}
                  data-testid="drawer-grain-guide"
                  className="flex items-center min-h-[56px] px-1 text-[17px] text-charcoal border-b border-cream3 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-jaggery"
                >
                  {GRAIN_GUIDE.label}
                </Link>

                <AccordionRow id="learn" label="Learn" open={section === 'learn'} onToggle={() => setSection(section === 'learn' ? null : 'learn')}>
                  {LEARN_MENU.links.map((l) => (
                    <DrawerLink key={l.name} to={l.href} onClose={onClose} testId={`drawer-link-${l.href.replace(/\//g, '')}`}>{l.name}</DrawerLink>
                  ))}
                </AccordionRow>

                <AccordionRow id="about" label="About" open={section === 'about'} onToggle={() => setSection(section === 'about' ? null : 'about')}>
                  {ABOUT_MENU.links.map((l) => (
                    <DrawerLink key={l.name} to={l.href} onClose={onClose} testId={`drawer-link-${l.href.replace(/\//g, '')}`}>{l.name}</DrawerLink>
                  ))}
                </AccordionRow>
              </nav>

              {/* Drawer footer */}
              <div className="mt-8 space-y-4" data-testid="drawer-footer">
                <a
                  href="https://wa.me/916301851597?text=Hi%20Shathabdhi!"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2.5 min-h-[48px] rounded-full bg-leaf text-cream font-bold text-xs uppercase tracking-[0.08em] px-6"
                >
                  <MessageCircle className="w-4 h-4" /> Chat on WhatsApp
                </a>
                <div className="flex items-center justify-center gap-5 text-ink">
                  <a href="tel:+916301851597" aria-label="Call us" className="flex items-center justify-center w-11 h-11 rounded-full border border-cream3"><Phone className="w-4 h-4" /></a>
                  <a href="https://www.instagram.com/shathabdhiorganics/" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="flex items-center justify-center w-11 h-11 rounded-full border border-cream3"><Instagram className="w-4 h-4" /></a>
                </div>
                <p className="text-center text-xs text-ink">Trusted by 20,000+ families · Stocked in 700+ stores</p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
