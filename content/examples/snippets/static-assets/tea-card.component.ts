import { css, defineComponent, html } from 'thane';

const styles = css`
  :host {
    background: url('/assets/paper.webp');
  }
`;

export const TeaCard = defineComponent<{ id: string; name: string }>(({ props }) => ({
  template: html`
    <img src="/assets/teas/${props.id}.webp" width="320" height="240" alt="A tin of ${props.name}" />
    <h3>${props.name}</h3>
    <a href="/assets/care-sheet.pdf" download>How to keep it</a>
  `,
  styles,
}));
