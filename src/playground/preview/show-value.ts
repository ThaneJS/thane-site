/** A value as a line of a console: what an example or an app in the playground logs */
export const showValue = (value: unknown): string => {
  if (typeof value === 'string') return value;
  if (value instanceof Error) return `${value.name}: ${value.message}`;
  if (typeof value === 'function') return `function ${value.name || '(anonymous)'}`;
  if (value instanceof Map) return `Map ${showValue([...value])}`;
  if (value instanceof Set) return `Set ${showValue([...value])}`;
  if (typeof Element !== 'undefined' && value instanceof Element) return `<${value.localName}>`;
  try {
    return JSON.stringify(value) ?? String(value);
  } catch {
    return String(value);
  }
};
