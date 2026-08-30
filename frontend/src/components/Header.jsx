import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, Search, ShoppingCart } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import CartDrawer from './CartDrawer';
import SearchOverlay from './SearchOverlay';
import { SHOP_MENU, LEARN_MENU, ABOUT_MENU, GRAIN_GUIDE } from './nav/navData';
import { MegaPanel, Dropdown, useMenuIntent } from './nav/MegaMenu';
import { InlineSearch } from './nav/InlineSearch';
import { MobileDrawer } from './nav/MobileDrawer';

const MenuTrigger = ({ menuKey, label, controls, openMenu, setOpenMenu, triggerRefs, onKeyDown }) => (
  <button
    ref={(el) => { triggerRefs.current[menuKey] = el; }}
    type="button"
    data-testid={`nav-${menuKey}-trigger`}
    aria-expanded={openMenu === menuKey}
    aria-haspopup="true"
    aria-controls={controls}
    onClick={() => setOpenMenu(openMenu === menuKey ? null : menuKey)}
    onKeyDown={onKeyDown}
    className={`inline-flex items-center gap-1.5 text-base py-2 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-jaggery ${openMenu === menuKey ? 'text-soil' : 'text-charcoal hover:text-soil'}`}
  >
    {label}
    <ChevronDown className={`w-3 h-3 transition-transform duration-200 motion-reduce:transition-none ${openMenu === menuKey ? 'rotate-180' : ''}`} />
  </button>
);

const Header = () => {
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const { cartItemCount } = useCart();

  const headerRef = useRef(null);
  const hamburgerRef = useRef(null);
  const shopPanelRef = useRef(null);
  const learnPanelRef = useRef(null);
  const aboutPanelRef = useRef(null);
  const triggerRefs = useRef({});

  const { enter, leave, cancelClose } = useMenuIntent(openMenu, setOpenMenu);

  useEffect(() => {
    const open = () => setCartOpen(true);
    window.addEventListener('open-cart-drawer', open);
    return () => window.removeEventListener('open-cart-drawer', open);
  }, []);

  // Sticky shrink past 80px
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close menus on route change
  useEffect(() => { setOpenMenu(null); }, [location.pathname]);

  // Close on outside click
  useEffect(() => {
    if (!openMenu) return undefined;
    const onDown = (e) => { if (headerRef.current && !headerRef.current.contains(e.target)) setOpenMenu(null); };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [openMenu]);

  const closeMenu = (refocus = false) => {
    if (refocus && openMenu) triggerRefs.current[openMenu]?.focus();
    setOpenMenu(null);
  };

  const panelRefFor = { shop: shopPanelRef, learn: learnPanelRef, about: aboutPanelRef };

  const triggerKeyDown = (key) => (e) => {
    if (e.key === 'Escape') closeMenu(true);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (openMenu !== key) setOpenMenu(key);
      setTimeout(() => panelRefFor[key].current?.querySelector('a')?.focus(), 50);
    }
  };

  const MenuTriggerProps = { openMenu, setOpenMenu, triggerRefs };

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-[100] focus:bg-charcoal focus:text-cream focus:px-5 focus:py-3 focus:rounded-full focus:text-sm"
        data-testid="skip-to-content"
      >
        Skip to content
      </a>

      {/* Announcement bar */}
      <div className="bg-soil text-cream text-center py-2 px-4 text-xs tracking-[0.02em]" style={{ paddingTop: 'max(0.5rem, env(safe-area-inset-top))' }} data-testid="announcement-bar">
        Trusted by <span className="text-gold font-semibold">20,000+ families</span> · Stocked in <span className="text-gold font-semibold">700+ stores</span> across India
      </div>

      <header
        ref={headerRef}
        className={`bg-cream/90 backdrop-blur-xl border-b border-soil/10 sticky top-0 z-50 transition-shadow duration-200 motion-reduce:transition-none ${scrolled ? 'shadow-[0_4px_16px_rgba(62,42,30,0.08)]' : ''}`}
      >
        <div className="max-w-[1440px] mx-auto px-4 lg:px-8 xl:px-12">
          {/* ---------- Desktop (≥1024px) ---------- */}
          <div className={`hidden lg:grid grid-cols-[1fr_auto_1fr] items-center transition-all duration-200 ease-out motion-reduce:transition-none ${scrolled ? 'h-16' : 'h-[84px]'}`}>
            <Link to="/" data-testid="header-logo" className="group justify-self-start mr-14 transition-transform duration-300 motion-reduce:transition-none hover:scale-[1.02]">
              <span className={`block font-light text-charcoal tracking-widest leading-tight transition-all duration-200 group-hover:text-jaggery ${scrolled ? 'text-lg' : 'text-xl'}`} style={{ fontFamily: 'Instrument Serif, serif' }}>
                SHATHABDHI
                <br />
                <span className="text-[10px] tracking-[0.3em] text-ink group-hover:text-jaggery transition-colors">ORGANICS</span>
              </span>
            </Link>

            <nav aria-label="Main" className="flex items-center gap-6 xl:gap-8">
              <div
                className="relative"
                onMouseEnter={() => enter('shop')}
                onMouseLeave={leave}
              >
                <MenuTrigger menuKey="shop" label="Shop" controls="mega-menu-shop" onKeyDown={triggerKeyDown('shop')} {...MenuTriggerProps} />
              </div>

              <Link
                to={GRAIN_GUIDE.href}
                data-testid="nav-grain-guide"
                className="text-base text-charcoal hover:text-soil py-2 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-jaggery"
              >
                {GRAIN_GUIDE.label}
              </Link>

              <div className="relative" onMouseEnter={() => enter('learn')} onMouseLeave={leave}>
                <MenuTrigger menuKey="learn" label="Learn" controls="dropdown-learn-panel" onKeyDown={triggerKeyDown('learn')} {...MenuTriggerProps} />
                {openMenu === 'learn' && (
                  <div onMouseEnter={cancelClose} onMouseLeave={leave}>
                    <Dropdown menu={LEARN_MENU} id="dropdown-learn-panel" onClose={closeMenu} panelRef={learnPanelRef} />
                  </div>
                )}
              </div>

              <div className="relative" onMouseEnter={() => enter('about')} onMouseLeave={leave}>
                <MenuTrigger menuKey="about" label="About" controls="dropdown-about-panel" onKeyDown={triggerKeyDown('about')} {...MenuTriggerProps} />
                {openMenu === 'about' && (
                  <div onMouseEnter={cancelClose} onMouseLeave={leave}>
                    <Dropdown menu={ABOUT_MENU} id="dropdown-about-panel" onClose={closeMenu} panelRef={aboutPanelRef} />
                  </div>
                )}
              </div>
            </nav>

            <div className="justify-self-end flex items-center gap-1">
              <InlineSearch pathname={location.pathname} />
              <button
                type="button"
                onClick={() => setCartOpen(true)}
                data-testid="header-cart-btn"
                aria-label={`Cart, ${cartItemCount} item${cartItemCount === 1 ? '' : 's'}`}
                className="relative flex items-center justify-center w-11 h-11 rounded-full hover:bg-cream2 active:scale-95 transition-all duration-200 motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-jaggery"
              >
                <ShoppingCart className="w-4 h-4 text-charcoal" />
                {cartItemCount > 0 && (
                  <span data-testid="header-cart-count" aria-hidden="true" className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-0.5 bg-jaggery text-white text-[10px] font-semibold rounded-full flex items-center justify-center shadow-sm">
                    {cartItemCount > 9 ? '9+' : cartItemCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* ---------- Mobile / tablet (<1024px) ---------- */}
          <div className="lg:hidden grid grid-cols-[1fr_auto_1fr] items-center h-[60px]">
            <button
              ref={hamburgerRef}
              type="button"
              data-testid="mobile-menu-btn"
              aria-label="Open navigation menu"
              aria-expanded={drawerOpen}
              aria-haspopup="true"
              onClick={() => setDrawerOpen(true)}
              className="justify-self-start flex items-center justify-center w-11 h-11 -ml-2 rounded-full hover:bg-cream2 active:scale-95 transition-all motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-jaggery"
            >
              <Menu className="w-6 h-6 text-charcoal" />
            </button>

            <Link to="/" data-testid="header-logo-mobile" className="justify-self-center text-center">
              <span className="block text-base font-light text-charcoal tracking-widest leading-tight" style={{ fontFamily: 'Instrument Serif, serif' }}>
                SHATHABDHI
                <br />
                <span className="hidden min-[375px]:inline text-[9px] tracking-[0.3em] text-ink">ORGANICS</span>
              </span>
            </Link>

            <div className="justify-self-end flex items-center gap-1 min-[375px]:gap-2">
              <button
                type="button"
                data-testid="mobile-search-btn"
                onClick={() => setMobileSearchOpen(true)}
                aria-label="Search"
                className="flex items-center justify-center w-11 h-11 rounded-full hover:bg-cream2 active:scale-95 transition-all motion-reduce:transition-none"
              >
                <Search className="w-[18px] h-[18px] text-charcoal" />
              </button>
              <button
                type="button"
                onClick={() => setCartOpen(true)}
                data-testid="mobile-cart-btn"
                aria-label={`Cart, ${cartItemCount} item${cartItemCount === 1 ? '' : 's'}`}
                className="relative flex items-center justify-center w-11 h-11 rounded-full hover:bg-cream2 active:scale-95 transition-all motion-reduce:transition-none"
              >
                <ShoppingCart className="w-[18px] h-[18px] text-charcoal" />
                {cartItemCount > 0 && (
                  <span aria-hidden="true" className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-0.5 bg-jaggery text-white text-[10px] font-semibold rounded-full flex items-center justify-center shadow-sm">
                    {cartItemCount > 9 ? '9+' : cartItemCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mega menu panel — full width of header */}
        {openMenu === 'shop' && (
          <div className="hidden lg:block" onMouseEnter={cancelClose} onMouseLeave={leave}>
            <MegaPanel menu={SHOP_MENU} onClose={closeMenu} panelRef={shopPanelRef} />
          </div>
        )}
      </header>

      <MobileDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} returnFocusRef={hamburgerRef} />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
      {mobileSearchOpen && <SearchOverlay onClose={() => setMobileSearchOpen(false)} />}
    </>
  );
};

export default Header;
