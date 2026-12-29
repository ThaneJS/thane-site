/** Stands for a socket: calls `each` once a second, until the function it returns is called */
export const follow = (train: string, each: (kilometre: number) => void): (() => void) => {
  console.log(`Opened ${train}`);
  let kilometre = 0;
  const timer = setInterval(() => each((kilometre += 2)), 1000);
  return () => {
    clearInterval(timer);
    console.log(`Closed ${train}`);
  };
};
