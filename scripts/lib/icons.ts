/**
 * The icons of the site, drawn on a grid of 16. The build makes a stylesheet of them, so that one costs a page its class
 * alone: `<i class="icon i-copy"></i>`. An icon says nothing of its own: the button it is in has a name.
 */
const PATHS: Record<string, string> = {
  search: 'M7 12A5 5 0 1 0 7 2a5 5 0 0 0 0 10Zm3.6-1.4L14 14',
  menu: 'M2 4h12M2 8h12M2 12h12',
  close: 'm3 3 10 10M13 3 3 13',
  copy: 'M5.5 5.5v-3h8v8h-3m-8-5h8v8h-8Z',
  check: 'm2.5 8.5 3.5 3.5 7.5-8',
  link: 'M6.5 9.5 9.5 6.5M7 4.5l1.6-1.6a3 3 0 0 1 4.4 4.3L11.4 8.8M9 11.5l-1.6 1.6a3 3 0 0 1-4.4-4.3L4.6 7.2',
  play: 'M4.5 2.5v11l9-5.5Z',
  reset: 'M3 8a5 5 0 1 0 1.6-3.7M3 2.5v3h3',
  open: 'M9 2.5h4.5V7M13.2 2.8 7.5 8.5M6 3.5H2.5v10h10V10',
  lock: 'M4 7.5h8v6H4Zm1.5 0V5a2.5 2.5 0 0 1 5 0v2.5',
  wrap: 'M2 4h12M2 8h9.5a2.5 2.5 0 0 1 0 5H8m0 0 1.8-1.8M8 13l1.8 1.8M2 12h3',
  sun: 'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm0-10v1.5M8 13.5V15M1 8h1.500M13.5 8H15M3 3l1.1 1.100M11.9 11.9 13 13M3 13l1.1-1.100M11.9 4.1 13 3',
  moon: 'M13.5 9.500A6 6 0 0 1 6.5 2.500a6 6 0 1 0 7 7Z',
  system: 'M1.5 2.500h13v8.500h-13ZM5.5 13.500h5M8 11v2.5',
  github:
    'M6 13.500c-3 .9-3-1.5-4.2-1.800M10 15v-2.200c0-.7.1-1-.3-1.4 1.9-.2 3.8-.9 3.8-4.1 0-.9-.3-1.6-.8-2.2.1-.3.3-1.1-.1-2.2 0 0-.7-.2-2.3.9a7.7 7.7 0 0 0-4.2 0C4.5 2.7 3.8 2.9 3.8 2.900c-.4 1.1-.2 1.9-.1 2.2-.5.6-.8 1.3-.8 2.2 0 3.2 1.9 3.9 3.7 4.1-.3.3-.4.7-.4 1.300V15',
  arrow: 'M2.5 8h11M9 3.5 13.5 8 9 12.5',
  files: 'M5.5 1.500h5l3 3v8h-8ZM5.5 4.500h-3v10h8v-2',
  grid: 'M2.5 2.500h4.500V7H2.500ZM9 2.500h4.500V7H9ZM2.5 9h4.500v4.500H2.500ZM9 9h4.500v4.500H9Z',
  settings:
    'M8 10.200a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.400ZM8 1.500v2M8 12.500v2M1.5 8h2M12.5 8h2M3.4 3.400l1.4 1.400M11.2 11.200l1.4 1.400M3.4 12.600l1.4-1.400M11.2 4.800l1.4-1.4',
  plus: 'M8 3v10M3 8h10',
  trash: 'M2.5 4.500h11M6 4.500v-2h4v2M4 4.500l.7 9h6.600l.7-9',
  edit: 'm10.5 2.5 3 3-8 8h-3v-3Z',
  download: 'M8 2v8.500M4.5 7.5 8 11l3.5-3.500M2.5 14h11',
  share:
    'M11.5 5.500a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM4.5 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM11.5 14.500a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM6.3 7.100l3.5-2.200M6.3 8.900l3.5 2.2',
  agent: 'M3 5.500h10v8H3ZM8 5.500v-3M6 9v1.500M10 9v1.500M1.5 8.500v2.500M14.5 8.500v2.5',
};

const image = (path: string): string =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='#000' stroke-width='1.4' stroke-linecap='round' stroke-linejoin='round'><path d='${path}'/></svg>`,
  )
    .replace(/%20/g, ' ')
    .replace(/%3D/g, '=')
    .replace(/%3A/g, ':')
    .replace(/%2F/g, '/')
    .replace(/%27/g, "'")}")`;

export const iconStyles = (): string =>
  `.icon{display:inline-block;flex:none;width:1em;height:1em;background:currentColor;mask:var(--icon) center/contain no-repeat;-webkit-mask:var(--icon) center/contain no-repeat;forced-color-adjust:none}\n${Object.entries(
    PATHS,
  )
    .map(([name, path]) => `.i-${name}{--icon:${image(path)}}`)
    .join('\n')}\n`;
