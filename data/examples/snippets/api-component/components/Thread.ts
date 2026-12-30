import { defineComponent, html, repeat, type Component } from 'thane';

type Reply = { id: number; from: string; text: string; replies: Reply[] };

const Replies: Component<{ replies: Reply[] }> = defineComponent<{ replies: Reply[] }>(
  ({ props }) => html`
    <ul>
      ${repeat(
        props.replies,
        (reply) => html`<li><strong>${reply.from}:</strong> ${reply.text} ${Replies({ replies: reply.replies })}</li>`,
        { key: 'id' },
      )}
    </ul>
  `,
);

const thread: Reply[] = [
  {
    id: 1,
    from: 'Ines',
    text: 'Who has the key to the boathouse?',
    replies: [
      { id: 2, from: 'Tom', text: 'Under the third pot.', replies: [] },
      {
        id: 3,
        from: 'Ada',
        text: 'I moved it.',
        replies: [{ id: 4, from: 'Ines', text: 'Where to?', replies: [] }],
      },
    ],
  },
];

export const Thread = defineComponent(() => html`${Replies({ replies: thread })}`);
