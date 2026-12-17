/** Tiny DOM helpers for the menu layer that sits above the canvas. */
export const root = (): HTMLElement => document.getElementById('ui')!;
export function h(html: string): HTMLElement { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstElementChild as HTMLElement; }
export function esc(s: string) { return s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!)); }

let current: HTMLElement | null = null;
const stack: HTMLElement[] = [];
export function showScreen(node: HTMLElement, opts: { push?: boolean } = {}) {
  if (!opts.push) { closeAll(); } else if (current) { current.style.display = 'none'; stack.push(current); }
  node.classList.add('fade-in'); root().appendChild(node); current = node;
  return node;
}
export function closeScreen() {
  current?.remove(); current = stack.pop() ?? null; if (current) current.style.display = '';
}
export function closeAll() { root().innerHTML = ''; current = null; stack.length = 0; }
export const hasScreen = () => !!current;
export function on(node: ParentNode, sel: string, fn: (e: Event, el: HTMLElement) => void) {
  node.querySelectorAll<HTMLElement>(sel).forEach((el) => el.addEventListener('click', (e) => fn(e, el)));
}
