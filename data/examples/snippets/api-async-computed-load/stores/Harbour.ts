import { computed, signal } from 'thane';
import { loadCrew, loadShip } from '../services/Api.js';

export const berth = signal(0);

export const ship = computed(async (signal) => loadShip(berth(), signal));

export const crew = computed(async (signal) => {
  const { crewId } = await ship.load();
  return loadCrew(crewId, signal);
});
