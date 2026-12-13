// Internal: the stack of open modal <dialog>s, so toasts and announcements can
// reach the user while a modal is open. showModal() makes everything outside the
// top modal inert (no clicks, no keyboard, hidden from screen readers), so toasts
// and live regions render inside the top modal instead of <body>.
import { cls } from './prefix';
import type { Politeness } from '../hooks/useAnnouncer';

const stack: HTMLElement[] = [];
const listeners = new Set<() => void>();
const regions = new WeakMap<HTMLElement, Record<Politeness, HTMLElement>>();

const emit = () => listeners.forEach((fn) => fn());

function makeRegion(politeness: Politeness) {
  const el = document.createElement('div');
  el.className = cls('sr-only');
  el.setAttribute('role', politeness === 'assertive' ? 'alert' : 'status');
  el.setAttribute('aria-live', politeness);
  el.setAttribute('aria-atomic', 'true');
  el.setAttribute('data-os-announcer', politeness);
  return el;
}

/** Registers an open modal. Its live regions are added now, so later messages count as changes. */
export function pushModal(el: HTMLElement) {
  if (!regions.has(el)) {
    const polite = makeRegion('polite');
    const assertive = makeRegion('assertive');
    el.append(polite, assertive);
    regions.set(el, { polite, assertive });
  }
  stack.push(el);
  emit();
}

export function removeModal(el: HTMLElement) {
  const i = stack.lastIndexOf(el);
  if (i < 0) return;
  stack.splice(i, 1);
  const own = regions.get(el);
  if (own && !stack.includes(el)) {
    own.polite.remove();
    own.assertive.remove();
    regions.delete(el);
  }
  emit();
}

/** The topmost open modal, or null. */
export function topModal(): HTMLElement | null {
  return stack[stack.length - 1] ?? null;
}

export function subscribeModals(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

/** The live region inside the topmost open modal, or null when no modal is open. */
export function modalRegion(politeness: Politeness): HTMLElement | null {
  const top = topModal();
  return top ? (regions.get(top)?.[politeness] ?? null) : null;
}
