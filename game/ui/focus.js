import { state } from '../state.js?v=10';
// Keep keyboard focus in an open panel, then return it to the invoking button.
export function panelFocus(panel) {
  let previous;
  panel.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    const items = [...panel.querySelectorAll('button:not(:disabled), a[href], [tabindex="0"]')]
      .filter(el => el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden');
    if (!items.length) return;
    const first = items[0], last = items.at(-1);
    if (e.shiftKey && (document.activeElement === first || !panel.contains(document.activeElement))) {
      e.preventDefault(); last.focus();
    } else if (!e.shiftKey && (document.activeElement === last || !panel.contains(document.activeElement))) {
      e.preventDefault(); first.focus();
    }
  });
  return {
    open() { previous = document.activeElement; panel.querySelector('button')?.focus(); },
    close() { if (state.started) document.getElementById('game').focus(); else if (previous?.isConnected) previous.focus(); },
  };
}
