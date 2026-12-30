export interface Tea {
  id: string;
  name: string;
  origin: string;
  /** Pence for a packet of 100 g */
  price: number;
  stock: number;
  about: string;
}

export const teas: Tea[] = [
  {
    id: 'assam',
    name: 'Assam',
    origin: 'India',
    price: 850,
    stock: 12,
    about: 'Strong and malty. It stands up to milk.',
  },
  {
    id: 'sencha',
    name: 'Sencha',
    origin: 'Japan',
    price: 1150,
    stock: 5,
    about: 'Light and grassy. Let the water cool to 75 °C first.',
  },
  {
    id: 'keemun',
    name: 'Keemun',
    origin: 'China',
    price: 1400,
    stock: 8,
    about: 'Soft and a little smoky. Try it without milk.',
  },
  {
    id: 'dong-ding',
    name: 'Dong Ding',
    origin: 'Taiwan',
    price: 1600,
    stock: 0,
    about: 'An oolong, half way between green and black, with a taste of roasted nuts.',
  },
  {
    id: 'dimbula',
    name: 'Dimbula',
    origin: 'Sri Lanka',
    price: 780,
    stock: 20,
    about: 'Bright, with a hint of lemon. Good over ice.',
  },
  {
    id: 'rooibos',
    name: 'Rooibos',
    origin: 'South Africa',
    price: 620,
    stock: 15,
    about: 'A red bush and not a tea at all. Sweet, and without caffeine.',
  },
];
