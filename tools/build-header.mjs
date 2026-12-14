// Run node tools/build-header.mjs to regenerate the self-contained profile banner.
import { readFileSync, writeFileSync } from 'node:fs';

// Keep the artwork inside each SVG so it also renders as a standalone README image.
// Original PNGs from https://github.com/microsoft/fluentui-emoji (see icons/fluent/LICENSE).
function emoji(filename) {
  const src = new URL(`../icons/fluent/${filename}.png`, import.meta.url);
  return 'data:image/png;base64,' + readFileSync(src).toString('base64');
}

const hand = emoji('hand_with_fingers_splayed_3d_default');
const rocket = emoji('rocket_3d');
const planet = emoji('ringed_planet_3d');

// The embedding page's colour scheme also applies to an SVG loaded through <img>.
const theme = `<style>
    :root {
      --dust: #7862d6; --path-start: #8262f0; --path-mid: #ff76bf; --path-end: #5279ff;
      --hello: #a42967; --ink: #201934; --accent: #e54288;
      --ring: #785bdf; --moon: #738eff; --shadow: #62359f;
    }
    @media (prefers-color-scheme: dark) {
      :root {
        --dust: #e1dcff; --path-start: #a78bfa; --path-mid: #ffabdb; --path-end: #68ceff;
        --hello: #ff97c9; --ink: #f4f1ff; --accent: #ff77b6;
        --ring: #bba8ff; --moon: #71dfff; --shadow: #100a50;
      }
    }
  </style>`;

const rx = 228, ry = 82;
const orbit = 'translate(906 169) rotate(-20)';

// Sample a tilted orbit. Point the nose along the tangent and enlarge the near side.
function pose(degrees, css = false) {
  const theta = degrees * Math.PI / 180;
  const x = Math.cos(theta), y = Math.sin(theta);
  const heading = Math.atan2(-ry * x, rx * y) * 180 / Math.PI;
  // Unwrap the angle so the rocket keeps turning in the same direction at the top.
  const turn = heading - (degrees < -90 ? 360 : 0);
  const px = css ? 'px' : '';
  return `translate(${(rx * x).toFixed(2)}${px}, ${(ry * y).toFixed(2)}${px}) rotate(${turn.toFixed(2)}${css ? 'deg' : ''}) scale(${(.89 + .17 * y).toFixed(3)})`;
}

function flight() {
  const frames = [];
  for (let step = 0; step <= 36; step++) {
    const angle = 30 - step * 10;
    const time = step === 0 ? '0%' : step === 36 ? '76%, 100%' : `${2 * step + 2}%`;
    const easing = step === 0 ? ' animation-timing-function: ease-in;' :
      step === 35 ? ' animation-timing-function: ease-out;' : '';
    frames.push(`      ${time} { transform: ${pose(angle, true)};${easing} }`);
  }
  return frames.join('\n');
}

const motion = `<style>
    @media (prefers-reduced-motion: no-preference) {
      .hand { animation: wave 5.6s ease-in-out infinite; transform-origin: 18px 91px; }
      .planet { animation: drift 5.6s ease-in-out infinite; }
      .near { animation: fly 5.6s linear infinite, foreground 5.6s step-end infinite; }
      .far { animation: fly 5.6s linear infinite, background 5.6s step-end infinite; }
      .exhaust { animation: burn 5.6s ease-in-out infinite; }
    }
    @keyframes wave {
      0%, 52%, 100% { transform: translate(0, 0) rotate(0deg); }
      8% { transform: translate(-4px, -8px) rotate(-12deg); }
      17% { transform: translate(4px, -12px) rotate(14deg); }
      26% { transform: translate(-3px, -10px) rotate(-10deg); }
      35% { transform: translate(2px, -7px) rotate(9deg); }
      44% { transform: translate(0, -2px) rotate(-3deg); }
    }
    @keyframes drift {
      0%, 100% { transform: translate(0, 0) rotate(0deg); }
      50% { transform: translate(-8px, 13px) rotate(-16deg); }
    }
    @keyframes fly {
${flight()}
    }
    /* Change layers when the whole rocket is clear of the foreground arc. */
    @keyframes foreground { 0%, 38%, 100% { opacity: 1; } 14% { opacity: 0; } }
    @keyframes background { 0%, 38%, 100% { opacity: 0; } 14% { opacity: 1; } }
    @keyframes burn {
      0%, 76%, 100% { opacity: .35; }
      17%, 35%, 54%, 68% { opacity: 1; }
      25%, 43%, 61% { opacity: .6; }
    }
  </style>`;

// Custom lettering keeps the dot accents and kerning independent of installed fonts.
function wordmark() {
  return `<g transform="translate(0 132) scale(1.27)" fill="var(--ink)">
    <path d="M0 86V0H28V12Q37-2 56-2C76-2 87 10 87 32V86H58V39Q58 23 45 23Q29 23 29 43V86Z"/>
    <path fill-rule="evenodd" d="M94 43a47 45 0 1 0 94 0a47 45 0 1 0-94 0M123 43a18 21 0 1 0 36 0a18 21 0 1 0-36 0"/>
    <path d="M203-19 232-25V0H253V23H232V51Q232 63 243 63H253V86H237Q203 86 203 54V23H192V0H203Z"/>
    <path d="M263 0H292V84Q292 117 258 117H245V94H252Q263 94 263 83Z"/>
    <path d="M304 0H333V86H304Z"/>
    <path d="M345-32H374V30L400 0H434L400 37L436 86H401L380 56L374 63V86H345Z"/>
    <circle cx="277.5" cy="-24" r="15"/>
    <path fill="var(--accent)" d="M318.5-43Q321-27 337-24Q321-21 318.5-5Q316-21 300-24Q316-27 318.5-43Z"/>
  </g>`;
}

// Two arcs share a center, so the orbit can pass behind the hand and across its base.
function arc(front) {
  const direction = front ? -1 : 1;
  return `M${direction * rx} 0a${rx} ${ry} 0 0 0 ${-direction * 2 * rx} 0`;
}

function scene() {
  return `<g transform="translate(732 77)">
      <g class="planet">
        <image href="${planet}" x="-54" y="-54" width="108" height="108" transform="rotate(15)"/>
      </g>
    </g>
    <g transform="${orbit}">
      <ellipse rx="264" ry="105" stroke="var(--ring)" stroke-width="1.4" fill="none" opacity=".32"/>
      <path d="${arc(false)}" fill="none" stroke="url(#orbit)" stroke-width="3" opacity=".57"/>
      <circle cx="114" cy="130" r="7" fill="url(#bead)"/>
      <circle cx="-249" cy="-35" r="5" fill="var(--accent)"/>
      <use href="#rocket" class="far" opacity="0"/>
    </g>
    <g transform="translate(908 165)">
      <g class="hand">
        <image href="${hand}" x="-136" y="-136" width="272" height="272" transform="rotate(-18)" filter="url(#shadow)"/>
      </g>
    </g>
    <g transform="${orbit}">
      <path d="${arc(true)}" stroke="url(#orbit)" fill="none" stroke-width="6" opacity=".55" filter="url(#soft)"/>
      <path d="${arc(true)}" stroke="url(#orbit)" fill="none" stroke-width="3.5"/>
      <path d="${arc(true)}" stroke="white" fill="none" stroke-width="1.5" opacity=".86"/>
      <use href="#rocket" class="near" transform="${pose(30)}"/>
    </g>`;
}

function render() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 336" width="1200" height="336" role="img" aria-labelledby="title desc">
  <!-- Generated by tools/build-header.mjs. Fluent Emoji © Microsoft Corporation, MIT license in icons/fluent/LICENSE. -->
  <title id="title">Hi, I’m notjik — Pavel Rodin</title>
  <desc id="desc">A waving hand with a small rocket in orbit and a ringed planet.</desc>
  ${theme}
  ${motion}
  <defs>
    <radialGradient id="bead" cx=".3" cy=".25" r=".77">
      <stop stop-color="#fff"/><stop offset=".47" stop-color="var(--moon)"/><stop offset="1" stop-color="#8152e5"/>
    </radialGradient>
    <linearGradient id="orbit">
      <stop stop-color="var(--path-start)"/><stop offset=".5" stop-color="var(--path-mid)"/><stop offset="1" stop-color="var(--path-end)"/>
    </linearGradient>
    <linearGradient id="flame">
      <stop stop-color="#ff5e93" stop-opacity="0"/><stop offset=".68" stop-color="#ff815e"/><stop offset="1" stop-color="#ffed8e"/>
    </linearGradient>
    <filter id="soft" x="-30%" y="-40%" width="160%" height="180%"><feGaussianBlur stdDeviation="3"/></filter>
    <filter id="shadow" x="-30%" y="-30%" width="160%" height="170%">
      <feDropShadow dx="0" dy="12" stdDeviation="12" flood-color="var(--shadow)" flood-opacity=".33"/>
    </filter>
    <g id="rocket">
      <path class="exhaust" d="M-89-12Q-63-4-30-9V8Q-62 6-89-12" fill="url(#flame)" opacity=".35"/>
      <image href="${rocket}" x="-43" y="-43" width="86" height="86" transform="rotate(45)"/>
    </g>
  </defs>
  <g>
    <g fill="var(--dust)" opacity=".68">
      <circle cx="634" cy="93" r="3"/>
      <circle cx="690" cy="146" r="2.2"/><circle cx="824" cy="56" r="2.6"/>
      <circle cx="836" cy="289" r="2.7"/><circle cx="1077" cy="268" r="3"/>
      <circle cx="1154" cy="52" r="2.5"/><circle cx="1125" cy="224" r="1.8"/>
      <circle cx="628" cy="280" r="2.2"/><circle cx="692" cy="299" r="1.8"/>
    </g>
    <circle cx="1145" cy="244" r="14" fill="url(#bead)"/>
    <circle cx="753" cy="221" r="9" fill="url(#bead)"/>
    <circle cx="1014" cy="41" r="6" fill="var(--accent)"/>
    <g font-family="Trebuchet MS,Arial,sans-serif" font-weight="bold">
      <text x="0" y="79" font-size="55" letter-spacing="-1.8" fill="var(--hello)">Hi, I’m</text>
      ${wordmark()}
      <path d="M4 299l11-30m6 30 11-30" stroke="var(--hello)" stroke-width="6.5" stroke-linecap="round"/>
      <text x="49" y="300" font-size="45" textLength="238" lengthAdjust="spacingAndGlyphs" fill="var(--ink)">Pavel Rodin</text>
    </g>
    ${scene()}
  </g>
</svg>
`;
}

writeFileSync(new URL('../header.svg', import.meta.url), render());
