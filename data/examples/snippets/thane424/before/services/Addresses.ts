const teas = ['Assam', 'Darjeeling', 'Gunpowder', 'Keemun', 'Lapsang souchong', 'Sencha'];

/** In place of `/api/teas?q=…`: an address that holds its own answer, so that the example needs no server */
export const searchAddress = (query: string): string => {
  const found = teas.filter((tea) => tea.toLowerCase().includes(query.toLowerCase()));
  return `data:application/json,${encodeURIComponent(JSON.stringify(found))}`;
};
