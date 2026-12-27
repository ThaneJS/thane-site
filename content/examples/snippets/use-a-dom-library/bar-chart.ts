/** Stands in for a chart library: it is given an element, draws into it, and knows nothing of Thane */
export const createBarChart = (element: HTMLElement) => {
  const canvas = element.appendChild(document.createElement('canvas'));
  canvas.style.cssText = 'display: block; width: 100%; height: 140px;';
  let shown: number[] = [];

  const draw = (values: number[]) => {
    shown = values;
    const context = canvas.getContext('2d')!;
    canvas.width = canvas.clientWidth * devicePixelRatio;
    canvas.height = canvas.clientHeight * devicePixelRatio;
    context.fillStyle = getComputedStyle(canvas).getPropertyValue('--accent') || 'royalblue';
    const step = canvas.width / values.length;
    values.forEach((value, index) => {
      const height = (value / Math.max(...values)) * canvas.height;
      context.fillRect(index * step, canvas.height - height, step * 0.8, height);
    });
  };

  const resized = new ResizeObserver(() => draw(shown));
  resized.observe(element);
  return {
    draw,
    destroy: () => {
      resized.disconnect();
      canvas.remove();
    },
  };
};
