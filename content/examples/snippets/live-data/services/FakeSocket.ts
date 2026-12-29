const NAMES = ['Ines', 'Tomas', 'Wen', 'Farida'];

/**
 * Stands in for the browser's WebSocket, so that the example needs no server: the same constructor, `onopen`,
 * `onmessage`, `onclose` and `close()`. It sends a bid now and then, and drops the line after the sixth.
 */
export class FakeSocket {
  onopen: (() => void) | null = null;
  onmessage: ((event: { data: string }) => void) | null = null;
  onclose: (() => void) | null = null;
  #timer: ReturnType<typeof setTimeout>;
  #sent = 0;

  constructor(readonly url: string) {
    this.#timer = setTimeout(() => {
      this.onopen?.();
      this.#next();
    }, 500);
  }

  #next(): void {
    this.#timer = setTimeout(() => {
      if (this.#sent === 6) return this.close();
      const euros = 40 + Math.floor((Date.now() / 1000) % 1000);
      this.onmessage?.({ data: JSON.stringify({ id: Date.now(), by: NAMES[this.#sent++ % 4], euros }) });
      this.#next();
    }, 1200);
  }

  close(): void {
    clearTimeout(this.#timer);
    this.onclose?.();
  }
}
