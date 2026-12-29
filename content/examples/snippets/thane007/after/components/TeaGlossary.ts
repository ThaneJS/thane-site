import { defineComponent, html, repeat } from 'thane';

const teaTerms = [
  { term: 'Flush', meaning: 'A season in which new leaves are picked.' },
  { term: 'Liquor', meaning: 'The tea in the cup, as a taster calls it.' },
];

export const TeaGlossary = defineComponent(
  () => html`
    <dl class="terms">
      ${repeat(teaTerms, (entry) => html`<div><dt>${entry.term}</dt><dd>${entry.meaning}</dd></div>`, { key: 'term' })}
    </dl>
  `,
);
