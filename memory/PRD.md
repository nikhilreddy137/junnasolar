# Shathabdhi Organics — PRD & Progress

## Original Problem Statement
Restore the Shathabdhi Organics website from GitHub (nikhilreddy137/shathabdhiorganics), fully functional, connected to the live Shopify store (c33fcd-d5.myshopify.com) for real products/images/checkout.

## Architecture
- Frontend: React (CRA) + Tailwind, custom Shadcn-style UI, framer-motion. `/app/frontend`
- Backend: FastAPI + MongoDB (Motor). `/app/backend/server.py`. All routes under `/api`.
- Shopify: Admin API sync (products → Mongo `products` collection, ~164 visible), Storefront API checkout. Tokens in `/app/backend/.env`.
- Analytics: POST `/api/analytics/events` → `analytics_events` collection.

## Implemented (history)
- 2026-06 (earlier session): Repo restored, Shopify sync, duplicate/broken-image cleanup (164 clean products), category thumbnails fixed, checkout wired.
- 2026-06 (this session): **Millet-first hero + Shop by Benefit (verified iteration_5.json, 100%)**: Home hero converted to per-slide copy (HERO_SLIDES in Home.jsx) — slide 1 is millet/longevity ("Eat like the people who live to 100"), slides rotate every 8s w/ keyed animations. Mega menu got a 5th "Shop by Benefit" column (Diabetic-friendly/High-protein/Gluten-free → /collections/best-sellers?benefits=<tag>). Backend: derive_benefits() in shopify_service.py tags products by rules at sync time; DB enriched (Diabetic 41, High Protein 16, Gluten-Free ~55). Grid is now grid-cols-6.
- 2026-06 (this session): **Bug fixes (user-reported, verified iteration_4.json)**: mega menu expanded to 4 columns covering ALL 21 categories (slugs match PATH_TO_CATEGORY in BestSellers.jsx); PassportSummary gated to categories Millets/Millet Flours/Idli & Upma Ravas (no more passports on muffins/snacks); inferFormat treats 'atta' as flour.
- 2026-06 (this session): **Header & Navigation Redesign (PRD)** — tested by testing agent: 100% pass (iteration_3.json).
  - 17-item nav collapsed to 4 top-level: Shop (mega menu: Grains & Millets / Pantry / Snacks & Sweets + promo tile → /collections/best-sellers), Grain Guide (/millets), Learn (Recipes, Health Benefits, Blog), About (Our Story, Social, Contact). Renames per PRD.
  - Files: components/Header.jsx (rewritten), components/nav/{navData.js, MegaMenu.jsx, InlineSearch.jsx, MobileDrawer.jsx}.
  - Desktop: 3-zone grid, hover-intent (120ms/200ms grace), Esc/outside/route-change close, single-open, sticky shrink 84→64px past 80px, reduced-motion respected, inline expanding search with live results dropdown (productAPI.search — NOTE: API returns data.results).
  - Mobile <1024: 60px header, drawer (full-screen <768 / 420px tablet) with pinned live search, single-open accordions, WhatsApp/social footer, focus trap, scroll lock, focus return. Mobile search icon opens old SearchOverlay.
  - A11y: skip-to-content → <main id="main"> in App.js, aria attrs, arrow-key panel nav, 44px targets, cart badge aria-label + 9+ cap. Footer: Social/Contact/Grain Guide/Recipes links added.
  - Skipped by user choice: "Our Farmers" page. Phase-3 (nav click analytics, bottom tab bar, shop-by-benefit column) not built.
- 2026-06 (this session): **Recipe-to-Cart (PRD P1)** — user-supplied PRD. Tested by testing agent (iteration_2.json): all green after 1 fix (ragi-dosa cumin flipped to optional, self-verified).
  - `src/data/recipes.js` REWRITTEN to new schema: 15 recipes, `items[]` with {label, qty, need(g/ml), match(regex→live SKU), pantry, essential:false=unchecked}. AI-generated dish photos (static.prod-images.emergentagent.com). Exports kept for finder/passports: getRecipesForGrain, getRecipeBySlug, formatIngredient, shoppableCount, timeLabel.
  - `src/lib/recipeCart.js`: resolveRecipe (regex→lowest-price SKU, pack parsing from size/name, pack rounding ≥1, batches for leftover framing), recipesForProduct.
  - `/recipes` index (filters: all/breakfast/lunch/dinner/sweet/under-15) + `/recipes/:slug` detail (hero, sticky Shop-this-recipe module, pantry-vs-Shathabdhi ingredients, method, related, Recipe JSON-LD).
  - ShopRecipeModule: checkbox rows (optional unchecked), pack steppers, running total, bulk add via CartContext, post-add inline state (View cart → 'open-cart-drawer' window event handled in Header; Keep browsing), OOS degradation with notify-me, mobile fixed bottom bar.
  - Entry points: Header 'Recipes' nav, homepage 'Cook with millets' strip (home-recipes-strip), product-page 'Cook with this' strip (CookWithThis), finder result + passport recipe cards link 'Full recipe & basket'.
  - Analytics per PRD: recipe_viewed, recipe_shop_module_viewed, recipe_item_toggled, recipe_add_to_cart, recipe_partial_add(unchecked|oos), product_recipe_strip_click, notify_request.
  - All 15 recipes verified to resolve fully against the live catalog (0 unavailable rows).
- 2026-06 (this session): **Find Your Millet + Grain Passport (PRD Phase 1)** — user-supplied PRD, mobile-first. Tested by testing agent: 100% pass (iteration_1.json).
  - Shared content layer (pre-existing in repo, now wired): `src/data/grains.js` (10 grains + BUNDLES), `src/data/recipes.js` (12 recipes), `src/lib/grainCatalog.js` (deterministic scoring, encode/decode answer codes), `src/lib/track.js`.
  - `/find-your-millet` (FindYourMillet.jsx): intro + 5 one-per-screen questions, progress, back preserves answers, Q3-Q5 skippable, Q5 multi-select, localStorage persistence (`finder_answers_v1`), ~900ms loading, navigates to result with answer code in URL.
  - `/find-your-millet/result?c=<code>` (FinderResult.jsx): answer chips + Edit answers, winner card (reason, qty, add to cart, passport link), max 2 results for first_time, runners-up, expandable recipe card, bundle card, Copy link / WhatsApp share / Start over. NO catalogue grid (PRD hard rule). Empty-result fallback → bundle.
  - `/millets` (Millets.jsx, pre-existing, now routed): 10 passport cards + filters.
  - `/millets/:slug` (GrainPassport.jsx): all 14 PRD sections, format chips → real SKUs, recipes accordions, JSON-LD Product+HowTo, CTA add-to-cart + finder link.
  - Entry points: home hero link, FinderBar on /collections pages, 'Grain Guide' header nav, mobile sticky bar Find button, empty-search link, PassportSummary block on millet PDPs.
  - Analytics events fired per PRD (finder_started/answered/skipped/completed/add_to_cart, passport_viewed/format_click/to_pdp etc.).
  - Skipped by user choice: email-my-result (WhatsApp/copy-link instead).

## Backlog / Roadmap
- P1 (Recipe-to-Cart fast follows): substitution suggestions between millets; "I already have this" persisted across sessions; serving-size scaler recalculating packs; recipe search.
- P1 (PRD Phase 2): /millets/compare side-by-side view; low-result-combination alerts dashboard; "quickest recipe for this grain" module.
- P2 (PRD Phase 3): Telugu/Hindi passports; restock alerts; WhatsApp finder entry.
- P2: Analytics dashboard (drop-off by question, result→cart conversion) — events already stored in Mongo.
- Note: passport pages are client-rendered (CRA); PRD asked for SSR for SEO — JSON-LD + meta implemented, true SSR would need framework change.

## Key notes for future agents
- Never overwrite .env files (live Shopify tokens).
- Product→grain mapping is regex-based (`grain.match` in grains.js); product tags inferred in grainCatalog.js (inferFormat/inferPrepBand/inferUseCases).
- Backend regression tests: /app/backend/tests/test_finder_and_analytics.py.
