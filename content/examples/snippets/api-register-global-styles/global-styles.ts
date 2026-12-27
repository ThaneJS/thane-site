import { css } from 'thane';

export const tokens = css`
  :root {
    --chalk: #f4f1e6;
    --board: #22352d;
    --special: #ffd479;
  }
`;

export const page = css`
  body {
    min-height: 100vh;
    background: var(--board);
    color: var(--chalk);
    font-family: Georgia, serif;
  }
  h1 {
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }
`;
