/** Stands in for the HTML a server sent: a header, an article, and two places for components */
const part = (parent: HTMLElement, tag: string, text: string, id = ''): HTMLElement => {
  const element = document.createElement(tag);
  element.textContent = text;
  if (id) element.id = id;
  parent.append(element);
  return element;
};

const header = part(document.body, 'header', '');
part(header, 'p', '', 'basket');
const article = part(document.body, 'article', '');
part(article, 'h1', 'Kitchen things');
part(article, 'p', 'A litre and a half of white enamel, with a blue rim.');
part(article, 'div', '', 'offer');

export const place = (id: string): HTMLElement => {
  const element = document.getElementById(id);
  if (!element) throw new Error(`The page has no #${id}`);
  return element;
};
