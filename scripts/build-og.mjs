import { spawn } from 'node:child_process';
import { readFile, writeFile, unlink, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import os from 'node:os';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const chromium = process.env.CHROMIUM || 'chromium';

async function toDataUri(filePath, mime) {
  const buf = await readFile(filePath);
  return `data:${mime};base64,${buf.toString('base64')}`;
}

function run(cmd, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { cwd: root, stdio: 'inherit' });
    child.on('error', reject);
    child.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`${cmd} exited ${code}`))));
  });
}

const [
  instrumentRegular,
  instrumentItalic,
  newsreaderRegular,
  jetbrainsMono,
  notoSerif,
  logoSvg
] = await Promise.all([
  toDataUri(path.join(root, 'node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2'), 'font/woff2'),
  toDataUri(path.join(root, 'node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2'), 'font/woff2'),
  toDataUri(path.join(root, 'node_modules/@fontsource-variable/newsreader/files/newsreader-latin-opsz-normal.woff2'), 'font/woff2'),
  toDataUri(path.join(root, 'node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2'), 'font/woff2'),
  toDataUri(path.join(root, 'node_modules/@fontsource-variable/noto-serif-display/files/noto-serif-display-latin-wght-normal.woff2'), 'font/woff2'),
  readFile(path.join(root, 'static/scruple-logo.svg'), 'utf8')
]);

const ticksSvg = Array.from({ length: 60 }, (_, i) => {
  const major = i % 5 === 0;
  const y1 = major ? 16 : 22;
  const y2 = major ? 32 : 28;
  const stroke = major ? '#a83a1e' : '#17140d';
  const width = major ? 1.8 : 0.9;
  const opacity = major ? 0.85 : 0.35;
  return `<line x1="200" y1="${y1}" x2="200" y2="${y2}" transform="rotate(${i * 6} 200 200)" stroke="${stroke}" stroke-width="${width}" stroke-opacity="${opacity}" />`;
}).join('\n');

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<style>
  @font-face {
    font-family: 'Instrument Serif';
    font-style: normal;
    font-weight: 400;
    src: url('${instrumentRegular}') format('woff2');
  }
  @font-face {
    font-family: 'Instrument Serif';
    font-style: italic;
    font-weight: 400;
    src: url('${instrumentItalic}') format('woff2');
  }
  @font-face {
    font-family: 'Newsreader';
    font-style: normal;
    font-weight: 300 700;
    src: url('${newsreaderRegular}') format('woff2');
  }
  @font-face {
    font-family: 'JetBrains Mono';
    font-style: normal;
    font-weight: 400 700;
    src: url('${jetbrainsMono}') format('woff2');
  }
  @font-face {
    font-family: 'Noto Serif Display';
    font-style: normal;
    font-weight: 400 700;
    src: url('${notoSerif}') format('woff2');
  }

  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1200px;
    height: 630px;
    overflow: hidden;
    background: #f3efe4;
    color: #17140d;
    -webkit-font-smoothing: antialiased;
  }

  .card {
    position: relative;
    width: 1200px;
    height: 630px;
    background-color: #f3efe4;
    background-image:
      linear-gradient(to right, rgba(23, 20, 13, 0.085) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(23, 20, 13, 0.085) 1px, transparent 1px);
    background-size: 75px 75px;
    padding: 50px 64px 44px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }

  .frame {
    position: absolute;
    inset: 22px;
    border: 1px solid rgba(23, 20, 13, 0.22);
    pointer-events: none;
  }

  .top {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .logo-lockup {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  .logo svg {
    height: 48px;
    width: auto;
    display: block;
  }

  .pay-badge {
    font-family: 'JetBrains Mono', monospace;
    font-size: 16px;
    font-weight: 600;
    letter-spacing: 0.22em;
    text-transform: uppercase;
    color: #a83a1e;
    border: 1px solid rgba(168, 58, 30, 0.5);
    background: rgba(250, 247, 239, 0.85);
    padding: 8px 14px;
  }

  .pill {
    font-family: 'JetBrains Mono', monospace;
    font-size: 13px;
    font-weight: 500;
    letter-spacing: 0.22em;
    text-transform: uppercase;
    color: #a83a1e;
    border: 1px solid rgba(168, 58, 30, 0.45);
    background: rgba(250, 247, 239, 0.8);
    padding: 10px 18px;
  }

  .pill .glyph {
    font-family: 'Noto Serif Display', Georgia, serif;
    letter-spacing: 0;
  }

  .mid {
    position: relative;
    display: grid;
    grid-template-columns: 1fr 340px;
    gap: 36px;
    align-items: center;
    margin-top: -6px;
  }

  h1 {
    font-family: 'Instrument Serif', Georgia, serif;
    font-weight: 400;
    font-size: 88px;
    line-height: 0.93;
    letter-spacing: -0.025em;
    color: #17140d;
  }

  h1 em {
    display: block;
    font-style: italic;
    color: #a83a1e;
  }

  .sub {
    margin-top: 24px;
    font-family: 'Newsreader', Georgia, serif;
    font-size: 24px;
    line-height: 1.42;
    font-weight: 400;
    color: #3d392c;
    max-width: 640px;
  }

  .seal-wrap {
    display: flex;
    justify-content: flex-end;
    align-items: center;
  }

  .seal {
    width: 340px;
    height: 340px;
    filter: drop-shadow(0 14px 28px rgba(23, 20, 13, 0.1));
  }

  .bottom {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-top: 20px;
    border-top: 1px solid rgba(23, 20, 13, 0.28);
  }

  .meta {
    font-family: 'JetBrains Mono', monospace;
    font-size: 13px;
    font-weight: 500;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: #3d392c;
    display: flex;
    align-items: center;
    gap: 16px;
  }

  .meta .dot {
    color: #a83a1e;
  }

  .domain {
    font-family: 'JetBrains Mono', monospace;
    font-size: 15px;
    font-weight: 600;
    letter-spacing: 0.12em;
    color: #17140d;
  }
</style>
</head>
<body>
  <div class="card">
    <div class="frame"></div>

    <div class="top">
      <div class="logo-lockup">
        <div class="logo">${logoSvg}</div>
        <div class="pay-badge">PAY</div>
      </div>
      <div class="pill"><span class="glyph">℈</span> · DIRECT BUSINESS PAYMENTS</div>
    </div>

    <div class="mid">
      <div>
        <h1>Accept Scruple<em>with zero fees.</em></h1>
        <p class="sub">
          Instant checkout, direct payouts, zero chargebacks, and complete
          control over your revenue—built for modern businesses.
        </p>
      </div>

      <div class="seal-wrap">
        <svg class="seal" viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">
          <circle cx="200" cy="200" r="192" fill="rgba(250, 247, 239, 0.55)" stroke="#17140d" stroke-opacity="0.32" stroke-width="1.2" />
          <circle cx="200" cy="200" r="158" fill="none" stroke="#17140d" stroke-opacity="0.28" stroke-width="1" />
          <circle cx="200" cy="200" r="144" fill="none" stroke="#a83a1e" stroke-opacity="0.45" stroke-width="1" stroke-dasharray="4 5" />
          ${ticksSvg}
          <g transform="translate(86, 86) scale(0.890625)">
            <circle cx="128" cy="128" r="128" fill="#78A47B" />
            <path d="M114.28 200.00Q96.23 200.00 85.64 195.88Q75.04 191.76 70.33 185.29Q65.63 178.81 65.63 171.36Q65.63 162.92 71.02 158.11Q76.42 153.31 85.64 153.31Q86.81 168.02 93.78 177.73Q100.74 187.44 114.87 187.44Q126.05 187.44 133.31 180.48Q140.57 173.51 144.30 161.45Q148.02 149.38 148.42 133.69L102.31 133.69L102.31 121.92L148.42 121.92Q147.83 96.22 141.35 82.39Q134.88 68.56 118.99 68.56Q109.57 68.56 104.08 72.97Q98.58 77.38 96.23 83.96Q93.88 90.53 93.88 97.20Q82.69 97.20 75.83 93.57Q68.96 89.94 68.96 81.31Q68.96 75.03 73.77 69.24Q78.57 63.46 89.17 59.73Q99.76 56.00 117.22 56.00Q139.19 56.00 153.42 64.53Q167.64 73.07 174.51 88.37Q181.37 103.67 181.37 124.27Q181.37 147.81 173.43 164.78Q165.48 181.75 150.48 190.88Q135.47 200.00 114.28 200.00Z" fill="#FFFFFF" />
          </g>
        </svg>
      </div>
    </div>

    <div class="bottom">
      <div class="meta">
        <span>0% PROCESSING FEES</span>
        <span class="dot">·</span>
        <span>INSTANT CHECKOUT</span>
        <span class="dot">·</span>
        <span>NO CHARGEBACKS</span>
        <span class="dot">·</span>
        <span>FREE &amp; OPEN SOURCE</span>
      </div>
      <div class="domain">pay.scruple.money</div>
    </div>
  </div>
</body>
</html>`;

const tmpHtml = path.join(os.tmpdir(), `scruple-pay-og-${Date.now()}.html`);
const outPng = path.join(root, 'static/og-image.png');

await writeFile(tmpHtml, html, 'utf8');
try {
  await run(chromium, [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--disable-dev-shm-usage',
    '--hide-scrollbars',
    '--window-size=1200,630',
    '--force-device-scale-factor=1',
    `--screenshot=${outPng}`,
    `file://${tmpHtml}`
  ]);
  const info = await stat(outPng);
  console.log(`Wrote static/og-image.png (${Math.round(info.size / 1024)} KB)`);
} finally {
  await unlink(tmpHtml).catch(() => {});
}
