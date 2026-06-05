export const MOCK_CUSTOMERS = [
  { id: 1, name: 'Kingfisher Breweries', country: 'India' },
  { id: 2, name: 'Tata Consumer Products', country: 'India' },
  { id: 3, name: 'Diageo UK', country: 'UK' },
  { id: 4, name: 'Anheuser-Busch', country: 'USA' },
  { id: 5, name: 'Heineken International', country: 'Netherlands' },
]

export const MOCK_ORDERS = {
  1: [
    { order_id: 'KF-2026-001', label: 'Kingfisher Strong 650ml' },
    { order_id: 'KF-2026-002', label: 'Kingfisher Premium 330ml' }
  ],
  2: [
    { order_id: 'TC-2026-001', label: 'Tata Tea Gold 250g' }
  ],
  3: [
    { order_id: 'DG-2026-001', label: 'Johnnie Walker Red Label' }
  ],
  4: [
    { order_id: 'AB-2026-001', label: 'Budweiser 500ml' }
  ],
  5: [
    { order_id: 'HK-2026-001', label: 'Heineken 330ml' }
  ],
}

export const MOCK_SUBSTRATES = [
  { id: 1,  name: 'CA Paper',               cost_per_sqm: 8  },
  { id: 2,  name: 'Mirror Coat Paper',       cost_per_sqm: 14 },
  { id: 3,  name: 'Metallise Paper',         cost_per_sqm: 21 },
  { id: 4,  name: 'Wet Strength Paper',      cost_per_sqm: 14 },
  { id: 5,  name: 'Metallise Wet Strength',  cost_per_sqm: 19 },
  { id: 6,  name: 'Metallise Sticker EW',    cost_per_sqm: 41 },
  { id: 7,  name: 'CA Sticker EW',           cost_per_sqm: 27 },
  { id: 8,  name: 'IML OP TREOFAN',          cost_per_sqm: 15 },
  { id: 9,  name: 'IML OP TOPPAN',           cost_per_sqm: 12 },
  { id: 10, name: 'IML TP TOPPAN',           cost_per_sqm: 15 },
  { id: 11, name: 'PP White (SMI)',           cost_per_sqm: 35 },
  { id: 12, name: 'PP Clear',                cost_per_sqm: 35 },
  { id: 13, name: 'PP Silver (Avery)',        cost_per_sqm: 35 },
  { id: 14, name: 'Clear on Clear',          cost_per_sqm: 51 },
  { id: 15, name: 'Cold Foil',               cost_per_sqm: 19 },
]

export const MOCK_CYLINDERS = [
  { id: 1,  teeth: 79,  paper_size: 420 },
  { id: 2,  teeth: 88,  paper_size: 405 },
  { id: 3,  teeth: 96,  paper_size: 395 },
  { id: 4,  teeth: 98,  paper_size: 387 },
  { id: 5,  teeth: 111, paper_size: 370 },
  { id: 6,  teeth: 117, paper_size: 360 },
  { id: 7,  teeth: 125, paper_size: 340 },
  { id: 8,  teeth: 130, paper_size: 310 },
  { id: 9,  teeth: 135, paper_size: 280 },
  { id: 10, teeth: 140, paper_size: 250 },
  { id: 11, teeth: 180, paper_size: 220 },
]

export const MOCK_ADDONS = [
  { id: 1, name: 'Hot Stamping Foil (Gold)',   type: 'foil',      cost_per_sqm: 12 },
  { id: 2, name: 'Hot Stamping Foil (Silver)', type: 'foil',      cost_per_sqm: 10 },
  { id: 3, name: 'Cold Foil Transfer',         type: 'foil',      cost_per_sqm: 8  },
  { id: 4, name: 'UV Spot Varnish',            type: 'varnish',   cost_per_sqm: 6  },
  { id: 5, name: 'Embossing',                  type: 'finishing', cost_per_sqm: 15 },
]