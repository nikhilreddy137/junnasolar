import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const panelKeyNav = (e, panelRef, onClose) => {
  const links = panelRef.current ? Array.from(panelRef.current.querySelectorAll('a')) : [];
  if (!links.length) return;
  const idx = links.indexOf(document.activeElement);
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    links[(idx + 1) % links.length].focus();
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    links[(idx - 1 + links.length) % links.length].focus();
  } else if (e.key === 'Escape') {
    onClose(true);
  }
};

export const MegaPanel = ({ menu, onClose, panelRef }) => (
  <div
    ref={panelRef}
    id="mega-menu-shop"
    data-testid="mega-menu-panel"
    role="region"
    aria-label="Shop menu"
    onKeyDown={(e) => panelKeyNav(e, panelRef, onClose)}
    className="absolute left-0 right-0 top-full bg-cream border-t border-soil/10 shadow-[0_12px_32px_rgba(62,42,30,0.08)] animate-in fade-in slide-in-from-top-1 duration-200 motion-reduce:animate-none"
  >
    <div className="max-w-7xl mx-auto px-6 lg:px-10 py-10 grid grid-cols-6 gap-6 xl:gap-8">
      {menu.columns.map((col) => (
        <div key={col.heading}>
          <p className={`text-xs uppercase tracking-[0.08em] mb-4 ${col.benefit ? 'text-leaf font-semibold' : 'text-ink'}`}>{col.heading}</p>
          <ul className="space-y-2.5">
            {col.links.map((l) => (
              <li key={l.name}>
                <Link
                  to={l.href}
                  onClick={() => onClose()}
                  data-testid={`mega-link-${(l.id || l.href.split('/').pop()).replace(/[^a-zA-Z0-9-]/g, '-')}`}
                  className={`text-[14px] xl:text-[15px] border-b border-transparent pb-px transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-jaggery ${col.benefit ? 'text-leaf font-medium hover:text-jaggery hover:border-jaggery' : 'text-charcoal hover:text-soil hover:border-soil'}`}
                >
                  {l.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <Link
        to={menu.promo.href}
        onClick={() => onClose()}
        data-testid="mega-promo-tile"
        className="group relative rounded-2xl overflow-hidden min-h-[200px] block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-jaggery"
      >
        <img src={menu.promo.image} alt="" className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-700 motion-reduce:transition-none" />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal/85 via-charcoal/20 to-transparent"></div>
        <div className="absolute bottom-0 left-0 right-0 p-5">
          <p className="text-[10px] uppercase tracking-[0.25em] text-gold mb-1">{menu.promo.eyebrow}</p>
          <p className="text-cream font-display text-lg leading-snug mb-2">{menu.promo.title}</p>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.06em] text-gold group-hover:gap-3 transition-all">
            {menu.promo.cta} <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </Link>
    </div>
  </div>
);

export const Dropdown = ({ menu, id, onClose, panelRef }) => (
  <div
    ref={panelRef}
    id={id}
    data-testid={`dropdown-${menu.label.toLowerCase()}`}
    role="region"
    aria-label={`${menu.label} menu`}
    onKeyDown={(e) => panelKeyNav(e, panelRef, onClose)}
    className="absolute left-0 top-full mt-0 w-[220px] bg-cream border border-soil/10 rounded-b-2xl shadow-[0_12px_32px_rgba(62,42,30,0.08)] py-3 animate-in fade-in slide-in-from-top-1 duration-200 motion-reduce:animate-none"
  >
    <ul>
      {menu.links.map((l) => (
        <li key={l.name}>
          <Link
            to={l.href}
            onClick={() => onClose()}
            data-testid={`dropdown-link-${l.href.replace(/\//g, '') || 'home'}`}
            className="block px-5 py-2.5 text-[15px] text-charcoal hover:text-soil hover:bg-cream2 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-jaggery"
          >
            {l.name}
          </Link>
        </li>
      ))}
    </ul>
  </div>
);

export const useMenuIntent = (openMenu, setOpenMenu) => {
  const openTimer = useRef(null);
  const closeTimer = useRef(null);

  useEffect(() => () => { clearTimeout(openTimer.current); clearTimeout(closeTimer.current); }, []);

  const enter = (key) => {
    clearTimeout(closeTimer.current);
    openTimer.current = setTimeout(() => setOpenMenu(key), 120);
  };
  const leave = () => {
    clearTimeout(openTimer.current);
    closeTimer.current = setTimeout(() => setOpenMenu(null), 200);
  };
  const cancelClose = () => clearTimeout(closeTimer.current);
  return { enter, leave, cancelClose };
};
