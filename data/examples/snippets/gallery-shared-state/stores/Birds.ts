import { computed, signal } from 'thane';

const BIRDS = ['Curlew', 'Dunlin', 'Lapwing', 'Oystercatcher', 'Sandpiper', 'Turnstone'];

export const query = signal('');
export const found = computed(() => BIRDS.filter((bird) => bird.toLowerCase().includes(query().trim().toLowerCase())));
