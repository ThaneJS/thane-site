import { mount, type Component } from 'thane';

/** Shows a component in a dialog of the browser's, until the dialog closes */
export const inDialog = <P extends object>(component: Component<P>, props: P): void => {
  const dialog = document.createElement('dialog');
  document.body.append(dialog);
  const handle = mount(component, { target: dialog, props });
  dialog.addEventListener('close', () => {
    handle.destroy();
    dialog.remove();
  });
  dialog.showModal();
};
