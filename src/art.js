/**
 * art.js — original procedural SVG cover artwork for every project card.
 * Each project gets a bespoke, animated data-art illustration built from
 * vector primitives (no external images, crisp at any resolution).
 */

const esc = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const P = (cx, cy, r, deg) => {
  const a = (deg * Math.PI) / 180;
  return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
};

function openArt(project) {
  const u = project.id.replace(/[^a-z0-9]/g, '');
  const c1 = project.color;
  const c2 = project.color2 || '#ffffff';
  const alt = `${project.title} — ${project.category} illustration`;
  return {
    u,
    c1,
    c2,
    start: `<svg class="project-art" viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(alt)}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="${u}-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#070b18"/><stop offset=".5" stop-color="#0a1022"/><stop offset="1" stop-color="${c1}" stop-opacity=".3"/>
        </linearGradient>
        <radialGradient id="${u}-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stop-color="${c1}" stop-opacity=".75"/><stop offset=".5" stop-color="${c2}" stop-opacity=".2"/><stop offset="1" stop-color="${c1}" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="${u}-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/>
        </linearGradient>
        <linearGradient id="${u}-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${c1}" stop-opacity=".5"/><stop offset="1" stop-color="${c1}" stop-opacity="0"/>
        </linearGradient>
        <linearGradient id="${u}-line" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="${c1}" stop-opacity="0"/><stop offset=".5" stop-color="${c1}"/><stop offset="1" stop-color="${c2}" stop-opacity="0"/>
        </linearGradient>
        <pattern id="${u}-grid" width="36" height="36" patternUnits="userSpaceOnUse">
          <path d="M 36 0 L 0 0 0 36" fill="none" stroke="#ffffff" stroke-opacity=".06" stroke-width="1"/>
        </pattern>
        <filter id="${u}-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="22"/></filter>
      </defs>
      <rect width="800" height="450" fill="url(#${u}-bg)"/>
      <rect width="800" height="450" fill="url(#${u}-grid)"/>
      <ellipse cx="400" cy="225" rx="300" ry="185" fill="url(#${u}-glow)" opacity=".45"/>
    `,
  };
}

const label = (x, y, text, opts = {}) => {
  const { size = 11, fill = '#ffffff', opacity = 0.68, anchor = 'start', spacing = 2 } = opts;
  return `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" fill-opacity="${opacity}" text-anchor="${anchor}" letter-spacing="${spacing}" font-family="'JetBrains Mono', ui-monospace, monospace">${esc(text)}</text>`;
};

const artLens = (p) => {
  const { u, c1, c2, start } = openArt(p);
  const nodes = [0, 60, 120, 180, 240, 300].map((deg, i) => {
    const [x, y] = P(400, 225, 158, deg - 90);
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="11" fill="#08101c" stroke="url(#${u}-grad)" stroke-width="2"/>
      <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.5" fill="${i % 2 ? c2 : c1}"/>`;
  }).join('');

  const spokes = [0, 60, 120, 180, 240, 300].map((deg) => {
    const [x, y] = P(400, 225, 104, deg + 30);
    return `<line x1="400" y1="225" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${c1}" stroke-opacity=".35" stroke-width="1"/>`;
  }).join('');

  return `${start}
    <circle cx="400" cy="225" r="190" fill="url(#${u}-glow)" filter="url(#${u}-blur)" opacity=".55"/>
    <g class="art-spin" style="transform-origin:400px 225px">
      <circle cx="400" cy="225" r="158" fill="none" stroke="url(#${u}-grad)" stroke-width="1.5" stroke-dasharray="4 11"/>
      <circle cx="400" cy="225" r="132" fill="none" stroke="${c1}" stroke-opacity=".22" stroke-width="1"/>
      <path d="M400 67 A158 158 0 0 1 558 225" fill="none" stroke="url(#${u}-grad)" stroke-width="4" stroke-linecap="round"/>
      <path d="M400 383 A158 158 0 0 1 242 225" fill="none" stroke="url(#${u}-grad)" stroke-width="4" stroke-linecap="round"/>
      ${nodes}
    </g>
    <g class="art-spin-rev" style="transform-origin:400px 225px">
      <circle cx="400" cy="225" r="104" fill="none" stroke="${c2}" stroke-opacity=".35" stroke-width="1.2" stroke-dasharray="40 14 6 14"/>
      <path d="M400 121 A104 104 0 0 1 490 173" fill="none" stroke="${c2}" stroke-width="2" stroke-linecap="round" stroke-opacity=".8"/>
    </g>
    ${spokes}
    <g class="art-breathe" style="transform-origin:400px 225px">
      <circle cx="400" cy="225" r="72" fill="#07111d" stroke="url(#${u}-grad)" stroke-width="2.5"/>
      <circle cx="400" cy="225" r="58" fill="none" stroke="${c1}" stroke-opacity=".3" stroke-width="1"/>
      <path d="M374 226 l17 17 l33 -38" fill="none" stroke="url(#${u}-grad)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
    <path d="M70 88 h110" stroke="url(#${u}-line)" stroke-width="1.5"/>
    ${label(70, 78, 'EVIDENCE GRAPH', { size: 11, fill: c1, opacity: 0.9 })}
    ${label(70, 108, '4 AGENTS · 60 CASES · 675 RECORDS', { size: 10, opacity: 0.5 })}
    ${label(730, 390, 'ROOT CAUSE / 98.4%', { size: 11, fill: c1, opacity: 0.85, anchor: 'end' })}
  </svg>`;
};

const artCharts = (p) => {
  const { u, c1, c2, start } = openArt(p);
  const bars = [78, 116, 96, 150, 132, 188, 164, 214].map((h, i) => {
    const x = 76 + i * 44;
    return `<rect x="${x}" y="${330 - h}" width="22" height="${h}" rx="5" fill="url(#${u}-grad)" opacity="${0.3 + i * 0.085}"/>`;
  }).join('');

  return `${start}
    <g opacity=".9">
      <rect x="58" y="70" width="150" height="58" rx="12" fill="#0d1528" stroke="#ffffff" stroke-opacity=".1"/>
      <rect x="200" y="70" width="150" height="58" rx="12" fill="#0d1528" stroke="${c1}" stroke-opacity=".45"/>
      <rect x="342" y="70" width="150" height="58" rx="12" fill="#0d1528" stroke="#ffffff" stroke-opacity=".1"/>
      ${label(74, 92, 'REVENUE', { size: 9, opacity: 0.5 })}
      ${label(74, 114, '$1.28M', { size: 18, fill: '#fff', opacity: 0.95, spacing: 0 })}
      ${label(216, 92, 'FORECAST', { size: 9, opacity: 0.5 })}
      ${label(216, 114, '+24.6%', { size: 18, fill: c1, opacity: 1, spacing: 0 })}
      ${label(358, 92, 'ANOMALIES', { size: 9, opacity: 0.5 })}
      ${label(358, 114, '03', { size: 18, fill: '#fff', opacity: 0.95, spacing: 0 })}
    </g>
    <line x1="64" y1="356" x2="520" y2="356" stroke="#ffffff" stroke-opacity=".18"/>
    <line x1="64" y1="250" x2="520" y2="250" stroke="#ffffff" stroke-opacity=".07" stroke-dasharray="3 6"/>
    <line x1="64" y1="300" x2="520" y2="300" stroke="#ffffff" stroke-opacity=".07" stroke-dasharray="3 6"/>
    ${bars}
    <path d="M84 300 C150 280 180 236 244 250 S334 178 398 194 S478 130 512 118 L512 356 L84 356 Z" fill="url(#${u}-fade)" opacity=".55"/>
    <path class="art-flow" d="M84 300 C150 280 180 236 244 250 S334 178 398 194 S478 130 512 118" fill="none" stroke="url(#${u}-grad)" stroke-width="3.5" stroke-linecap="round"/>
    <circle cx="512" cy="118" r="7" fill="${c2}"/>
    <circle cx="512" cy="118" r="16" fill="none" stroke="${c2}" stroke-opacity=".4" class="art-pulse" style="transform-origin:512px 118px"/>
    <g>
      <circle cx="646" cy="176" r="64" fill="none" stroke="#ffffff" stroke-opacity=".1" stroke-width="18"/>
      <circle cx="646" cy="176" r="64" fill="none" stroke="url(#${u}-grad)" stroke-width="18" stroke-dasharray="296 402" stroke-linecap="round" transform="rotate(-90 646 176)"/>
      <text x="646" y="176" text-anchor="middle" font-family="'Space Grotesk', sans-serif" font-weight="700" font-size="27" fill="#fff">74%</text>
      ${label(646, 198, 'MODEL FIT', { size: 9, anchor: 'middle', opacity: 0.55 })}
    </g>
    <g opacity=".9">
      <rect x="562" y="276" width="170" height="92" rx="12" fill="#0d1528" stroke="#ffffff" stroke-opacity=".1"/>
      ${[42, 64, 34, 80, 58, 92, 70].map((h, i) => `<rect x="${580 + i * 20}" y="${350 - h * 0.62}" width="10" height="${h * 0.62}" rx="3" fill="${i % 3 === 0 ? c2 : c1}" opacity="${0.4 + i * 0.08}"/>`).join('')}
      ${label(580, 294, 'SEGMENTS', { size: 9, opacity: 0.5 })}
    </g>
    ${label(64, 400, 'AUTO-GENERATED ANALYTICS REPORT', { size: 10, fill: c1, opacity: 0.85 })}
  </svg>`;
};

const artVision = (p) => {
  const { u, c1, c2, start } = openArt(p);
  const box = (x, y, w, h, name, conf, color) => `
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}" fill-opacity=".08"/>
    <path d="M${x + 16} ${y} H${x} V${y + 16} M${x + w - 16} ${y} H${x + w} V${y + 16} M${x + 16} ${y + h} H${x} V${y + h - 16} M${x + w - 16} ${y + h} H${x + w} V${y + h - 16}" fill="none" stroke="${color}" stroke-width="2.5"/>
    <rect x="${x}" y="${y - 24}" width="${name.length * 7.2 + 54}" height="21" rx="5" fill="${color}"/>
    <text x="${x + 8}" y="${y - 9}" font-size="11" font-weight="700" fill="#04101a" font-family="'JetBrains Mono', monospace">${esc(name)} ${conf}</text>`;

  return `${start}
    <rect x="52" y="56" width="580" height="338" rx="16" fill="#070d1b" stroke="#ffffff" stroke-opacity=".12"/>
    <rect x="52" y="56" width="580" height="30" rx="16" fill="#0c1426"/>
    <circle cx="74" cy="71" r="4" fill="#f87171"/><circle cx="89" cy="71" r="4" fill="#fbbf24"/><circle cx="104" cy="71" r="4" fill="#34d399"/>
    ${label(124, 75, 'visionscope / live-inference.mp4', { size: 10, opacity: 0.5 })}
    <g opacity=".55">
      <path d="M52 300 H632 M52 336 H632 M52 270 H632" stroke="#fff" stroke-opacity=".1"/>
      <path d="M150 86 L40 394 M300 86 L250 394 M450 86 L460 394 M600 86 L680 394" stroke="${c1}" stroke-opacity=".18"/>
    </g>
    <!-- abstract street scene -->
    <g transform="translate(140 150)">
      <circle cx="86" cy="44" r="28" fill="${c1}" opacity=".35"/>
      <path d="M36 196 V104 C36 62 68 40 86 40 C104 40 136 62 136 104 V196 Z" fill="${c1}" opacity=".22" stroke="${c1}" stroke-opacity=".7" stroke-width="1.5"/>
    </g>
    <g transform="translate(350 214)">
      <rect x="0" y="34" width="190" height="72" rx="20" fill="${c2}" opacity=".18" stroke="${c2}" stroke-opacity=".65" stroke-width="1.5"/>
      <path d="M38 34 C46 4 96 4 106 34" fill="none" stroke="${c2}" stroke-opacity=".65" stroke-width="1.5"/>
      <circle cx="48" cy="108" r="18" fill="#0a1022" stroke="${c2}" stroke-width="2"/>
      <circle cx="142" cy="108" r="18" fill="#0a1022" stroke="${c2}" stroke-width="2"/>
    </g>
    ${box(116, 150, 150, 240, 'person', '0.98', c1)}
    ${box(332, 190, 232, 190, 'vehicle', '0.94', c2)}
    <g class="art-scan" style="transform-origin:342px 225px">
      <line x1="66" y1="210" x2="618" y2="210" stroke="${c2}" stroke-width="2" stroke-opacity=".8"/>
      <rect x="66" y="196" width="552" height="22" fill="url(#${u}-fade)" opacity=".35" transform="rotate(180 342 207)"/>
    </g>
    <g>
      <rect x="654" y="56" width="96" height="338" rx="16" fill="#0a1122" stroke="#ffffff" stroke-opacity=".12"/>
      ${label(702, 88, 'CLASSES', { size: 9, anchor: 'middle', opacity: 0.5 })}
      ${[
        ['person', 92, c1],
        ['vehicle', 52, c2],
        ['laptop', 36, '#a78bfa'],
        ['bottle', 22, '#fbbf24'],
      ].map(([n, v, col], i) => `<g transform="translate(670 ${112 + i * 62})">
        <rect width="64" height="48" rx="9" fill="#0d1528" stroke="${col}" stroke-opacity=".4"/>
        <text x="32" y="22" text-anchor="middle" font-size="16" font-weight="700" fill="${col}" font-family="'Space Grotesk', sans-serif">${v}</text>
        ${label(32, 39, n.toUpperCase(), { size: 7, anchor: 'middle', opacity: 0.55, spacing: 0.5 })}
      </g>`).join('')}
    </g>
    ${label(64, 420, 'YOLOv8 · REAL-TIME OBJECT INTELLIGENCE', { size: 10, fill: c1, opacity: 0.8 })}
  </svg>`;
};

const artDocumind = (p) => {
  const { u, c1, c2, start } = openArt(p);
  const doc = (x, y, w, h, rot, op) => `<g transform="rotate(${rot} ${x + w / 2} ${y + h / 2})" opacity="${op}">
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="#0d1528" stroke="${c1}" stroke-opacity=".4"/>
      <path d="M${x + w - 26} ${y} v26 h26" fill="none" stroke="${c1}" stroke-opacity=".5"/>
      ${[0, 1, 2, 3, 4].map((i) => `<rect x="${x + 16}" y="${y + 40 + i * 18}" width="${w - 32 - (i % 2) * 22}" height="6" rx="3" fill="#fff" fill-opacity="${0.24 - i * 0.03}"/>`).join('')}
    </g>`;
  const links = [
    'M206 250 C258 250 268 220 322 220',
    'M206 270 C262 270 270 300 322 300',
    'M478 232 C522 232 522 180 566 180',
    'M478 268 C522 268 522 330 566 330',
  ];
  return `${start}
    ${doc(116, 122, 104, 138, -12, 0.35)}
    ${doc(100, 108, 112, 148, -5, 0.6)}
    ${doc(86, 92, 124, 162, 2, 1)}
    <g class="art-spin" style="transform-origin:400px 256px">
      <circle cx="400" cy="256" r="64" fill="#081120" stroke="url(#${u}-grad)" stroke-width="2"/>
      <circle cx="400" cy="256" r="86" fill="none" stroke="${c1}" stroke-opacity=".3" stroke-dasharray="5 10"/>
    </g>
    <g transform="translate(400 256)">
      <path d="M-26 -8 h14 l8 -12 h18 l8 12 h16 v30 h-18 l-8 12 h-18 l-8 -12 h-14 z" fill="url(#${u}-grad)" opacity=".9"/>
      <text x="5" y="15" text-anchor="middle" font-size="14" font-weight="700" fill="#06111f" font-family="'JetBrains Mono', monospace">AI</text>
    </g>
    ${links.map((d) => `<path d="${d}" fill="none" stroke="${c2}" stroke-opacity=".28" stroke-width="1.5"/><path class="art-flow" d="${d}" fill="none" stroke="url(#${u}-grad)" stroke-width="2.5" stroke-linecap="round"/>`).join('')}
    <g class="art-float" style="transform-origin:650px 180px">
      <rect x="556" y="142" width="164" height="70" rx="18" fill="#0d1528" stroke="${c1}" stroke-opacity=".45"/>
      <path d="M576 212 l-6 18 l22 -18" fill="#0d1528" stroke="${c1}" stroke-opacity=".45"/>
      ${label(574, 168, 'CITE · PAGE 14', { size: 9, fill: c1, opacity: 0.9 })}
      <rect x="574" y="180" width="108" height="6" rx="3" fill="#fff" fill-opacity=".3"/>
      <rect x="574" y="192" width="72" height="6" rx="3" fill="#fff" fill-opacity=".18"/>
    </g>
    <g class="art-float-delayed" style="transform-origin:650px 330px">
      <rect x="556" y="292" width="164" height="70" rx="18" fill="#0d1528" stroke="${c2}" stroke-opacity=".4"/>
      <path d="M700 362 l6 18 l-22 -18" fill="#0d1528" stroke="${c2}" stroke-opacity=".4"/>
      ${label(574, 318, 'CONFIDENCE · 0.94', { size: 9, fill: c2, opacity: 0.9 })}
      <rect x="574" y="330" width="94" height="6" rx="3" fill="#fff" fill-opacity=".3"/>
      <rect x="574" y="342" width="120" height="6" rx="3" fill="#fff" fill-opacity=".18"/>
    </g>
    ${label(64, 410, 'PDF → CHUNK → EMBED → RETRIEVE → ANSWER', { size: 10, fill: c1, opacity: 0.8 })}
  </svg>`;
};

const artFood = (p) => {
  const { u, c1, c2, start } = openArt(p);
  const pin = (x, y, col, r = 13) => `<path d="M${x} ${y} c-${r * 1.4} -${r * 1.6} -${r * 1.4} -${r * 3.6} 0 -${r * 4.4} c${r * 1.4} .8 ${r * 1.4} ${r * 2.8} 0 ${r * 4.4} z" fill="${col}"/><circle cx="${x}" cy="${y - r * 2.2}" r="${r * 0.45}" fill="#07101d"/>`;
  const agents = [0, 1, 2, 3, 4, 5].map((i) => {
    const x = 110 + (i % 3) * 58;
    const y = 110 + Math.floor(i / 3) * 58;
    return `<rect x="${x}" y="${y}" width="38" height="38" rx="10" fill="#0e1628" stroke="${c1}" stroke-opacity=".4"/><circle cx="${x + 19}" cy="${y + 19}" r="8" fill="${i % 2 ? c2 : c1}" opacity=".85"/>`;
  }).join('');
  return `${start}
    <path d="M70 300 C160 250 220 370 320 300 S470 230 540 270 S650 240 730 160" fill="none" stroke="#ffffff" stroke-opacity=".13" stroke-width="1.5" stroke-dasharray="4 8"/>
    <path d="M70 210 C180 180 200 310 340 220 S500 320 640 120" fill="none" stroke="${c2}" stroke-opacity=".35" stroke-width="10" stroke-linecap="round"/>
    <path d="M90 370 C200 360 250 230 400 260 S560 170 720 250" fill="none" stroke="${c1}" stroke-opacity=".22" stroke-width="10" stroke-linecap="round"/>
    <path class="art-flow" d="M104 320 C210 190 300 344 420 246 S568 120 700 158" fill="none" stroke="url(#${u}-grad)" stroke-width="5" stroke-linecap="round"/>
    ${[0, 1, 2, 3, 4, 5].map((i) => {
      const [x, y] = [
        [104, 320],
        [230, 258],
        [330, 300],
        [420, 246],
        [568, 162],
        [700, 158],
      ][i];
      return `<circle cx="${x}" cy="${y}" r="7" fill="#0a1122" stroke="url(#${u}-grad)" stroke-width="3"/><circle cx="${x}" cy="${y}" r="2.4" fill="${c2}"/>`;
    }).join('')}
    ${pin(104, 320, c1, 13)}
    ${pin(700, 158, c2, 13)}
    <g>${agents}${label(110, 252, '7 AGENT ARCHITECTURES', { size: 10, fill: c1, opacity: 0.9 })}</g>
    <g transform="translate(580 300)">
      <rect width="164" height="88" rx="16" fill="#0c1426" stroke="#ffffff" stroke-opacity=".12"/>
      ${label(18, 26, 'ROUTE DECISION', { size: 9, opacity: 0.5 })}
      ${[['A', 'HEAVY TRAFFIC', 0.35, c1], ['B', 'BALANCED', 0.88, c2], ['C', 'RAIN RISK', 0.55, '#fbbf24']].map(([k, t, w, col], i) => `<g transform="translate(18 ${38 + i * 16})">
        <text x="0" y="9" font-size="9" font-weight="700" fill="${col}" font-family="'JetBrains Mono', monospace">${k}</text>
        <rect x="16" y="2" width="78" height="5" rx="2.5" fill="#fff" fill-opacity=".1"/>
        <rect x="16" y="2" width="${78 * w}" height="5" rx="2.5" fill="${col}"/>
      </g>`).join('')}
    </g>
    ${label(64, 420, 'PERCEIVE → REASON → ACT → LEARN', { size: 10, fill: c1, opacity: 0.8 })}
  </svg>`;
};

const artQuake = (p) => {
  const { u, c1, c2, start } = openArt(p);
  const cx = 318;
  const cy = 220;
  const ripples = [0, 1, 2, 3].map((i) => `<circle class="art-ripple" style="transform-origin:${cx}px ${cy}px; animation-delay:${i * 0.6}s" cx="${cx}" cy="${cy}" r="${56 + i * 38}" fill="none" stroke="${i % 2 ? c2 : c1}" stroke-width="${2.4 - i * 0.35}" stroke-opacity="${0.75 - i * 0.13}"/>`).join('');
  const units = [
    [144, 118, 'R1'],
    [486, 152, 'R2'],
    [196, 344, 'R3'],
    [456, 322, 'R4'],
    [348, 96, 'R5'],
  ];
  return `${start}
    <g opacity=".6">
      ${[0, 30, 60, 90, 120, 150].map((deg) => {
        const [x, y] = P(cx, cy, 246, deg);
        return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(0)}" y2="${y.toFixed(0)}" stroke="#fff" stroke-opacity=".09"/>`;
      }).join('')}
      <circle cx="${cx}" cy="${cy}" r="246" fill="none" stroke="#fff" stroke-opacity=".08" stroke-dasharray="4 10"/>
    </g>
    ${ripples}
    <circle cx="${cx}" cy="${cy}" r="38" fill="url(#${u}-glow)" filter="url(#${u}-blur)"/>
    <circle cx="${cx}" cy="${cy}" r="12" fill="${c2}"/>
    <path class="art-breathe" style="transform-origin:${cx}px ${cy}px" d="M${cx - 22} ${cy} h14 l10 -26 l16 52 l12 -34 l8 8 h20" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
    ${units.map(([x, y, name], i) => {
      const mx = (x + cx) / 2 + (i % 2 ? 18 : -12);
      const my = (y + cy) / 2 + (i % 2 ? -16 : 14);
      return `<path d="M${cx} ${cy} Q${mx} ${my} ${x} ${y}" fill="none" stroke="${c1}" stroke-opacity=".35" stroke-width="1.5" stroke-dasharray="5 7" class="art-flow"/>
        <g class="art-float" style="transform-origin:${x}px ${y}px; animation-delay:${i * 0.4}s">
          <circle cx="${x}" cy="${y}" r="24" fill="#0c1528" stroke="${i % 2 ? c2 : c1}" stroke-width="2"/>
          <path d="M${x - 8} ${y} h16 M${x} ${y - 8} v16" stroke="${i % 2 ? c2 : c1}" stroke-width="3" stroke-linecap="round"/>
          <text x="${x + 31}" y="${y + 4}" font-size="10" font-weight="700" fill="#fff" fill-opacity=".8" font-family="'JetBrains Mono', monospace">${name}</text>
        </g>`;
    }).join('')}
    <g>
      <rect x="588" y="70" width="160" height="310" rx="16" fill="#0b1324" stroke="#ffffff" stroke-opacity=".12"/>
      ${label(606, 98, 'EARTHGUARD', { size: 12, fill: c1, opacity: 0.95, spacing: 2.5 })}
      ${label(606, 116, 'COMMAND CENTER', { size: 9, opacity: 0.45 })}
      ${label(606, 152, 'RESCUE UNITS', { size: 9, opacity: 0.5 })}
      <text x="606" y="188" font-size="34" font-weight="700" fill="#fff" font-family="'Space Grotesk', sans-serif">05</text>
      ${label(606, 224, 'ASSIGNED TASKS', { size: 9, opacity: 0.5 })}
      <text x="606" y="260" font-size="34" font-weight="700" fill="url(#${u}-grad)" font-family="'Space Grotesk', sans-serif">12</text>
      ${[0.82, 0.64, 0.91, 0.47, 0.73].map((v, i) => `<g transform="translate(606 ${288 + i * 16})">
        <rect width="124" height="6" rx="3" fill="#fff" fill-opacity=".08"/>
        <rect width="${124 * v}" height="6" rx="3" fill="${i % 2 ? c2 : c1}" opacity=".9"/>
      </g>`).join('')}
    </g>
    ${label(64, 420, 'CONTRACT NET · A* ROUTING · GUARDRAILS · 3D SIM', { size: 10, fill: c1, opacity: 0.8 })}
  </svg>`;
};

const artDashboard = (p) => {
  const { u, c1, c2, start } = openArt(p);
  const tiles = [
    ['TOTAL SALES', '$9.7M', c1],
    ['CUSTOMERS', '4,338', c2],
    ['ORDERS', '22.1K', '#ffffff'],
  ];
  const heat = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 12; c++) {
      const v = (Math.sin(r * 2.3 + c * 1.17) + 1) / 2;
      heat.push(`<rect x="${66 + c * 22}" y="${344 + r * 17}" width="16" height="11" rx="2.5" fill="${v > 0.6 ? c1 : c2}" opacity="${0.12 + v * 0.65}"/>`);
    }
  }
  return `${start}
    ${tiles.map(([t, v, col], i) => `<g transform="translate(${58 + i * 150} 62)">
      <rect width="138" height="66" rx="12" fill="#0c1426" stroke="#ffffff" stroke-opacity=".1"/>
      ${label(16, 24, t, { size: 9, opacity: 0.5 })}
      <text x="16" y="52" font-size="23" font-weight="700" fill="${col}" font-family="'Space Grotesk', sans-serif">${v}</text>
    </g>`).join('')}
    <g>
      <rect x="58" y="150" width="330" height="174" rx="14" fill="#0c1426" stroke="#ffffff" stroke-opacity=".1"/>
      ${label(76, 176, 'MONTHLY REVENUE', { size: 9, opacity: 0.5 })}
      ${[0, 1, 2, 3].map((i) => `<line x1="76" y1="${204 + i * 28}" x2="370" y2="${204 + i * 28}" stroke="#fff" stroke-opacity=".07"/>`).join('')}
      ${[58, 82, 74, 102, 96, 118, 110, 134, 122, 144].map((h, i) => `<rect x="${80 + i * 29}" y="${306 - h}" width="16" height="${h}" rx="4" fill="url(#${u}-grad)" opacity="${0.35 + i * 0.06}"/>`).join('')}
      <path class="art-flow" d="M88 268 C130 252 164 238 210 226 S286 212 322 192 S354 178 364 174" fill="none" stroke="${c2}" stroke-width="3" stroke-linecap="round"/>
    </g>
    <g>
      <rect x="410" y="150" width="160" height="174" rx="14" fill="#0c1426" stroke="#ffffff" stroke-opacity=".1"/>
      ${label(426, 176, 'CATEGORY MIX', { size: 9, opacity: 0.5 })}
      <circle cx="490" cy="244" r="48" fill="none" stroke="#fff" stroke-opacity=".09" stroke-width="20"/>
      <circle cx="490" cy="244" r="48" fill="none" stroke="${c1}" stroke-width="20" stroke-dasharray="150 302" transform="rotate(-90 490 244)"/>
      <circle cx="490" cy="244" r="48" fill="none" stroke="${c2}" stroke-width="20" stroke-dasharray="86 302" stroke-dashoffset="-150" transform="rotate(-90 490 244)"/>
      <text x="490" y="250" text-anchor="middle" font-size="18" font-weight="700" fill="#fff" font-family="'Space Grotesk', sans-serif">58%</text>
      ${label(426, 310, 'TOP QUARTILE', { size: 9, fill: c1, opacity: 0.9 })}
    </g>
    <g>
      <rect x="590" y="62" width="152" height="262" rx="14" fill="#0c1426" stroke="#ffffff" stroke-opacity=".1"/>
      ${label(606, 88, 'SALES BY REGION', { size: 9, opacity: 0.5 })}
      ${[
        ['UNITED KINGDOM', 0.92, c1],
        ['GERMANY', 0.46, c2],
        ['FRANCE', 0.38, c2],
        ['EIRE', 0.28, c2],
        ['SPAIN', 0.17, c2],
        ['NETHERLANDS', 0.14, c2],
      ].map(([n, v, col], i) => `<g transform="translate(606 ${112 + i * 34})">
        <text x="0" y="0" font-size="8.5" fill="#fff" fill-opacity=".62" font-family="'JetBrains Mono', monospace">${n}</text>
        <rect y="8" width="120" height="7" rx="3.5" fill="#fff" fill-opacity=".08"/>
        <rect y="8" width="${120 * v}" height="7" rx="3.5" fill="${col}" opacity=".9"/>
      </g>`).join('')}
    </g>
    <g>
      <rect x="58" y="338" width="530" height="82" rx="14" fill="#0c1426" stroke="#ffffff" stroke-opacity=".1"/>
      ${label(76, 358, 'CUSTOMER ACTIVITY HEATMAP', { size: 9, opacity: 0.5 })}
      ${heat.join('')}
    </g>
    ${label(748, 410, 'POWER BI + PYSPARK', { size: 10, fill: c1, opacity: 0.85, anchor: 'end' })}
  </svg>`;
};

const artDevscope = (p) => {
  const { u, c1, c2, start } = openArt(p);
  const cells = [];
  for (let col = 0; col < 26; col++) {
    for (let row = 0; row < 7; row++) {
      const v = (Math.sin(col * 0.7 + row * 1.3) + Math.cos(col * 1.9 - row * 0.8) + 2) / 4;
      const op = v > 0.72 ? 0.95 : v > 0.52 ? 0.55 : v > 0.34 ? 0.25 : 0.08;
      cells.push(`<rect x="${66 + col * 16}" y="${238 + row * 16}" width="11" height="11" rx="2.5" fill="${v > 0.72 ? c2 : c1}" opacity="${op}"/>`);
    }
  }
  const radarPts = (r) => [0, 60, 120, 180, 240, 300].map((deg) => P(660, 178, r, deg - 90).map((n) => n.toFixed(1)).join(',')).join(' ');
  return `${start}
    <g>
      <rect x="58" y="58" width="360" height="150" rx="16" fill="#0c1426" stroke="#ffffff" stroke-opacity=".1"/>
      <circle cx="104" cy="108" r="24" fill="url(#${u}-grad)"/>
      <text x="104" y="114" text-anchor="middle" font-size="16" font-weight="700" fill="#0a0f1f" font-family="'Space Grotesk', sans-serif">AR</text>
      <text x="142" y="104" font-size="20" font-weight="700" fill="#fff" font-family="'Space Grotesk', sans-serif">AreefRasool</text>
      ${label(142, 126, 'GITHUB PORTFOLIO INTELLIGENCE', { size: 9, fill: c1, opacity: 0.85 })}
      ${[0.9, 0.66, 0.8, 0.52].map((v, i) => `<g transform="translate(78 ${164 + i * 0})">${''}</g>`).join('')}
      ${label(78, 184, 'REPOS', { size: 9, opacity: 0.45 })}
      <text x="78" y="200" font-size="12" font-weight="700" fill="#fff" font-family="'JetBrains Mono', monospace">18</text>
      ${label(158, 184, 'LANGUAGES', { size: 9, opacity: 0.45 })}
      <text x="158" y="200" font-size="12" font-weight="700" fill="#fff" font-family="'JetBrains Mono', monospace">07</text>
      ${label(254, 184, 'CONTRIBUTIONS', { size: 9, opacity: 0.45 })}
      <text x="254" y="200" font-size="12" font-weight="700" fill="#fff" font-family="'JetBrains Mono', monospace">119+</text>
    </g>
    <g class="art-spin-slow" style="transform-origin:660px 178px">
      <polygon points="${radarPts(92)}" fill="none" stroke="${c1}" stroke-opacity=".25"/>
      <polygon points="${radarPts(60)}" fill="none" stroke="${c1}" stroke-opacity=".18"/>
      <polygon points="${radarPts(30)}" fill="none" stroke="${c1}" stroke-opacity=".12"/>
    </g>
    <polygon points="${[74, 52, 84, 40, 62, 70].map((v, i) => P(660, 178, v, i * 60 - 90).map((n) => n.toFixed(1)).join(',')).join(' ')}" fill="url(#${u}-grad)" fill-opacity=".32" stroke="url(#${u}-grad)" stroke-width="2.5"/>
    <text x="660" y="168" text-anchor="middle" font-size="42" font-weight="700" fill="#fff" font-family="'Space Grotesk', sans-serif">A+</text>
    ${label(660, 190, 'PORTFOLIO GRADE', { size: 9, anchor: 'middle', opacity: 0.55 })}
    ${label(472, 96, 'SCORE 94 / 100', { size: 10, fill: c1, opacity: 0.9 })}
    <g>
      <rect x="58" y="222" width="684" height="162" rx="16" fill="#0c1426" stroke="#ffffff" stroke-opacity=".1"/>
      ${cells.join('')}
      ${label(66, 380, 'ACTIVITY · LAST 12 MONTHS', { size: 9, opacity: 0.5 })}
      ${[0.22, 0.4, 0.6, 0.85].map((o, i) => `<rect x="${560 + i * 24}" y="370" width="11" height="11" rx="2.5" fill="${c2}" opacity="${o}"/>`).join('')}
      ${label(672, 380, 'MORE', { size: 8, opacity: 0.45 })}
    </g>
    ${label(58, 418, 'RECRUITER-STYLE GITHUB REPORT CARD', { size: 10, fill: c1, opacity: 0.8 })}
  </svg>`;
};

const artResume = (p) => {
  const { u, c1, c2, start } = openArt(p);
  return `${start}
    <ellipse cx="270" cy="230" rx="200" ry="160" fill="url(#${u}-glow)" filter="url(#${u}-blur)" opacity=".35"/>
    <g transform="rotate(-4 280 225)">
      <rect x="138" y="56" width="286" height="356" rx="16" fill="#0e1628" stroke="#ffffff" stroke-opacity=".16"/>
      <path d="M366 56 h42 l16 16 v34 h-58 z" fill="#131d33" stroke="#ffffff" stroke-opacity=".12"/>
      <circle cx="186" cy="118" r="24" fill="url(#${u}-grad)"/>
      <rect x="226" y="100" width="118" height="11" rx="5.5" fill="#fff" fill-opacity=".8"/>
      <rect x="226" y="122" width="84" height="8" rx="4" fill="${c1}" fill-opacity=".8"/>
      ${label(166, 176, 'EXPERIENCE', { size: 9, fill: c1, opacity: 0.9 })}
      ${[0, 1, 2].map((i) => `<rect x="166" y="${192 + i * 22}" width="${i === 2 ? 154 : 216}" height="8" rx="4" fill="#fff" fill-opacity="${0.24 - i * 0.04}"/>`).join('')}
      ${label(166, 278, 'SKILLS DETECTED', { size: 9, fill: c1, opacity: 0.9 })}
      ${['Python', 'PyTorch', 'LangChain', 'SQL', 'React', 'Three.js'].map((s, i) => {
        const x = 166 + [0, 66, 138, 0, 66, 148][i];
        const y = 292 + (i > 2 ? 30 : 0);
        return `<rect x="${x}" y="${y}" width="${[58, 58, 76, 42, 48, 64][i]}" height="21" rx="10.5" fill="${i % 2 ? c2 : c1}" fill-opacity=".18" stroke="${i % 2 ? c2 : c1}" stroke-opacity=".5"/><text x="${x + [29, 29, 38, 21, 24, 32][i]}" y="${y + 14}" text-anchor="middle" font-size="9" font-weight="600" fill="#fff" font-family="'JetBrains Mono', monospace">${s}</text>`;
      }).join('')}
      <rect x="166" y="356" width="196" height="8" rx="4" fill="#fff" fill-opacity=".16"/>
      <rect class="art-scan" style="transform-origin:280px 225px" x="146" y="230" width="270" height="3" fill="${c2}" opacity=".75"/>
    </g>
    <g>
      <rect x="492" y="76" width="244" height="298" rx="20" fill="#0b1324" stroke="#ffffff" stroke-opacity=".13"/>
      ${label(514, 104, 'ATS COMPATIBILITY', { size: 10, opacity: 0.55 })}
      <circle cx="614" cy="210" r="74" fill="none" stroke="#fff" stroke-opacity=".09" stroke-width="16"/>
      <circle cx="614" cy="210" r="74" fill="none" stroke="url(#${u}-grad)" stroke-width="16" stroke-linecap="round" stroke-dasharray="430 465" transform="rotate(-90 614 210)"/>
      <text x="614" y="206" text-anchor="middle" font-size="44" font-weight="700" fill="#fff" font-family="'Space Grotesk', sans-serif">92</text>
      ${label(614, 228, 'ATS SCORE', { size: 9, anchor: 'middle', opacity: 0.5 })}
      ${label(514, 320, 'ROLE MATCH', { size: 9, opacity: 0.5 })}
      <rect x="514" y="330" width="200" height="7" rx="3.5" fill="#fff" fill-opacity=".08"/>
      <rect x="514" y="330" width="172" height="7" rx="3.5" fill="${c1}"/>
      ${label(514, 356, '+14 SKILLS · 6 SUGGESTIONS', { size: 9, fill: c1, opacity: 0.9 })}
    </g>
    ${label(64, 420, 'PDF → PARSE → SCORE → IMPROVE', { size: 10, fill: c1, opacity: 0.8 })}
  </svg>`;
};

const artCircuit = (p) => {
  const { u, c1, c2, start } = openArt(p);
  const trace = (x1, y1, x2, y2, mid) => {
    const d = mid === 'h' ? `M${x1} ${y1} H${x2} V${y2}` : `M${x1} ${y1} V${y2} H${x2}`;
    return `<path d="${d}" fill="none" stroke="${c1}" stroke-opacity=".38" stroke-width="2"/><circle cx="${x2}" cy="${y2}" r="5" fill="#0a1122" stroke="${c2}" stroke-width="2"/>`;
  };
  const bolt = 'M424 98 L338 236 H402 L374 352 L470 198 H404 Z';
  return `${start}
    ${trace(148, 130, 292, 130, 'h')}
    ${trace(148, 190, 292, 190, 'h')}
    ${trace(150, 320, 260, 320, 'h')}
    ${trace(294, 330, 508, 330, 'h')}
    ${trace(510, 130, 654, 130, 'h')}
    ${trace(510, 190, 654, 190, 'h')}
    ${trace(544, 328, 654, 328, 'h')}
    <g class="art-spin" style="transform-origin:402px 226px">
      <circle cx="402" cy="226" r="150" fill="none" stroke="${c2}" stroke-opacity=".3" stroke-width="1.5" stroke-dasharray="42 18 4 18"/>
      <circle cx="402" cy="226" r="138" fill="none" stroke="${c1}" stroke-opacity=".5" stroke-width="7" stroke-dasharray="120 747" stroke-linecap="round" transform="rotate(-130 402 226)"/>
    </g>
    <circle cx="402" cy="226" r="112" fill="#0a1223" stroke="url(#${u}-grad)" stroke-width="2.5"/>
    <circle cx="402" cy="226" r="112" fill="url(#${u}-glow)" opacity=".4"/>
    <path d="${bolt}" fill="url(#${u}-grad)" stroke="#0a1122" stroke-width="4" stroke-linejoin="round"/>
    <g>
      ${label(64, 86, 'VOLTAGE DROP', { size: 10, fill: c1, opacity: 0.9 })}
      <text x="64" y="124" font-size="30" font-weight="700" fill="#fff" font-family="'Space Grotesk', sans-serif">2.4%</text>
      ${[0.7, 0.48, 0.6].map((v, i) => `<g transform="translate(64 ${324 + i * 18})">
        <rect width="170" height="7" rx="3.5" fill="#fff" fill-opacity=".08"/>
        <rect width="${170 * v}" height="7" rx="3.5" fill="${i === 1 ? c2 : c1}"/>
      </g>`).join('')}
      ${label(64, 404, 'AWG · CONDUIT · AMPACITY · BOX FILL', { size: 9, opacity: 0.55 })}
    </g>
    <g>
      <rect x="654" y="88" width="90" height="84" rx="14" fill="#0b1324" stroke="${c1}" stroke-opacity=".4"/>
      ${label(699, 114, 'LOAD', { size: 9, anchor: 'middle', opacity: 0.5 })}
      <text x="699" y="146" text-anchor="middle" font-size="24" font-weight="700" fill="${c2}" font-family="'Space Grotesk', sans-serif">40A</text>
      <rect x="654" y="190" width="90" height="84" rx="14" fill="#0b1324" stroke="#fff" stroke-opacity=".12"/>
      ${label(699, 216, 'WIRE', { size: 9, anchor: 'middle', opacity: 0.5 })}
      <text x="699" y="248" text-anchor="middle" font-size="24" font-weight="700" fill="#fff" font-family="'Space Grotesk', sans-serif">8 AWG</text>
    </g>
    <path class="art-flow" d="M58 226 H120" stroke="url(#${u}-grad)" stroke-width="3" stroke-linecap="round"/>
    ${label(748, 418, 'ENGINEERING COMPLIANCE HUB', { size: 10, fill: c1, opacity: 0.85, anchor: 'end' })}
  </svg>`;
};

const artVault = (p) => {
  const { u, c1, c2, start } = openArt(p);
  const hexes = [];
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 8; c++) {
      const x = 78 + c * 92 + (r % 2) * 46;
      const y = 64 + r * 80;
      hexes.push(`<path d="M${x} ${y - 15} l13 7.5 v16 l-13 7.5 l-13 -7.5 v-16 z" fill="none" stroke="${c1}" stroke-opacity="${(r + c) % 3 === 0 ? 0.22 : 0.09}"/>`);
    }
  }
  return `${start}
    <g>${hexes.join('')}</g>
    <ellipse cx="400" cy="225" rx="210" ry="200" fill="url(#${u}-glow)" filter="url(#${u}-blur)" opacity=".45"/>
    <g class="art-spin" style="transform-origin:400px 225px">
      <circle cx="400" cy="225" r="176" fill="none" stroke="${c1}" stroke-opacity=".3" stroke-width="1.5" stroke-dasharray="2 10"/>
      <circle cx="400" cy="225" r="158" fill="none" stroke="url(#${u}-grad)" stroke-width="3" stroke-dasharray="180 812" stroke-linecap="round"/>
    </g>
    <g class="art-counter" style="transform-origin:400px 225px">
      <circle cx="400" cy="225" r="140" fill="none" stroke="${c2}" stroke-opacity=".25" stroke-width="1.5" stroke-dasharray="64 20 12 20"/>
    </g>
    <path d="M400 92 L508 132 V236 C508 302 462 346 400 368 C338 346 292 302 292 236 V132 Z" fill="#0a1426" stroke="url(#${u}-grad)" stroke-width="2.5"/>
    <path d="M400 110 L490 143 V236 C490 290 452 326 400 346 C348 326 310 290 310 236 V143 Z" fill="${c1}" fill-opacity=".07" stroke="${c2}" stroke-opacity=".22"/>
    <g class="art-breathe" style="transform-origin:400px 228px">
      <rect x="370" y="214" width="60" height="50" rx="10" fill="url(#${u}-grad)"/>
      <path d="M384 214 V198 C384 174 416 174 416 198 V214" fill="none" stroke="${c2}" stroke-width="7" stroke-linecap="round"/>
      <circle cx="400" cy="236" r="6" fill="#07101f"/><rect x="397" y="238" width="6" height="13" rx="3" fill="#07101f"/>
    </g>
    ${label(400, 290, 'VERIFIED ACCESS', { size: 9, anchor: 'middle', fill: c1, opacity: 0.9 })}
    <g>
      <rect x="600" y="98" width="142" height="66" rx="14" fill="#0b1324" stroke="#fff" stroke-opacity=".12"/>
      ${label(618, 124, 'CAMPAIGNS', { size: 9, opacity: 0.5 })}
      <text x="618" y="148" font-size="21" font-weight="700" fill="#fff" font-family="'Space Grotesk', sans-serif">24 active</text>
      <rect x="600" y="180" width="142" height="66" rx="14" fill="#0b1324" stroke="${c1}" stroke-opacity=".4"/>
      ${label(618, 206, 'TOKEN BILLING', { size: 9, opacity: 0.5 })}
      <text x="618" y="230" font-size="21" font-weight="700" fill="${c1}" font-family="'Space Grotesk', sans-serif">1.2M</text>
      <rect x="600" y="262" width="142" height="66" rx="14" fill="#0b1324" stroke="#fff" stroke-opacity=".12"/>
      ${label(618, 288, 'AUDIT LOGS', { size: 9, opacity: 0.5 })}
      <text x="618" y="312" font-size="21" font-weight="700" fill="${c2}" font-family="'Space Grotesk', sans-serif">100%</text>
    </g>
    <g>
      <rect x="60" y="318" width="130" height="58" rx="14" fill="#0b1324" stroke="#fff" stroke-opacity=".12"/>
      ${label(76, 342, 'SESSION', { size: 9, opacity: 0.5 })}
      <text x="76" y="363" font-size="15" font-weight="700" fill="#34d399" font-family="'JetBrains Mono', monospace">● SECURE</text>
    </g>
    ${label(64, 420, 'UONE MODEL 4.0 · VERIFICATION WORKSPACE', { size: 10, fill: c1, opacity: 0.8 })}
  </svg>`;
};

const artThreads = (p) => {
  const { u, c1, c2, start } = openArt(p);
  const lane = (y, name, speed) => `<g>
    <path d="M70 ${y} H352 C404 ${y} 404 225 456 225" fill="none" stroke="${c1}" stroke-opacity=".25" stroke-width="14" stroke-linecap="round"/>
    <path class="art-flow" style="animation-duration:${speed}s" d="M70 ${y} H352 C404 ${y} 404 225 456 225" fill="none" stroke="url(#${u}-grad)" stroke-width="5" stroke-linecap="round"/>
    ${[110, 170, 230, 290].map((x, i) => `<rect x="${x}" y="${y - 12}" width="24" height="24" rx="6" fill="#0b1324" stroke="${i % 2 ? c2 : c1}" stroke-width="2"/>`).join('')}
    ${label(72, y - 22, name, { size: 9, fill: c1, opacity: 0.85 })}
  </g>`;
  return `${start}
    <g>
      ${lane(100, 'SEQUENTIAL', 4)}
      ${lane(162, 'PTHREADS', 2.4)}
      ${lane(288, 'OPENMP', 1.8)}
      ${lane(350, 'MPI', 2.8)}
    </g>
    <circle cx="510" cy="225" r="116" fill="url(#${u}-glow)" filter="url(#${u}-blur)" opacity=".55"/>
    <g class="art-spin" style="transform-origin:510px 225px">
      <circle cx="510" cy="225" r="104" fill="none" stroke="${c1}" stroke-opacity=".35" stroke-dasharray="8 10"/>
      <circle cx="510" cy="225" r="86" fill="none" stroke="${c2}" stroke-opacity=".5" stroke-width="2" stroke-dasharray="60 30 10 30"/>
    </g>
    <g class="art-breathe" style="transform-origin:510px 225px">
      <circle cx="510" cy="225" r="64" fill="#0a1426" stroke="url(#${u}-grad)" stroke-width="2.5"/>
      <rect x="496" y="196" width="28" height="58" rx="6" fill="url(#${u}-grad)"/>
      <rect x="481" y="211" width="58" height="28" rx="6" fill="url(#${u}-grad)"/>
    </g>
    <path d="M610 225 H736" fill="none" stroke="url(#${u}-grad)" stroke-width="4" stroke-linecap="round" class="art-flow"/>
    <g>
      <rect x="650" y="82" width="98" height="64" rx="14" fill="#0b1324" stroke="#fff" stroke-opacity=".12"/>
      ${label(668, 108, 'PATIENTS', { size: 9, opacity: 0.5 })}
      <text x="668" y="132" font-size="21" font-weight="700" fill="#fff" font-family="'Space Grotesk', sans-serif">50K</text>
      <rect x="650" y="304" width="98" height="64" rx="14" fill="#0b1324" stroke="${c1}" stroke-opacity=".4"/>
      ${label(668, 330, 'SPEEDUP', { size: 9, opacity: 0.5 })}
      <text x="668" y="354" font-size="21" font-weight="700" fill="${c1}" font-family="'Space Grotesk', sans-serif">3.8×</text>
    </g>
    ${label(64, 420, 'PARALLEL SMART HOSPITAL QUEUE MANAGEMENT · C', { size: 10, fill: c1, opacity: 0.8 })}
  </svg>`;
};

const ART = {
  lens: artLens,
  charts: artCharts,
  vision: artVision,
  documind: artDocumind,
  food: artFood,
  quake: artQuake,
  dashboard: artDashboard,
  devscope: artDevscope,
  resume: artResume,
  circuit: artCircuit,
  vault: artVault,
  threads: artThreads,
};

export function buildProjectArt(project) {
  const fn = ART[project.art] || artCharts;
  return fn(project);
}
