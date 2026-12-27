import { onCleanup } from 'thane';

/** Runs `job` every `ms`, for as long as the component or the effect run that called it is there */
export const every = (ms: number, job: () => void): void => {
  const timer = setInterval(job, ms);
  onCleanup(() => clearInterval(timer));
};
