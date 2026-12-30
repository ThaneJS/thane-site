import { defineComponent, html, repeat, type Component } from 'thane';

type Folder = { name: string; folders: Folder[] };

const FolderTree: Component<{ folder: Folder }> = defineComponent<{ folder: Folder }>(
  ({ props }) => html`
    ${props.folder.name}
    <ul>
      ${repeat(props.folder.folders, (inner) => html`<li>${FolderTree({ folder: inner })}</li>`, { key: 'name' })}
    </ul>
  `,
);

const photos: Folder = { name: 'Photos', folders: [{ name: 'Lisbon', folders: [{ name: 'Trams', folders: [] }] }] };

export const Photos = defineComponent(() => html`${FolderTree({ folder: photos })}`);
