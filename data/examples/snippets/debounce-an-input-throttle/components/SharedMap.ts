import { css, defineComponent, html, onCleanup, signal } from 'thane';
import { throttle } from '../services/Throttle.js';

type Point = { x: number; y: number };

export const SharedMap = defineComponent(() => {
  const point = signal<Point>({ x: 40, y: 40 });
  const sent = signal<Point>({ x: 40, y: 40 });
  const moves = signal(0);
  const sends = signal(0);

  const send = throttle((to: Point) => {
    sent(to);
    sends(sends() + 1);
  }, 100);
  onCleanup(send.cancel);

  const move = (event: PointerEvent & { currentTarget: HTMLElement }) => {
    const box = event.currentTarget.getBoundingClientRect();
    const to = { x: Math.round(event.clientX - box.left), y: Math.round(event.clientY - box.top) };
    point(to);
    moves(moves() + 1);
    send(to);
  };

  return {
    template: html`
      <div class="map" @pointermove=${move}>
        <span style="left: ${point().x}px; top: ${point().y}px"></span>
      </div>
      <p>${moves()} moves, ${sends()} sent, the last one ${sent().x}, ${sent().y}</p>
    `,
    styles: css`
      .map {
        position: relative;
        height: 160px;
        margin-bottom: 12px;
        overflow: hidden;
        border: 1px solid var(--line);
        border-radius: 8px;
        background: var(--panel);
        touch-action: none;
      }
      span {
        position: absolute;
        width: 14px;
        height: 14px;
        margin: -7px;
        border-radius: 50%;
        background: var(--accent-text);
      }
    `,
  };
});
