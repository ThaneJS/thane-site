export type Task = { id: number; text: string };

let tasks: Task[] = [
  { id: 1, text: 'Order printer paper' },
  { id: 2, text: 'Call the landlord' },
];

const answer = <T>(give: () => T): Promise<T> =>
  new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        resolve(give());
      } catch (error) {
        reject(error);
      }
    }, 500);
  });

export const loadTasks = (): Promise<Task[]> => answer(() => tasks);

export const addTask = (text: string): Promise<void> =>
  answer(() => {
    if (tasks.some((task) => task.text === text)) throw new Error(`“${text}” is on the list already.`);
    tasks = [...tasks, { id: tasks.length + 1, text }];
  });
