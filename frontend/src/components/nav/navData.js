export const SHOP_MENU = {
  label: 'Shop',
  columns: [
    {
      heading: 'Grains & Millets',
      links: [
        { name: 'Millets (Siridhanya)', href: '/collections/millets' },
        { name: 'Rices', href: '/collections/rices' },
        { name: 'Flours', href: '/collections/millet-flours' },
        { name: 'Ravas', href: '/collections/idli-and-upma-ravas' },
      ],
    },
    {
      heading: 'Pantry',
      links: [
        { name: 'Cold-Pressed Oils', href: '/collections/oils' },
        { name: 'Spices', href: '/collections/nuts-seeds-and-spices' },
        { name: 'Pickles', href: '/collections/pickles' },
      ],
    },
    {
      heading: 'Snacks & Sweets',
      links: [
        { name: 'Cookies', href: '/collections/cookies' },
        { name: 'Snacks', href: '/collections/snacks-and-bars' },
        { name: 'Sweets', href: '/collections/sweets-and-treats' },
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
