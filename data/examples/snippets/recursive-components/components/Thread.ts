import { css, defineComponent, html, repeat, signal, when, type Component } from 'thane';

type Comment = { id: number; by: string; text: string; replies: Comment[] };

export const CommentView: Component<{ comment: Comment }> = defineComponent<{ comment: Comment }>(({ props }) => {
  const open = signal(true);
  const count = () => props.comment.replies.length;

  return {
    template: html`
      <p><strong>${props.comment.by}</strong><br />${props.comment.text}</p>
      ${when(
        count() > 0,
        html`
          <button class="quiet" aria-expanded=${open()} @click=${open(!open())}>
            <span aria-hidden="true">${open() ? '▾' : '▸'}</span> ${count()} ${count() === 1 ? 'reply' : 'replies'}
          </button>
          ${when(
            open(),
            html`
              <ul>
                ${repeat(props.comment.replies, (reply) => html`<li>${CommentView({ comment: reply })}</li>`, { key: 'id' })}
              </ul>
            `,
          )}
        `,
      )}
    `,
    styles: css`
      ul {
        margin: 8px 0 0;
        padding-left: 16px;
        border-left: 2px solid var(--line);
        list-style: none;
      }
    `,
  };
});

const reply = (id: number, by: string, text: string, replies: Comment[] = []): Comment => ({ id, by, text, replies });

const question = reply(1, 'Marit', 'Does anyone steep oolong twice?', [
  reply(2, 'Jonas', 'Four times. The second is the best one.', [reply(3, 'Marit', 'With the same water?')]),
  reply(4, 'Aiko', 'Yes, and twenty seconds longer each time.'),
]);

export const Thread = defineComponent(() => html`${CommentView({ comment: question })}`);
