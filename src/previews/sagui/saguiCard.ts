import init, { set_colors, set_texts, start, type Texts } from '../../../crates/sagui-card/pkg/sagui_card';
import fontUrl from './recursive-casual.ttf';

/**
 * A page can only run one sagui app, and it cannot be stopped. So the app lives in an element
 * of its own, which moves in and out of the preview as the file is opened and closed.
 */
const host = document.createElement('div');
host.id = 'sagui-root';
host.style.height = '100%';
// Sagui captures the whole keyboard. This gives Tab back to the page, so focus never gets stuck.
host.addEventListener('keydown', (event) => event.key === 'Tab' && event.stopPropagation(), { capture: true });

let running: Promise<void> | undefined;

/**
 * Shows the card inside `parent`. The first time, that means downloading and starting it.
 * The texts are a Rust struct, so they can only be created once the module is loaded.
 */
export function mountCard(parent: HTMLElement, createTexts: () => Texts): Promise<void> {
  parent.append(host);
  running ??= launch(createTexts).catch((error: unknown) => {
    running = undefined;
    throw error;
  });
  return running;
}

export function unmountCard() {
  host.remove();
}

export function setCardTexts(texts: Texts) {
  set_texts(texts);
}

/** Repaints the card with the page's current colors. */
export function syncCardColors() {
  set_colors(readColors());
}

async function launch(createTexts: () => Texts) {
  const [font] = await Promise.all([fetchBytes(fontUrl), init()]);
  const canvasAdded = new Promise<void>((resolve) => {
    new MutationObserver((_, observer) => {
      observer.disconnect();
      resolve();
    }).observe(host, { childList: true });
  });
  start(font, createTexts(), readColors());
  await canvasAdded;
}

async function fetchBytes(url: string): Promise<Uint8Array> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Could not load ${url}: ${response.status}`);
  return new Uint8Array(await response.arrayBuffer());
}

/** Theme tokens as `0xRRGGBB`, in the order that `parse_theme` in `lib.rs` expects them. */
function readColors(): Uint32Array {
  const tokens = ['background', 'side', 'hover', 'line', 'text', 'muted', 'accent', 'on-accent'];
  const styles = getComputedStyle(document.documentElement);
  return Uint32Array.from(tokens, (token) => parseHexColor(styles.getPropertyValue(`--${token}`).trim()));
}

/** Understands `#fff` too, because that is what the build turns `#ffffff` into. */
export function parseHexColor(color: string): number {
  const digits = color.slice(1);
  return parseInt(digits.length === 3 ? digits.replace(/./g, '$&$&') : digits, 16);
}

// Hot reloading would start a second app, which is not possible. Only affects development.
import.meta.hot?.accept(() => location.reload());
