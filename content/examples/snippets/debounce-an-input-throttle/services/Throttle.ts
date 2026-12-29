/** Calls `run` at most once in `ms`, and ends with the latest value */
export const throttle = <T>(run: (value: T) => void, ms: number) => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let waiting: { value: T } | undefined;

  const call = (value: T): void => {
    if (timer) {
      waiting = { value };
      return;
    }
    run(value);
    timer = setTimeout(() => {
      timer = undefined;
      const last = waiting;
      waiting = undefined;
      if (last) call(last.value);
    }, ms);
  };

  return Object.assign(call, { cancel: () => clearTimeout(timer) });
};
