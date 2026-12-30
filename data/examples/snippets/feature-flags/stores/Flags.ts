import { signal } from 'thane';

/** Every flag of the app, and what it is until the server has said */
export const flags = signal({ giftWrap: false, newTotals: false });
export type Flag = keyof ReturnType<typeof flags>;

export const setFlag = (name: Flag, on: boolean) => flags({ ...flags(), [name]: on });
