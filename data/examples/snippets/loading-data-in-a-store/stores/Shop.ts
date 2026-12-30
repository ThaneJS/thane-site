import { computed } from 'thane';
import { loadShop } from '../services/Api.js';

/** Loaded when something first reads it, and kept for the whole visit */
export const shop = computed(async (signal) => loadShop(signal));
