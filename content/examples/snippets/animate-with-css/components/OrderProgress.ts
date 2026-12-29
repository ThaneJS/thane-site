import { css, defineComponent, html, repeat, signal } from 'thane';

const steps = ['Ordered', 'Packed', 'On the van', 'Delivered'];

export const OrderProgress = defineComponent(() => {
  const step = signal(0);

  return {
    template: html`
      <h2>Order 1042 <span class="parcel" class:moving=${step() === 2}></span></h2>
      <div class="track"><div class="bar" style="scale: ${step() / (steps.length - 1)} 1"></div></div>
      <ol>
        ${repeat(steps, (name, index) => html`<li class:reached=${index <= step()}>${name}</li>`, {
          key: (name) => name,
        })}
      </ol>
      <button @click=${step((step() + 1) % steps.length)}>
        ${step() === steps.length - 1 ? 'Start again' : 'Next step'}
      </button>
    `,
    styles: css`
      .track {
        height: 8px;
        overflow: hidden;
        border-radius: 4px;
        background: var(--line);
      }
      .bar {
        height: 100%;
        background: var(--accent);
        transform-origin: left;
      }
      ol {
        display: flex;
        justify-content: space-between;
        margin: 8px 0 16px;
        padding: 0;
        list-style: none;
        color: var(--quiet);
      }
      li.reached {
        color: var(--ink);
        font-weight: 600;
      }
      .parcel {
        display: inline-block;
        width: 16px;
        height: 14px;
        margin-left: 6px;
        border-top: 4px solid #8a5a2b;
        border-radius: 2px;
        background: #c98d4e;
      }
      @media (prefers-reduced-motion: no-preference) {
        .bar {
          transition: scale 400ms ease-out;
        }
        li {
          transition: color 200ms 200ms;
        }
        .parcel.moving {
          animation: bump 500ms ease-in-out infinite alternate;
        }
      }
      @keyframes bump {
        to {
          translate: 10px -3px;
        }
      }
    `,
  };
});
