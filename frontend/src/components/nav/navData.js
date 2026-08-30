export const SHOP_MENU = {
  label: 'Shop',
  columns: [
    {
      heading: 'Grains & Millets',
      links: [
        { name: 'Millets (Siridhanya)', href: '/collections/millets' },
        { name: 'Millet Flours', href: '/collections/millet-flours' },
        { name: 'Idli & Upma Ravas', href: '/collections/idli-and-upma-ravas' },
        { name: 'Rices', href: '/collections/rices' },
        { name: 'Dals & Pulses', href: '/collections/dals-and-pulses' },
        { name: 'Dals', href: '/collections/dals' },
      ],
    },
    {
      heading: 'Pantry',
      links: [
        { name: 'Cold-Pressed Oils', href: '/collections/oils' },
        { name: 'Ghee', href: '/collections/ghee' },
        { name: 'Spices & Powders', href: '/collections/spices-and-powders' },
        { name: 'Nuts, Seeds & Spices', href: '/collections/nuts-seeds-and-spices' },
        { name: 'Pickles', href: '/collections/pickles' },
        { name: 'Honey', href: '/collections/honey' },
        { name: 'Jaggery & Sweeteners', href: '/collections/jaggery-and-sweeteners' },
      ],
    },
    {
      heading: 'Snacks & Sweets',
      links: [
        { name: 'Cookies', href: '/collections/cookies' },
        { name: 'Snacks & Bars', href: '/collections/snacks-and-bars' },
        { name: 'Sweets & Treats', href: '/collections/sweets-and-treats' },
        { name: 'Health Drinks', href: '/collections/health-drinks' },
        { name: 'Combo Packs', href: '/collections/combo-packs' },
      ],
    },
    {
      heading: 'Fresh & More',
      links: [
        { name: 'Fruits & Vegetables', href: '/collections/fruits-and-vegetables' },
        { name: 'Poultry & Eggs', href: '/collections/poultry-and-eggs' },
        { name: 'Processed Products', href: '/collections/processed-products' },
      ],
    },
    {
      heading: 'Shop by Benefit',
      benefit: true,
      links: [
        { name: 'Diabetic-friendly', href: '/collections/best-sellers?benefits=Diabetic%20Friendly', id: 'benefit-diabetic-friendly' },
        { name: 'High-protein', href: '/collections/best-sellers?benefits=High%20Protein', id: 'benefit-high-protein' },
        { name: 'Gluten-free', href: '/collections/best-sellers?benefits=Gluten-Free', id: 'benefit-gluten-free' },
      ],
    },
  ],
  promo: {
    image: 'https://static.prod-images.emergentagent.com/jobs/062af268-9cc9-4399-90a3-f4419563ade8/images/f138715b6d32de8bb9582a2a4bca448b05c9d6028b7b8fc67e1c9c3b9b6f8c59.jpeg',
    eyebrow: 'From the farms',
    title: 'Best sellers, ready to ship',
    href: '/collections/best-sellers',
    cta: 'Shop all products',
  },
};

export const LEARN_MENU = {
  label: 'Learn',
  links: [
    { name: 'Recipes', href: '/recipes' },
    { name: 'Health Benefits', href: '/health' },
    { name: 'Blog', href: '/blog' },
  ],
};

export const ABOUT_MENU = {
  label: 'About',
  links: [
    { name: 'Our Story', href: '/about' },
    { name: 'Social', href: '/social' },
    { name: 'Contact', href: '/contact' },
  ],
};

export const GRAIN_GUIDE = { label: 'Grain Guide', href: '/millets' };
