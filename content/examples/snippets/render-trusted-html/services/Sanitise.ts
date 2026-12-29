const ALLOWED = ['P', 'BR', 'H3', 'UL', 'OL', 'LI', 'BLOCKQUOTE', 'EM', 'STRONG', 'CODE', 'A'];
const DROPPED = ['SCRIPT', 'STYLE', 'TEMPLATE', 'IFRAME', 'OBJECT', 'NOSCRIPT', 'TITLE', 'TEXTAREA', 'SELECT'];
const PROTOCOLS = ['https:', 'http:', 'mailto:'];

const copy = (from: Node, to: Node): void => {
  for (const node of from.childNodes) {
    if (node instanceof Text) to.appendChild(document.createTextNode(node.data));
    if (!(node instanceof Element) || DROPPED.includes(node.tagName)) continue;
    // An element that is not on the list goes, and what it holds stays
    if (!ALLOWED.includes(node.tagName)) {
      copy(node, to);
      continue;
    }
    const element = document.createElement(node.tagName);
    if (element instanceof HTMLAnchorElement) {
      const { href } = node as HTMLAnchorElement;
      if (URL.canParse(href) && PROTOCOLS.includes(new URL(href).protocol)) element.href = href;
      element.rel = 'noopener nofollow';
    }
    copy(node, element);
    to.appendChild(element);
  }
};

/** Builds new elements from what a short list allows. Attributes are not copied, except the address of a link */
export const sanitise = (markup: string): DocumentFragment => {
  const clean = document.createDocumentFragment();
  copy(new DOMParser().parseFromString(markup, 'text/html').body, clean);
  return clean;
};
