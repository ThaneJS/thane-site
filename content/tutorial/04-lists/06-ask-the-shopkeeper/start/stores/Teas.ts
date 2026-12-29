export interface Tea {
  id: string;
  name: string;
  about: string;
}

export const teas: Tea[] = [
  { id: 'assam', name: 'Assam', about: 'Strong and malty. It stands up to milk.' },
  { id: 'sencha', name: 'Sencha', about: 'Light and grassy. Let the water cool to 75 °C first.' },
  { id: 'keemun', name: 'Keemun', about: 'Soft and a little smoky. Try it without milk.' },
];
