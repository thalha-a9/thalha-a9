/**
 * The profile as a manual page: `man thalha`.
 *
 *   man   the top of the page: the command, the header line, NAME, SYNOPSIS,
 *         DESCRIPTION and the pager's status line
 *   run   a real Helix 7.0.0 run on a made-up username (22 Dec 2026), lines
 *         copied from its output, nothing invented
 *   fig   every answer of the real-account benchmark, one mark per site and tool
 *   end   the page footer and the pager's (END)
 *
 * Dark is a terminal, light is printed paper. Everything is JetBrains Mono,
 * outlined to paths, so it renders the same everywhere.
 */
import fs from 'node:fs';
import { face, textWidth } from './design/type.mjs';
import { themes, outPath, kb, n } from './design/tokens.mjs';

// The wide layout is for desktops; the narrow one wraps the way man does in a
// small terminal, so the page stays readable on a phone.
const layouts = {
  wide: { W: 900, PAD: 36, suffix: '' },
  narrow: { W: 440, PAD: 22, suffix: '-narrow' },
};
let W, PAD, narrow;

const palette = {
  dark: {
    bg: '#0B0E13', edge: 'rgba(255,255,255,0.10)', text: '#D7DDE4', bold: '#FFFFFF', dim: '#7D8590',
    green: themes.dark.accent.emerald, cyan: themes.dark.accent.sky, amber: themes.dark.accent.amber, red: themes.dark.accent.rose,
    bar: '#D7DDE4', barText: '#0B0E13',
  },
  light: {
    bg: '#FBF8F1', edge: 'rgba(60,45,20,0.16)', text: '#2B2A28', bold: '#111111', dim: '#7A7468',
    green: themes.light.accent.emerald, cyan: themes.light.accent.sky, amber: '#B45309', red: themes.light.accent.rose,
    bar: '#2B2A28', barText: '#FBF8F1',
  },
};

const font = (size, bold) => ({ family: 'mono', weight: bold ? 700 : 400, size });

/**
 * Each glyph is drawn once in <defs> and placed with <use>, which keeps a page
 * of monospace text small. `glyphs` collects them for the SVG being built.
 */
let glyphs = new Map();
function glyph(ch, size, bold) {
  const key = `${bold ? 'b' : 'r'}${size}-${ch.codePointAt(0)}`;
  if (!glyphs.has(key)) {
    const d = face('mono', bold ? 700 : 400).charToGlyph(ch).getPath(0, 0, size).toPathData(1);
    glyphs.set(key, { id: `g${glyphs.size}`, d });
  }
  return glyphs.get(key);
}
function text(s, size, bold, x, y, fill) {
  const ch = textWidth('M', font(size));
  let out = '';
  [...s].forEach((c, i) => {
    if (c === ' ') return;
    const g = glyph(c, size, bold);
    if (g.d) out += `<use href="#${g.id}" x="${n(x + i * ch)}" y="${n(y)}"/>`;
  });
  return out ? `<g fill="${fill}">${out}</g>` : '';
}

/**
 * One line of mixed text. Each segment: [text, colour key, flags], where flags
 * may hold b (bold), u (underline, as man prints arguments) and inv (reverse
 * video, as the pager prints its status line).
 */
function line(p, segs, x, y, size) {
  const ch = textWidth('M', font(size));
  let out = '', pen = x;
  for (const [s, c, f = {}] of segs) {
    const w = ch * [...s].length;
    if (f.inv) out += `<rect x="${n(pen - 3)}" y="${n(y - size * 0.95)}" width="${n(w + 6)}" height="${n(size * 1.32)}" fill="${p.bar}"/>`;
    const fill = f.inv ? p.barText : p[c];
    out += text(s, size, f.b, pen, y, fill);
    if (f.u) out += `<rect x="${n(pen)}" y="${n(y + 3)}" width="${n(w)}" height="1.2" fill="${fill}"/>`;
    pen += w;
  }
  if (pen > W - PAD + 0.5) throw new Error(`line runs ${n(pen - (W - PAD))}px past the edge: ${segs.map((g) => g[0]).join('')}`);
  return { svg: out, width: pen - x, ch };
}

/** Fade in once, after `at` seconds. Without SMIL the line is simply there. */
const appear = (at, total) =>
  `<animate attributeName="opacity" values="0;0;1;1" keyTimes="0;${(at / total).toFixed(3)};${((at + 0.25) / total).toFixed(3)};1" dur="${total}s" fill="freeze"/>`;

function frame(p, H, body, label, extra = '') {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${label}">
  <title>${label}</title>
  <defs>
    <clipPath id="f"><rect width="${W}" height="${H}" rx="12"/></clipPath>${extra}
    ${[...glyphs.values()].map((g) => `<path id="${g.id}" d="${g.d}"/>`).join('\n    ')}
  </defs>
  <g clip-path="url(#f)">
    <rect width="${W}" height="${H}" fill="${p.bg}"/>
    ${body}
    <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="12" fill="none" stroke="${p.edge}"/>
  </g>
</svg>
`;
}

/** Text split over three columns, as man prints its header and footer. */
function spread(p, left, mid, right, y, size, colour = 'text') {
  const w = (s) => textWidth(s, font(size));
  return line(p, [[left, colour]], PAD, y, size).svg
    + line(p, [[mid, colour]], n((W - w(mid)) / 2), y, size).svg
    + line(p, [[right, colour]], n(W - PAD - w(right)), y, size).svg;
}

// ── the top of a manual page ─────────────────────────────────────────────
const b = (s) => [s, 'bold', { b: 1 }], t = (s) => [s, 'text'], arg = (s) => [s, 'text', { u: 1 }];

/** The command being typed, the header line, the text and the pager's status line. */
function page(p, { cmd, name, book, rows, label }) {
  const S = narrow ? 14 : 14.5, LH = narrow ? 22 : 23, T = 4.2;
  const IND = PAD + textWidth('M', font(S)) * (narrow ? 4 : 7);
  const typed = line(p, [['$ ', 'dim'], [cmd, 'bold']], PAD, PAD + 14, S);

  let y = PAD + 14 + 40;
  let body = `<g clip-path="url(#typing)">${typed.svg}</g>`;
  body += `<g opacity="1">${appear(1.4, T)}${spread(p, name, book, name, y, S)}`;
  [null, ...rows].forEach((segs) => {
    y += LH;
    if (!segs) return;
    const heading = segs.length === 1 && segs[0][2] && segs[0][0] === segs[0][0].toUpperCase();
    body += line(p, segs, heading ? PAD : IND, y, S).svg;
  });
  body += '</g>';

  const H = y + 74;
  const status = ` Manual page ${name.toLowerCase()} line 1${narrow ? '' : ' (press h for help or q to quit)'}`;
  body += `<g opacity="1">${appear(1.6, T)}${line(p, [[status, 'text', { inv: 1 }]], PAD, H - 26, 13).svg}</g>`;

  const clip = `
    <clipPath id="typing"><rect x="0" y="0" width="${n(PAD + typed.width + 4)}" height="${PAD + 30}">
      <animate attributeName="width" values="${n(PAD + typed.ch * 2)};${n(PAD + typed.ch * 2)};${n(PAD + typed.width + 4)};${n(PAD + typed.width + 4)}" keyTimes="0;${(0.3 / T).toFixed(3)};${(1.1 / T).toFixed(3)};1" dur="${T}s" fill="freeze"/>
    </rect></clipPath>`;
  return frame(p, H, body, label, clip);
}

const man = (p) => page(p, {
  cmd: 'man thalha',
  name: 'THALHA(1)',
  book: 'Field Manual',
  label: 'man thalha. NAME: Thalha Ahmed, thalha-a9 on GitHub. Security researcher. Builds OSINT tools and measures how often they are wrong. Contributes to open source to help keep everyone safe.',
  rows: [
    [b('NAME')],
    [t('Thalha Ahmed, '), ['thalha-a9', 'text', { b: 1 }], t(' on GitHub')],
    null,
    [b('SYNOPSIS')],
    ...(narrow ? [
      [b('thalha'), t(' ['), b('--osint'), t('] ['), b('--network'), t(']')],
      [t('       ['), b('--pentest'), t('] ['), b('--automate'), t(']')],
      [t('       '), arg('problem')],
    ] : [
      [b('thalha'), t(' ['), b('--osint'), t('] ['), b('--network'), t('] ['), b('--pentest'), t('] ['), b('--automate'), t('] '), arg('problem')],
    ]),
    null,
    [b('DESCRIPTION')],
    ...(narrow ? [
      [t('Security researcher. Builds OSINT tools')],
      [t('and measures how often they are wrong.')],
      [t('Contributes to open source to help')],
      [t('keep everyone safe.')],
      null,
      [t('"Finding accounts is easy. Proving')],
      [t('them is the job."')],
      null,
      [t('Author of '), b('helix'), t('(1), '), b('barely-redacted'), t('(1)')],
      [t('and '), b('git-mistake'), t('(1).')],
    ] : [
      [t('Security researcher. Builds OSINT tools and measures how often they are wrong.')],
      [t('The method, the raw output and the misses are all public.')],
      [t('Contributes to open source to help keep everyone safe.')],
      null,
      [t('"Finding accounts is easy. Proving them is the job."')],
      null,
      [t('Author of '), b('helix'), t('(1), '), b('barely-redacted'), t('(1) and '), b('git-mistake'), t('(1).')],
    ]),
  ],
});

// ── run: a real Helix scan of a made-up name ─────────────────────────────
// Copied from bench/results/2026-12-22_false_positives_7.0.0 in the Helix
// repository (wkhxzlaije5d.err). Long lines are wrapped, nothing is reworded.
function run(p) {
  const S = 12.5, LH = 20.5;
  const d = (s) => [s, 'dim'], amber = (s) => [s, 'amber'];
  const zero = ['0', 'green', { b: 1 }];
  const rows = narrow ? [
    [d('$ '), ['helix-osint -u wkhxzlaije5d --all \\', 'bold']],
    [['    --json --no-browser', 'bold']],
    null,
    [d('Target   : '), ['@wkhxzlaije5d', 'cyan']],
    [d('Platforms: '), ['23492', 'cyan']],
    [t('Re-checking 10 hit(s), each against 3 made-up')],
    [t('names')],
    [amber('[control]'), t(' Discarded 11 platform(s) that also')],
    [t("'find' a random nonexistent username")],
    'rule',
    [t('Found '), zero, t('/23492'), d('    Time 230.2s')],
    'rule',
    [t('None found among the '), ['21455', 'green'], t(' sites that answered.')],
    null,
    [t('Summary: '), zero, t(' account(s), HIGH 0, MEDIUM 0, LOW 0')],
    [t('No clear answer: '), amber('2,037 sites'), d(' (1,039 refused,')],
    [d('478 bot check, 376 timed out, 45 server error,')],
    [d('32 rate limited, 67 other).')],
    [t('A site with no clear answer is not a site')],
    [t('without an account.')],
  ] : [
    [d('$ '), ['helix-osint -u wkhxzlaije5d --all --json --no-browser', 'bold']],
    null,
    [d('Target   : '), ['@wkhxzlaije5d', 'cyan']],
    [d('Platforms: '), ['23492', 'cyan']],
    [t('Scanning @wkhxzlaije5d across 23492 platforms...')],
    [t('Re-checking 10 hit(s), each against 3 made-up names')],
    [amber('[control]'), t(" Discarded 11 platform(s) that also 'find' a random nonexistent username")],
    'rule',
    [t('Found '), zero, t('/23492'), d('    Cross-links 0    Time 230.2s')],
    'rule',
    [t('None found among the '), ['21455', 'green'], t(' sites that answered.')],
    null,
    [t('Summary: '), zero, t(' account(s), HIGH 0, MEDIUM 0, LOW 0')],
    [t('No clear answer: '), amber('2,037 sites'), d(' (1,039 refused, 478 bot check, 376 timed out, 45 server error,')],
    [d('32 rate limited, 67 other).')],
    [t('  A site with no clear answer is not a site without an account.')],
    [d('Time: sweep 2 min 25 s, retry 53 s, second attempt 30 s, re-check 2 s; 3 min 50 s in all.')],
  ];
  let y = PAD - 4, body = '';
  for (const r of rows) {
    y += LH;
    if (r === 'rule') body += `<rect x="${PAD}" y="${y - 10}" width="${W - PAD * 2}" height="1" fill="${p.dim}" opacity=".5"/>`;
    else if (r) body += line(p, r, PAD, y, S).svg;
  }
  return frame(p, y + PAD, body, 'A real Helix 7.0.0 run: a made-up username checked on 23,492 sites, 21,455 answered, 0 accounts found, 230.2 seconds.');
}

// ── fig: every answer of the real-account benchmark ──────────────────────
// data/real-accounts.json comes from the benchmark's own results file. The same
// position is the same site in all three grids.
const answers = JSON.parse(fs.readFileSync(new URL('data/real-accounts.json', import.meta.url), 'utf8'));
function fig(p) {
  const S = 12.5, COLS = narrow ? 32 : 64, step = (W - PAD * 2) / COLS, T = 3;
  const mark = {
    f: (x, y) => `<circle cx="${n(x)}" cy="${n(y)}" r="3.9"/>`,
    '.': (x, y) => `<circle cx="${n(x)}" cy="${n(y)}" r="1.3"/>`,
    x: (x, y) => `<path d="M${n(x - 3.6)} ${n(y - 3.6)}l7.2 7.2m0 -7.2l-7.2 7.2"/>`,
  };
  const style = { f: `fill="${p.green}"`, '.': `fill="${p.dim}"`, x: `stroke="${p.red}" stroke-width="2.4" stroke-linecap="round"` };
  let y = PAD + 6, body = '';
  for (const [tool, name] of [['helix', 'Helix 7.0.0'], ['sherlock', 'Sherlock 0.16.2'], ['maigret', 'Maigret 0.6.7']]) {
    const marks = [...answers[tool]], count = (k) => marks.filter((m) => m === k).length;
    const right = [[`${count('f')}`, 'green', { b: 1 }], [narrow ? '/254' : ' of 254 real accounts', 'text'], [narrow ? '  ' : '    ', 'text'], [`${count('x')}`, count('x') ? 'red' : 'text', { b: 1 }], [narrow ? ' made up' : ' made-up names found', 'text']];
    body += line(p, [[name, 'bold', { b: 1 }]], PAD, y, S).svg + line(p, right, W - PAD - textWidth(right.map((r) => r[0]).join(''), font(S)), y, S).svg;
    y += 18;
    for (let c = 0; c < COLS; c++) {
      const cells = marks.map((m, i) => [m, i]).filter(([, i]) => i % COLS === c);
      const at = (i) => [PAD + step * (c + 0.5), y + Math.floor(i / COLS) * step];
      body += `<g>${appear(0.2 + (c / COLS) * 1.6, T)}${['f', '.', 'x'].map((k) => {
        const own = cells.filter(([m]) => m === k);
        return own.length ? `<g ${style[k]}>${own.map(([, i]) => mark[k](...at(i))).join('')}</g>` : '';
      }).join('')}</g>`;
    }
    y += Math.ceil(marks.length / COLS) * step + 20;
  }
  y += 2;
  const key = (k, words, x, row) => `<g ${style[k]}>${mark[k](x + 4, row - 4)}</g>` + line(p, [[words, 'dim']], x + 16, row, S).svg;
  if (narrow) {
    body += key('f', 'found the real account', PAD, y) + key('.', 'did not', PAD, y + 20) + key('x', 'said yes to a made-up name too', PAD, y + 40);
    y += 40;
  } else body += key('f', 'found the real account', PAD, y) + key('.', 'did not', PAD + 220, y) + key('x', 'said yes to a made-up name too', PAD + 330, y);
  return frame(p, Math.round(y + PAD - 8), body, 'Three grids of 383 sites, one mark per site. Helix found 206 of 254 real accounts and no made-up names. Sherlock found 228 and said yes to a made-up name on 16 sites. Maigret found 217, and 1.');
}

// ── end: the footer and the pager's (END) ────────────────────────────────
function end(p) {
  const S = 14.5, H = 96;
  const body = spread(p, 'thalha-a9', 'December 2026', 'THALHA(1)', 38, S)
    + line(p, [['(END)', 'text', { inv: 1 }]], PAD, 72, 13).svg;
  return frame(p, H, body, 'thalha-a9, December 2026, THALHA(1). END');
}

for (const [layout, L] of Object.entries(layouts)) {
  ({ W, PAD } = L);
  narrow = layout === 'narrow';
  for (const name of ['dark', 'light']) {
    const p = palette[name], th = themes[name];
    for (const [base, make] of [['man', man], ['run', run], ['fig', fig], ['end', end]]) {
      glyphs = new Map();
      const svg = make(p);
      fs.writeFileSync(outPath(base + L.suffix, th), svg);
      console.log(`assets/${base}${L.suffix}-${name}.svg  ${kb(svg)} KB`);
    }
  }
}
