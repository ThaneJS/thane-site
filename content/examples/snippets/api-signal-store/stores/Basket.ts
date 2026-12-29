import { signal } from 'thane';

export const packets = signal(0);

export const addPacket = () => packets(packets() + 1);
