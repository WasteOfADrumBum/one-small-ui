import { createIcon } from './Icon';

/** A struck-through robot head: automation off, an agent paused or disabled. */
export const BotOffIcon = createIcon(
  'BotOff',
  <>
    <rect x="4.5" y="8" width="15" height="11.5" rx="3" />
    <path d="M12 8V5.5" />
    <circle cx="12" cy="4.25" r="1.25" />
    <path d="M4.5 12.5H3v3h1.5M19.5 12.5H21v3h-1.5" />
    <path d="M9.5 12v1.5M14.5 12v1.5" />
    <path d="m3 3 18 18" />
  </>,
);
