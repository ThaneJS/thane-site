import { action, computed, defineComponent, html, repeat, signal, when } from 'thane';
import { addTask, loadTasks } from '../services/Api.js';

export const Tasks = defineComponent(() => {
  const draft = signal('');
  const tasks = computed(async () => loadTasks());

  const add = action(async (text: string) => {
    await addTask(text);
    draft('');
    tasks.reload();
  });

  return html`
    <form @submit.prevent=${add(draft())}>
      <label for="task">Task</label>
      <input id="task" required bind:value=${draft} /> <button disabled=${add.pending()}>Add</button>
    </form>
    ${when(add.error() ?? tasks.error(), (error) => html`<p role="alert">${error.message}</p>`)}
    <ul>
      ${repeat(tasks() ?? [], (task) => html`<li>${task.text}</li>`, { key: 'id' })}
    </ul>
  `;
});
