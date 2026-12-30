import { action, css, defineComponent, html, onCleanup, repeat, signal, when } from 'thane';
import { sendPhotos } from '../services/Api.js';

type Photo = { url: string; file: File };
const LARGEST = 5_000_000;

export const ParcelPhotos = defineComponent(() => {
  const photos = signal<Photo[]>([]);
  const refused = signal('');
  const over = signal(false);

  const add = (files: Iterable<File>) => {
    const all = [...files];
    const good = all.filter((file) => file.type.startsWith('image/') && file.size <= LARGEST);
    photos([...photos(), ...good.map((file) => ({ file, url: URL.createObjectURL(file) }))]);
    refused(all.length > good.length ? `${all.length - good.length} left out: pictures of up to 5 MB only.` : '');
  };
  const remove = (gone: Photo[]) => {
    for (const { url } of gone) URL.revokeObjectURL(url);
    photos(photos().filter((photo) => !gone.includes(photo)));
  };
  onCleanup(() => remove(photos()));

  const choose = (event: Event & { currentTarget: HTMLInputElement }) => {
    add(event.currentTarget.files ?? []);
    event.currentTarget.value = ''; // the same file can be chosen again
  };
  const drop = (event: DragEvent) => {
    over(false);
    add(event.dataTransfer?.files ?? []);
  };

  const send = action(async () => {
    const sent = photos();
    const form = new FormData();
    for (const { file } of sent) form.append('photo', file);
    await sendPhotos(form);
    remove(sent);
    refused('');
  });

  return {
    template: html`
      <div
        class="drop"
        class:over=${over()}
        @dragover.prevent=${over(true)}
        @dragleave=${over(false)}
        @drop.prevent=${drop}
      >
        <label for="photos">Photos of the damage</label>
        <input id="photos" type="file" accept="image/*" multiple @change=${choose} />
      </div>
      <ul>
        ${repeat(
          photos(),
          (photo) => html`
            <li>
              <img src=${photo.url} alt="" /> ${photo.file.name}
              <button class="quiet" aria-label="Remove ${photo.file.name}" @click=${remove([photo])}>Remove</button>
            </li>
          `,
          { key: 'url' },
        )}
      </ul>
      <button disabled=${photos().length === 0 || send.pending()} @click=${send()}>
        ${send.pending() ? 'Sending…' : `Send (${photos().length})`}
      </button>
      ${when(refused(), html`<p role="alert">${refused()}</p>`)}
      ${when(send.error(), (error) => html`<p role="alert">Not sent: ${error.message}</p>`)}
    `,
    styles: css`
      .drop {
        padding: 20px;
        border: 2px dashed var(--line);
        border-radius: 8px;
      }
      .over {
        border-color: var(--accent-text);
      }
      ul {
        margin: 12px 0;
        padding: 0;
        list-style: none;
      }
      li {
        display: flex;
        gap: 12px;
        align-items: center;
        margin-bottom: 8px;
      }
      img {
        width: 56px;
        height: 42px;
        border-radius: 4px;
        object-fit: cover;
      }
    `,
  };
});
