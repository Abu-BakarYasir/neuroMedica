/** 18 x 18 line icons, stored as inner SVG markup so React and the demo player share them. */
export const ICONS = {
  xray: `<rect x="3" y="2.5" width="12" height="13" rx="2"/><path d="M9 5v8M7.5 6.500C5.5 7 5.3 10 5.5 12M10.5 6.500c2 .5 2.2 3.5 2 5.5"/>`,
  ecg: `<path d="M1.5 9.500h3.500l2-6 3.5 11 2-5h4"/>`,
  book: `<path d="M9 4.500C7 3 4.5 2.800 2 3v11c2.5-.2 5 0 7 1.5 2-1.5 4.5-1.700 7-1.500V3c-2.5-.2-5 0-7 1.500zM9 4.500v11"/>`,
  doc: `<path d="M4 2h7l3.5 3.500V16H4zM11 2v3.500h3.500M6.5 9h5M6.5 12h5"/>`,
  find: `<circle cx="8" cy="8" r="5"/><path d="M12 12l4 4"/>`,
  users: `<circle cx="7" cy="6" r="3"/><path d="M1.5 15.500c.5-3.5 2.5-5 5.5-5s5 1.5 5.5 5M12 3.500a3 3 0 0 1 0 5M14 11c1.5.6 2.3 2 2.5 4.5"/>`,
  home: `<path d="M2.5 8L9 2.5 15.5 8v7.500h-13z"/>`,
  down: `<path d="M3 6.500l6 6 6-6"/>`,
  ok: `<path d="M3.5 9.500l3.5 3.5 7.5-8"/>`,
  prev: `<path d="M11 3.500L5.5 9l5.5 5.5"/>`,
  next: `<path d="M7 3.500L12.5 9 7 14.5"/>`,
  pause: `<path d="M6.5 4v10M11.5 4v10"/>`,
  play: `<path d="M6 3.500l8 5.5-8 5.500z"/>`,
  menu: `<path d="M2 6h14M2 12h14"/>`,
  x: `<path d="M4 4l10 10M14 4L4 14"/>`,
  rx: `<path d="M5 15.500V3h4.500a3 3 0 0 1 0 6H5M9 9l6 7M15 10.500l-5.5 5.5"/>`,
  shield: `<path d="M9 2l6 2.500v4.500c0 3.500-2.500 6-6 7-3.500-1-6-3.500-6-7V4.500z"/><path d="M6.300 9l2 2 3.500-4"/>`,
  arrow: `<path d="M3 9h12M10.500 4.500L15 9l-4.500 4.500"/>`,
  eye: `<path d="M1.500 9S4 4 9 4s7.500 5 7.500 5-2.500 5-7.500 5S1.500 9 1.500 9z"/><circle cx="9" cy="9" r="2"/>`,
  chat: `<path d="M3 3.500h12v9H8l-3.500 3v-3H3z"/>`,
  cog: `<path d="M3 5h7M14 5h1M3 13h1M8 13h7"/><circle cx="12" cy="5" r="2"/><circle cx="6" cy="13" r="2"/>`,
} as const;

export type IconName = keyof typeof ICONS;
