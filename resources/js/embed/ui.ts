import { I18N, getLang } from './i18n';
import { esc } from './util';

// Shared building blocks of the player pages: icons, the yellow top of every
// page, the box an amount is typed in, and the how-to videos.

const svg = (d: string, size: number): string =>
  `<svg class="ico" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;

const PATHS = {
  back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>',
  down: '<path d="M12 4v13M6 11l6 6 6-6M5 21h14"/>',
  go: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  more: '<path d="M6 9l6 6 6-6"/>',
  news: '<path d="M4 10v4h3l8 5V5l-8 5zM19 9.500a4 4 0 0 1 0 5"/>',
  pen: '<path d="M4 20l1-5L16.500 3.500a2 2 0 0 1 3 0l1 1a2 2 0 0 1 0 3L9 19z"/><path d="M14 6l4 4"/>',
  person: '<circle cx="12" cy="8" r="4"/><path d="M4.500 20c.8-3.800 3.800-6 7.500-6s6.700 2.200 7.500 6"/>',
  play: '<path d="M8 5v14l11-7z" fill="currentColor"/>',
  send: '<path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/>',
  up: '<path d="M12 18V5M6 11l6-6 6 6M5 21h14"/>',
  warn: '<path d="M12 7v6M12 17v.01"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
};

export function icon(name: keyof typeof PATHS, size = 22): string {
  return svg(PATHS[name], size);
}

/** Three blinking dots shown next to "Truly online". */
export const DOTS = '<span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>';

const LOGO =
  '<svg class="logo" role="img" aria-label="KEMER" viewBox="0 0 418 63"><path fill="currentColor" d="M3 63V51H10V12H3V0H34V12H28V28L45 12H41V0H71V12H65L44 32V26L67 51H73V63H41V51H46L28 32V51H34V63ZM88 63V51H94V12H88V0H146V22H135V12H113V25H121V20H130V43H121V37H113V51H137V40H148V63ZM166 63V51H172V12H166V0H196L209 33H206L219 0H250V12H244V51H250V63H222V51H227V19L214 54H201L188 19V51H193V63ZM269 63V51H275V12H269V0H327V22H315V12H293V25H301V20H311V43H301V37H293V51H317V40H329V63ZM347 63V51H353V12H347V0H384Q396 0 402 5Q409 9 409 19Q409 29 402 34Q396 39 384 39H382L397 33L408 51H415V63H394L379 39H376V27H380Q385 27 387 25Q390 23 390 19Q390 16 388 14Q386 12 380 12H371V51H377V63Z"/></svg>';

const TAIL =
  '<svg class="tail" aria-hidden="true" width="44" height="30" viewBox="0 0 44 30"><path d="M0 0h44C40 14 24 27 4 30 12 20 10 10 0 0z" fill="#ffe45b"/></svg>';

export function fmt(n: number): string {
  return n.toLocaleString('en-US');
}

// ---- the yellow top ----------------------------------------------------------

export type NavTarget = 'home' | 'depask' | 'amount';

/**
 * The yellow speech bubble every page starts with. `back` is where the arrow
 * goes; without it the logo is shown instead. `title` names the page beside the
 * arrow; those pages get the short top. `video` always comes first, right under
 * the arrow and the language switch.
 */
export function topHtml(opts: { title?: string; back?: NavTarget | null; video?: string; body: string }): string {
  const lang = getLang();
  const t = I18N[lang];
  const langBtn = (code: 'am' | 'en', label: string) =>
    `<button type="button" class="lang-btn${lang === code ? ' active' : ''}" data-lang="${code}" aria-pressed="${lang === code}">${label}</button>`;
  return `
    <div class="top ${opts.title ? 'slim' : 'home'}">
      <div class="row">
        ${opts.back ? `<button type="button" class="round" data-nav="${opts.back}" aria-label="${t.back}">${icon('back')}</button>` : LOGO}
        ${opts.title ? `<b class="ttl">${esc(opts.title)}</b>` : ''}
        <div class="lang" role="group" aria-label="Language">${langBtn('am', 'አማ')}${langBtn('en', 'EN')}</div>
      </div>
      ${opts.video ?? ''}
      ${opts.body}
    </div>${TAIL}`;
}

/** What the player chose on the page before, with the link back to change it. */
export function chosenRow(amount: number, text: string, nav: NavTarget): string {
  const t = I18N[getLang()];
  return `<div class="chosen"><span class="amt">${fmt(amount)} ${t.birr}</span><span>${esc(text)}</span><button type="button" data-nav="${nav}">${t.results_change}</button></div>`;
}

// ---- the box an amount is typed in -------------------------------------------

/**
 * White box with a blinking cursor and a pencil, so it is clearly typeable, and
 * "Birr" beside it. `under` goes in small print under "Birr".
 */
export function amountRowHtml(id: string, label: string, amount: number, under = ''): string {
  const text = amount > 0 ? fmt(amount) : '';
  return `<div class="sum"><label class="edit${text ? '' : ' nil'}"><span class="fit"><span class="ghost" aria-hidden="true">${text || '0'}</span><input class="typ" id="${id}" type="text" inputmode="numeric" autocomplete="off" placeholder="0" aria-label="${esc(label)}" value="${text}" /></span><i class="caret" aria-hidden="true"></i>${icon('pen')}</label><span class="unit">${I18N[getLang()].birr}${under}</span></div>`;
}

/** Write a value into the box and let the box grow or shrink with it. */
export function setAmount(input: HTMLInputElement, amount: number): void {
  const text = amount > 0 ? fmt(amount) : '';
  if (input.value !== text) input.value = text;
  const ghost = input.previousElementSibling;
  if (ghost) ghost.textContent = text || '0';
  input.closest('.edit')?.classList.toggle('nil', text === '');
}

/**
 * Read what was typed, add the thousand separators, and keep the cursor where
 * the player put it so a digit in the middle can be corrected.
 */
export function readAmount(input: HTMLInputElement): number {
  const caret = input.selectionStart ?? input.value.length;
  const digitsBefore = input.value.slice(0, caret).replace(/\D/g, '').length;
  const typedToEnd = caret >= input.value.length;
  const amount = parseInt(input.value.replace(/\D/g, '').slice(0, 12) || '0', 10);
  const before = input.value;
  setAmount(input, amount);
  if (!typedToEnd && input.value !== before) {
    let pos = 0;
    for (let seen = 0; pos < input.value.length && seen < digitsBefore; pos++) {
      if (/\d/.test(input.value[pos])) seen++;
    }
    input.setSelectionRange(pos, pos);
  }
  return amount;
}

/** Ready-made amounts. `attr` is the data attribute the page listens on. */
export function quickHtml(amounts: number[], attr: string, cls = ''): string {
  if (amounts.length === 0) return '';
  return `<div class="quick ${cls}">${amounts
    .map((v) => `<button type="button" class="q" data-${attr}="${v}" aria-pressed="false">${fmt(v)}</button>`)
    .join('')}</div>`;
}

export function markQuick(root: ParentNode, amount: number): void {
  root.querySelectorAll<HTMLElement>('.q').forEach((b) =>
    b.setAttribute('aria-pressed', String(Number(b.dataset.depQuick ?? b.dataset.wq) === amount)),
  );
}

// ---- how-to videos -----------------------------------------------------------

const BUNNY = /(?:iframe|player)\.mediadelivery\.net\//i;
const FILE = /\.(mp4|webm|mov)(\?|#|$)/i;

function youTubeId(url: string): string | null {
  const patterns = [
    /youtube\.com\/watch\?v=([\w\-_]+)/i,
    /youtube\.com\/embed\/([\w\-_]+)/i,
    /youtu\.be\/([\w\-_]+)/i,
  ];
  for (const p of patterns) {
    const m = url.match(p);
    if (m) return m[1];
  }
  return null;
}

/** True when the link is a video we can play. No video, no box. */
export function isPlayable(url: string | null | undefined): url is string {
  return !!url && (youTubeId(url) !== null || FILE.test(url) || BUNNY.test(url));
}

function openTag(kind: string, title: string, url: string): string {
  return `<div class="videobox ${kind}" data-video="${esc(url)}" data-title="${esc(title)}">`;
}

/** Thin one-line video button, used at the top of every page except Home. */
export function videoStripHtml(title: string, url: string | null | undefined): string {
  if (!isPlayable(url)) return '';
  return `${openTag('strip', title, url)}<button type="button" class="v-open"><i>${icon('play', 20)}</i><span>${esc(title)}</span></button></div>`;
}

const coin = (x: number, y: number, r: number): string =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffe45b"/><circle cx="${x}" cy="${y}" r="${(r * 0.68).toFixed(1)}" fill="none" stroke="#c79a10" stroke-width="2.5"/>`;

const PICTURE = `<svg aria-hidden="true" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice"><circle cx="160" cy="90" r="150" fill="#068242"/><circle cx="160" cy="90" r="98" fill="#01994a"/><g transform="rotate(-9 62 96)"><rect x="24" y="22" width="78" height="146" rx="14" fill="#fff"/><rect x="31" y="33" width="64" height="122" rx="6" fill="#1a2b4a"/><rect x="38" y="44" width="42" height="18" rx="8" fill="#ffe45b"/><rect x="50" y="69" width="38" height="14" rx="7" fill="#33558f"/><rect x="38" y="90" width="30" height="14" rx="7" fill="#ffe45b"/><rect x="38" y="128" width="50" height="18" rx="9" fill="#01994a"/></g><g transform="rotate(8 256 104)"><rect x="214" y="70" width="88" height="54" rx="8" fill="#223861"/><rect x="208" y="82" width="88" height="54" rx="8" fill="#fff"/><circle cx="252" cy="109" r="15" fill="#04733f"/><path d="M252 117v-15M246 107l6-6 6 6" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>${coin(236, 40, 17)}${coin(286, 46, 12)}${coin(122, 24, 10)}${coin(118, 158, 13)}${coin(214, 160, 9)}</svg>`;

/** Big video card with a picture, used on Home. */
export function videoCardHtml(title: string, url: string | null | undefined): string {
  if (!isPlayable(url)) return '';
  return `${openTag('card', title, url)}<button type="button" class="v-open"><span class="pic">${PICTURE}<span class="play">${icon('play', 46)}</span></span><span class="v-title">${esc(title)}<small>${I18N[getLang()].video_watch}</small></span></button></div>`;
}

const wiredVideoBoxes = new WeakSet<Element>();

/** A tap swaps the box for the playing video, at full width. */
export function wireVideoBoxes(shadow: ShadowRoot): void {
  shadow.querySelectorAll<HTMLElement>('.videobox').forEach((box) => {
    if (wiredVideoBoxes.has(box)) return;
    wiredVideoBoxes.add(box);
    box.addEventListener('click', () => {
      const url = box.dataset.video || '';
      const title = box.dataset.title || '';
      if (!isPlayable(url) || box.querySelector('iframe, video')) return;

      let player: string;
      if (BUNNY.test(url)) {
        player = `${url}${url.includes('?') ? '&' : '?'}autoplay=true`;
      } else if (FILE.test(url)) {
        // Self-hosted files play natively: no YouTube, no age gate.
        player = '';
      } else {
        player = `https://www.youtube-nocookie.com/embed/${youTubeId(url)}?autoplay=1&rel=0`;
      }
      const media = player
        ? `<iframe src="${esc(player)}" title="${esc(title)}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`
        : `<video controls autoplay playsinline src="${esc(url)}"></video>`;
      box.classList.add('playing');
      box.innerHTML = `<div class="frame">${media}</div><div class="v-title">${esc(title)}</div>`;
    });
  });
}

// ---- repainting --------------------------------------------------------------

const painted = new WeakMap<Element, string>();

/**
 * Set an element's content only when it really changed. The page refreshes
 * itself every minute; without this a playing video would stop each time.
 */
export function paint(el: Element, markup: string): boolean {
  if (painted.get(el) === markup) return false;
  el.innerHTML = markup;
  painted.set(el, markup);
  return true;
}
