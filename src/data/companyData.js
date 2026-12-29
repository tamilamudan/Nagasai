export const siteInfo = {
  brandName: 'Nagasai Resources India Private Limited',
  shortName: 'Nagasai',
  tagline: "India's finest. Delivered worldwide.",
  subTagline: 'Two businesses. One global trade vision.',
  motto: 'GLOBAL TRADE. QUALITY. TRUST.',
  mission:
    "To take India's farm produce to international markets with world-class quality standards, premium packaging, competitive pricing and swift global logistics.",
  originLabel: 'EST. 2020 / SALEM, TAMIL NADU, INDIA',
  routes: [
    { path: '/', label: 'Home' },
    { path: '/about', label: 'About Us' },
    { path: '/business', label: 'Business' },
    { path: '/products', label: 'Products' },
    { path: '/global-trade', label: 'Global Trade' },
    { path: '/quality-logistics', label: 'Quality & Logistics' },
    { path: '/contact', label: 'Contact Us' },
  ],
};

export const entities = [
  {
    id: 'nagasai-exim-corp',
    name: 'Nagasai Exim Corp',
    role: 'The Established Business',
    established: '2020',
    location: 'Salem, Tamil Nadu, India',
    description:
      'Our main business, established in 2020, specialising in agricultural commodity imports and exports, trusted sourcing and reliable supply.',
    address:
      'No. 260/C-2, Raj Bhavan Apartment, Krishnammal Nagar, Fairlands, Salem - 636016, Tamil Nadu, India',
    phone: '+91 80566 77199',
    phones: ['+91 80566 77199'],
    email: 'info@nagasaieximcorp.com',
    website: 'https://www.nagasaieximcorp.com',
    websiteDisplay: 'www.nagasaieximcorp.com',
    logo: '/logos/nagasai-exim-logo.png',
    emblem: '/logos/nagasai-exim-emblem.png',
    registrations: {
      cin: '',
      gstin: '',
      iec: '',
      apeda: '',
      spicesBoard: '',
    },
  },
  {
    id: 'nagasai-resources',
    name: 'Nagasai Resources India Private Limited',
    role: 'The Private Limited Company',
    established: '2020',
    location: 'Salem, Tamil Nadu, India',
    description:
      'Our private limited company for international business operations, created to support the next phase of global trade and business expansion.',
    address:
      'Door No: T.S. No. 7/14, 7/15, 7/22, Padayappa Gardens, Phase IV, Hasthampatti, Salem - 636007, Tamil Nadu, India',
    phone: '+91 94431 43390',
    phones: ['+91 94431 43390', '+91 80566 77199'],
    email: 'nagasairesource@gmail.com',
    website: 'https://www.nagasairesources.com',
    websiteDisplay: 'www.nagasairesources.com',
    logo: '/logos/nagasai-resources-navbar.png',
    emblem: '/logos/nagasai-resources-emblem.png',
    registrations: {
      cin: '',
      gstin: '',
      iec: '',
      apeda: '',
      spicesBoard: '',
    },
  },
];

export const companyStats = [
  {
    id: 'established',
    value: '2020',
    label: 'Year Established',
    detail: 'Salem, Tamil Nadu, India',
  },
  {
    id: 'experience',
    value: '27 Years',
    label: "Founder's Industry Experience",
    detail: 'Production cycles, trade policy & market insight',
  },
  {
    id: 'containers',
    value: '900–1,000',
    label: 'Annual Container Handling',
    detail: 'Containers handled per year across global lanes',
  },
];

export const globalCommitmentPillars = [
  {
    id: 'quality-sourcing',
    title: 'Quality Sourcing',
    description:
      'Trusted procurement across India’s agricultural belts backed by a strong network of growers and processing units.',
  },
  {
    id: 'global-reach',
    title: 'Global Reach',
    description:
      'Connecting Indian agricultural produce with international export destinations and import sourcing partners.',
  },
  {
    id: 'reliable-logistics',
    title: 'Reliable Logistics',
    description:
      'Containerised and break-bulk shipping coordination with tailored packing and timely international dispatch.',
  },
  {
    id: 'customer-service',
    title: 'Customer Service',
    description:
      'Responsive communication, clear transactions, and supply solutions tailored to wholesalers, hotels, caterers, and supermarkets.',
  },
];

export const aboutContent = {
  eyebrow: 'ABOUT US',
  headline: 'Rooted in India. Built for the world.',
  lead: 'Established in 2020, Nagasai Exim Corp is an import and export company based in Salem, Tamil Nadu. We connect India’s agricultural produce with international markets through trusted sourcing, consistent quality and reliable distribution.',
  storyTitle: 'Our Story',
  storyParagraphs: [
    'Our founder’s expertise spans production cycles, stock availability, government policies, international trade notifications and market behaviour.',
    'This knowledge informs our sourcing decisions, helping us anticipate market shifts and serve customers with confidence.',
    'We serve wholesalers, hotels, caterers and supermarkets with tailored sourcing and dependable supply.',
  ],
  customerSegments: ['Wholesalers', 'Hotels', 'Caterers', 'Supermarkets'],
  images: {
    backdrop: '/images/about-salem-heartland.webp',
    burlapStory: '/images/commodities/rice-burlap-story.webp',
    leadership: '/images/about-leadership-bowls.webp',
    riceSpoon: '/images/commodities/rice-spoon.webp',
  },
};

export const productCategories = [
  {
    id: 'rice',
    name: 'Rice',
    subtitle:
      'A diverse range of Indian rice, sourced for the requirements of international wholesale, foodservice and retail markets.',
  },
  {
    id: 'spices',
    name: 'Spices',
    subtitle:
      'Bold by nature. Authentic Indian spices sourced directly from established growing regions for global buyers.',
  },
  {
    id: 'other-commodities',
    name: 'Other Commodities',
    subtitle:
      'A broad portfolio of essential agricultural commodities sourced and supplied to agreed buyer requirements.',
  },
];

export const products = [
  // Rice
  {
    id: '1121-basmati-steam-rice',
    name: '1121 Basmati Steam Rice',
    category: 'Rice',
    categoryId: 'rice',
    image: '/images/commodities/rice-basmati-1121.webp',
    description:
      'Long-grain Indian Basmati steam rice selected for international wholesale, hospitality, foodservice, and retail buyers.',
    grade: '',
    moisture: '',
    packing: '',
    minimumOrder: '',
    hsCode: '',
  },
  {
    id: 'white-rice-selection',
    name: 'White Rice Selection',
    category: 'Rice',
    categoryId: 'rice',
    image: '/images/commodities/rice-white-selection.webp',
    description:
      'Cleanly milled Indian white rice varieties sourced to meet diverse culinary and regional market preferences.',
    grade: '',
    moisture: '',
    packing: '',
    minimumOrder: '',
    hsCode: '',
  },
  {
    id: 'amber-rice-selection',
    name: 'Amber Rice Selection',
    category: 'Rice',
    categoryId: 'rice',
    image: '/images/commodities/rice-amber-selection.jpg',
    description:
      'Golden-amber parboiled and steamed rice selections prepared for consistent cooking performance across foodservice and retail.',
    grade: '',
    moisture: '',
    packing: '',
    minimumOrder: '',
    hsCode: '',
  },
  {
    id: 'golden-grain-selection',
    name: 'Golden Grain Selection',
    category: 'Rice',
    categoryId: 'rice',
    image: '/images/commodities/rice-golden-grain.jpg',
    description:
      'Rich golden grain rice offerings sourced from trusted Indian mills with packing tailored to buyer specifications.',
    grade: '',
    moisture: '',
    packing: '',
    minimumOrder: '',
    hsCode: '',
  },
  {
    id: 'white-grain-selection',
    name: 'White Grain Selection',
    category: 'Rice',
    categoryId: 'rice',
    image: '/images/commodities/rice-white-grain.webp',
    description:
      'Uniform white grain rice supplied for daily consumer retail, catering, and international distribution channels.',
    grade: '',
    moisture: '',
    packing: '',
    minimumOrder: '',
    hsCode: '',
  },

  // Spices
  {
    id: 'turmeric',
    name: 'Turmeric',
    category: 'Spices',
    categoryId: 'spices',
    image: '/images/commodities/turmeric.jpg',
    description:
      'Aromatic Indian turmeric sourced from established growing belts and inspected prior to international shipment.',
    grade: '',
    moisture: '',
    packing: '',
    minimumOrder: '',
    hsCode: '',
  },
  {
    id: 'dried-red-chillies',
    name: 'Dried Red Chillies',
    category: 'Spices',
    categoryId: 'spices',
    image: '/images/commodities/dried-red-chillies.webp',
    description:
      'Sun-dried whole Indian red chillies selected for vibrant colour and authentic heat for global food markets.',
    grade: '',
    moisture: '',
    packing: '',
    minimumOrder: '',
    hsCode: '',
  },

  // Other Commodities
  {
    id: 'sugar',
    name: 'Sugar',
    category: 'Other Commodities',
    categoryId: 'other-commodities',
    image: '/images/commodities/sugar.jpg',
    description:
      'Refined and raw agricultural sugar supplied through reliable sourcing and containerised export logistics.',
    grade: '',
    moisture: '',
    packing: '',
    minimumOrder: '',
    hsCode: '',
  },
  {
    id: 'pulses',
    name: 'Pulses',
    category: 'Other Commodities',
    categoryId: 'other-commodities',
    image: '/images/commodities/pulses.jpg',
    description:
      'Dried legumes and pulses traded across both Indian export markets and international import sourcing corridors.',
    grade: '',
    moisture: '',
    packing: '',
    minimumOrder: '',
    hsCode: '',
  },
  {
    id: 'vegetables',
    name: 'Vegetables',
    category: 'Other Commodities',
    categoryId: 'other-commodities',
    image: '/images/commodities/vegetables.jpg',
    description:
      'Fresh farm vegetables sourced from Indian agricultural regions with careful handling for international distribution.',
    grade: '',
    moisture: '',
    packing: '',
    minimumOrder: '',
    hsCode: '',
  },
  {
    id: 'onions',
    name: 'Onions',
    category: 'Other Commodities',
    categoryId: 'other-commodities',
    image: '/images/commodities/onions.jpg',
    description:
      'Farm-sourced Indian onions graded and packed for export to regional wholesale and retail destinations.',
    grade: '',
    moisture: '',
    packing: '',
    minimumOrder: '',
    hsCode: '',
  },
  {
    id: 'fruits',
    name: 'Fruits',
    category: 'Other Commodities',
    categoryId: 'other-commodities',
    image: '/images/commodities/fruits.jpg',
    description:
      'Seasonal Indian fruits sourced from trusted growers and prepared for timely cross-border trade.',
    grade: '',
    moisture: '',
    packing: '',
    minimumOrder: '',
    hsCode: '',
  },
  {
    id: 'grains',
    name: 'Grains',
    category: 'Other Commodities',
    categoryId: 'other-commodities',
    image: '/images/commodities/grains.webp',
    description:
      'Selected cereal and food grains sourced through verified agricultural networks for international trade.',
    grade: '',
    moisture: '',
    packing: '',
    minimumOrder: '',
    hsCode: '',
  },
  {
    id: 'oilseeds',
    name: 'Oilseeds',
    category: 'Other Commodities',
    categoryId: 'other-commodities',
    image: '/images/commodities/oilseeds.jpg',
    description:
      'Indian oilseeds procured from established producing regions and shipped to agreed buyer specifications.',
    grade: '',
    moisture: '',
    packing: '',
    minimumOrder: '',
    hsCode: '',
  },
];

export const productDisclaimer =
  'Product photographs are representative; specifications and packing options are agreed to buyer requirements.';

export const globalTradeData = {
  eyebrow: 'INTERNATIONAL TRADE',
  headline: 'Across borders. Closer to markets.',
  summary:
    'A trusted network of producing regions and destination markets enables us to connect demand with supply across continents.',
  illustrativeNote: 'Map highlights selected markets; markers are illustrative.',
  origin: {
    id: 'salem-india',
    name: 'Salem, Tamil Nadu, India',
    shortName: 'Salem (Origin Hub)',
    lat: 11.6643,
    lng: 78.146,
    role: 'Origin & Operations Hub',
  },
  exportMarkets: [
    {
      id: 'mauritius',
      name: 'Mauritius',
      lat: -20.3484,
      lng: 57.5522,
      type: 'export',
      focus: 'Indian agro commodities',
      image: '/images/markets/mauritius.jpg',
    },
    {
      id: 'malaysia',
      name: 'Malaysia',
      lat: 4.2105,
      lng: 101.9758,
      type: 'export',
      focus: 'Indian agro commodities',
      image: '/images/markets/malaysia.jpg',
    },
    {
      id: 'singapore',
      name: 'Singapore',
      lat: 1.3521,
      lng: 103.8198,
      type: 'export',
      focus: 'Indian agro commodities',
      image: '/images/markets/singapore.webp',
    },
    {
      id: 'sri-lanka-export',
      name: 'Sri Lanka',
      lat: 7.8731,
      lng: 80.7718,
      type: 'export',
      focus: 'Indian agro commodities',
      image: '/images/markets/sri-lanka-export.webp',
    },
    {
      id: 'vietnam',
      name: 'Vietnam',
      lat: 14.0583,
      lng: 108.2772,
      type: 'export',
      focus: 'Indian agro commodities',
      image: '/images/markets/vietnam.jpg',
    },
    {
      id: 'dubai-uae',
      name: 'Dubai (UAE)',
      lat: 25.2048,
      lng: 55.2708,
      type: 'export',
      focus: 'Indian agro commodities',
      image: '/images/markets/dubai-uae.webp',
    },
  ],
  importSourcing: [
    {
      id: 'madagascar',
      name: 'Madagascar',
      lat: -18.7669,
      lng: 46.8691,
      type: 'import',
      focus: 'Pulses and spices',
      image: '/images/markets/madagascar.webp',
    },
    {
      id: 'canada',
      name: 'Canada',
      lat: 56.1304,
      lng: -106.3468,
      type: 'import',
      focus: 'Pulses and spices',
      image: '/images/markets/canada.webp',
    },
    {
      id: 'myanmar',
      name: 'Myanmar',
      lat: 21.9162,
      lng: 95.956,
      type: 'import',
      focus: 'Pulses and spices',
      image: '/images/markets/myanmar.jpg',
    },
    {
      id: 'sri-lanka-import',
      name: 'Sri Lanka',
      lat: 7.8731,
      lng: 80.7718,
      type: 'import',
      focus: 'Pulses and spices',
      image: '/images/markets/sri-lanka-import.jpg',
    },
    {
      id: 'other-african-markets',
      name: 'Other African Markets',
      lat: 2.0,
      lng: 21.0,
      type: 'import',
      focus: 'Pulses and spices',
      image: '/images/markets/other-african-markets.jpg',
    },
  ],
};

export const qualityLogisticsData = {
  shippingEyebrow: 'SHIPPING CAPABILITY',
  shippingHeadline: 'Scale with certainty.',
  shippingSummary:
    'Efficient logistics, flexible packing and dependable documentation support, from sourcing to shipment.',
  annualContainerHandling: {
    value: '900–1,000',
    label: 'Annual Container Handling',
    unit: 'containers handled per year',
  },
  shippingCapabilities: [
    {
      id: 'containerised-shipments',
      title: 'Containerised Shipments',
      description:
        'Structured ocean freight coordination for containerised agricultural exports and imports across international trade lanes.',
      image: '/images/logistics/container-ship.webp',
    },
    {
      id: 'break-bulk-capability',
      title: 'Break-Bulk Capability',
      description:
        'Dedicated break-bulk cargo capability for larger agricultural consignments and tailored maritime schedules.',
      image: '/images/logistics/break-bulk-cargo.webp',
    },
    {
      id: 'tailored-packing',
      title: 'Tailored Packing',
      description: 'Packing options designed around product and buyer requirements.',
      image: null,
    },
    {
      id: 'trade-support',
      title: 'Trade Support',
      description:
        'Flexible payment solutions, timely dispatch and professional documentation.',
      image: null,
    },
  ],
  commitmentEyebrow: 'OUR COMMITMENT',
  commitmentHeadline: 'Quality, at every step.',
  commitmentSummary:
    'A meticulous approach to sourcing, inspection and trade underpins our commitment to consistent quality and long-term partnerships.',
  qualityCommitments: [
    {
      id: 'quality-assurance',
      title: 'Quality Assurance',
      description: 'Expert inspections and quality checks before shipment.',
    },
    {
      id: 'trusted-suppliers',
      title: 'Trusted Suppliers',
      description: 'A strong network of growers and processing units.',
    },
    {
      id: 'competitive-pricing',
      title: 'Competitive Pricing',
      description: 'Value without compromising agreed quality.',
    },
    {
      id: 'transparency',
      title: 'Transparency',
      description: 'Clear transactions, compliance and responsive service.',
    },
    {
      id: 'efficient-logistics',
      title: 'Efficient Logistics',
      description: 'Reliable shipping and timely distribution.',
    },
    {
      id: 'tailored-sourcing',
      title: 'Tailored Sourcing',
      description: 'Solutions built around individual customer needs.',
    },
  ],
  foodSafetyStandards: [
    { id: 'haccp', name: 'HACCP', detail: 'Hazard Analysis Critical Control Point', certificateNumber: '' },
    { id: 'iso-22000', name: 'ISO 22000', detail: 'Food Safety Management System', certificateNumber: '' },
    { id: 'fssc', name: 'FSSC 22000', detail: 'Food Safety System Certification', certificateNumber: '' },
    { id: 'fssai', name: 'FSSAI', detail: 'Food Safety and Standards Authority of India', certificateNumber: '' },
    { id: 'gmp-tuv', name: 'GMP (TUV certification)', detail: 'Good Manufacturing Practice', certificateNumber: '' },
  ],
  standardsNote: 'Certifications and standards listed in the company profile.',
};
