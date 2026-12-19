export const PROPERTIES_DATA = [
  {
    id: 'lunar-oasis',
    title: 'Lunar Oasis Villa',
    subtitle: 'New Way Of Living',
    location: '1874 Forest Haven Rd, Asheville',
    region: 'Arizona',
    city: 'Asheville',
    type: 'Villa',
    status: 'Buy',
    price: '$300,000',
    rawPrice: 300000,
    rentPrice: '$3,800 / mo',
    heroImage: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=2000&q=85',
    interiorImage: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80',
    description: 'This futuristic villa seamlessly blends into the desert environment, offering a modern, flowing space with panoramic desert views. Its innovative design makes it a perfect luxury getaway.',
    tagline: 'Discover extraordinary properties available for purchase or rent. Whether you\'re seeking a dream home or a unique investment, our curated listings offer the most exceptional homes worldwide.',
    specs: {
      area: '695m²',
      yard: '126m² yard',
      bedrooms: '3 bedrooms',
      baths: '2 baths',
      garage: '2 cars',
      builtYear: '2025'
    },
    likes: 4400,
    bookmarks: 157,
    architect: 'Zaha Atelier Lab',
    features: ['Curved Panoramic Glass', 'Smart Solar Facade', 'Infinity Dune Pool', 'Biophilic Atrium', 'Geothermal Climate']
  },
  {
    id: 'solarium-dune',
    title: 'Solarium Dune Residence',
    subtitle: 'Horizon Architecture',
    location: '4220 Canyon View Trail, Sedona',
    region: 'Sedona',
    city: 'Sedona',
    type: 'Mansion',
    status: 'Buy',
    price: '$580,000',
    rawPrice: 580000,
    rentPrice: '$6,200 / mo',
    heroImage: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=2000&q=85',
    interiorImage: 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1200&q=80',
    description: 'Sculpted into sandstone red rock cliffs, Solarium Dune combines cantilevered terraces with thermal-adaptive glass for supreme panoramic horizon living.',
    tagline: 'Experience pure architectural fluidity. An organic sanctuary sculpted into nature with zero carbon footprint and private heliport access.',
    specs: {
      area: '840m²',
      yard: '310m² yard',
      bedrooms: '4 bedrooms',
      baths: '4 baths',
      garage: '3 cars',
      builtYear: '2026'
    },
    likes: 6120,
    bookmarks: 289,
    architect: 'Foster & Kuma Associates',
    features: ['Sandstone Integration', 'Helipad Access', 'Subterranean Spa', 'Wine Vault', 'Smart Glass Automation']
  },
  {
    id: 'celestial-pavilion',
    title: 'Celestial Ridge Pavilion',
    subtitle: 'Pure Elevation',
    location: '908 Alpine Crest Ridge, Aspen',
    region: 'Aspen',
    city: 'Aspen',
    type: 'Penthouse',
    status: 'Rent',
    price: '$790,000',
    rawPrice: 790000,
    rentPrice: '$8,500 / mo',
    heroImage: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=2000&q=85',
    interiorImage: 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&q=80',
    description: 'A floating glass wonder set against snow-capped peaks. Heated aerogel glass skin and a 360-degree observatory lounge make this the premier mountain estate.',
    tagline: 'Where alpine majesty meets futuristic engineering. Unrivaled light, tranquility, and breathtaking summit vistas.',
    specs: {
      area: '720m²',
      yard: '180m² terrace',
      bedrooms: '5 bedrooms',
      baths: '4.5 baths',
      garage: '4 cars',
      builtYear: '2025'
    },
    likes: 8350,
    bookmarks: 412,
    architect: 'Studio Bjarke Horizon',
    features: ['Heated Observatory', 'Direct Ski-in / Ski-out', 'Private Oxygen Lounge', 'Infinity Heated Pool', 'Fire Vault']
  }
];

export const FILTER_OPTIONS = {
  locations: ['Arizona', 'Sedona', 'Asheville', 'Aspen', 'Malibu', 'Swiss Alps', 'Dubai'],
  propertyTypes: ['Villa', 'Mansion', 'Penthouse', 'Eco-Haven', 'Horizon Estate'],
  maxPrices: ['$300,000', '$500,000', '$750,000', '$1,000,000', '$2,500,000', 'No Limit']
};
