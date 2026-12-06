import type { NextRequest } from "next/server";

/**
 * Galrton has no photo budget, so every asset is drawn on demand: deterministic
 * SVG art for avatars, banners and post media. Keeping this in a route handler
 * means the demo never ships 404s for /images/*, even on a fresh clone.
 */

const ACCENTS: Record<string, [string, string]> = {
  "avatar-player": ["#00D1B2", "#0b3b36"],
  "avatar-kora": ["#0EA5E9", "#0b2b3d"],
  "avatar-milo": ["#EC4899", "#3b0b23"],
  "avatar-nina": ["#F97316", "#3d1a06"],
};

function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function initials(name: string): string {
  const cleaned = name.replace(/^avatar-/, "").replace(/\.png$/, "").replace(/[-_]+/g, " ");
  const parts = cleaned.split(" ").filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function avatarSvg(name: string): string {
  const seed = hash(name);
  const palette = ACCENTS[name] ?? [
    `hsl(${seed % 360} 62% 56%)`,
    `hsl(${(seed * 7) % 360} 48% 16%)`,
  ];
  const [fg, bg] = palette;
  const text = initials(name);
  const ringOpacity = 0.25 + ((seed >> 5) % 4) * 0.08;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${fg}" stop-opacity="0.92"/>
      <stop offset="55%" stop-color="${bg}"/>
      <stop offset="100%" stop-color="#05070a"/>
    </linearGradient>
    <radialGradient id="glow" cx="30%" cy="24%" r="70%">
      <stop offset="0%" stop-color="${fg}" stop-opacity="${ringOpacity}"/>
      <stop offset="100%" stop-color="${fg}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="256" height="256" fill="url(#g)"/>
  <rect width="256" height="256" fill="url(#glow)"/>
  <g stroke="${fg}" stroke-opacity="0.16" stroke-width="1">
    ${Array.from({ length: 5 }, (_, i) => `<line x1="0" y1="${40 + i * 42}" x2="256" y2="${26 + i * 42}"/>`).join("")}
  </g>
  <text x="128" y="128" text-anchor="middle" dominant-baseline="central"
    font-family="Inter, ui-sans-serif, system-ui, sans-serif"
    font-size="96" font-weight="700" letter-spacing="4"
    fill="#f4fffd" fill-opacity="0.94">${text}</text>
</svg>`;
}

function bannerSvg(): string {
  const buildings = [
    [0, 210, 46, 130],
    [40, 180, 38, 160],
    [72, 232, 30, 108],
    [96, 158, 44, 182],
    [134, 198, 30, 142],
    [158, 132, 52, 208],
    [204, 205, 34, 135],
    [232, 176, 40, 164],
    [266, 220, 26, 120],
    [286, 168, 44, 172],
    [324, 200, 32, 140],
    [350, 186, 26, 154],
    [370, 224, 40, 116],
  ];
  const windows = buildings
    .map(([x, y, w, h], bi) => {
      const cols = Math.max(1, Math.floor(w / 12));
      const rows = Math.max(2, Math.floor(h / 20));
      let out = "";
      for (let c = 0; c < cols; c += 1) {
        for (let r = 0; r < rows; r += 1) {
          if ((c * 7 + r * 13 + bi * 5) % 4 === 0) continue;
          const opacity = 0.18 + (((c + r + bi) % 3) * 0.14);
          out += `<rect x="${x + 5 + c * 11}" y="${y + 9 + r * 18}" width="4" height="6" rx="1" fill="#7ff3e2" fill-opacity="${opacity.toFixed(2)}"/>`;
        }
      }
      return out;
    })
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="400" viewBox="0 0 1200 400">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#04070c"/>
      <stop offset="52%" stop-color="#0b2230"/>
      <stop offset="100%" stop-color="#12605c"/>
    </linearGradient>
    <linearGradient id="haze" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#00d1b2" stop-opacity="0"/>
      <stop offset="100%" stop-color="#00d1b2" stop-opacity="0.30"/>
    </linearGradient>
    <linearGradient id="dark" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#050a0f" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="#050a0f" stop-opacity="0.92"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="400" fill="url(#sky)"/>
  <circle cx="960" cy="92" r="46" fill="#d9fff8" fill-opacity="0.10"/>
  <circle cx="960" cy="92" r="24" fill="#eafffb" fill-opacity="0.22"/>
  <g fill="#cfe9ff" fill-opacity="0.30">
    <circle cx="180" cy="62" r="1.6"/><circle cx="300" cy="40" r="1.2"/>
    <circle cx="520" cy="70" r="1.4"/><circle cx="690" cy="34" r="1.1"/>
    <circle cx="1080" cy="58" r="1.5"/><circle cx="820" cy="86" r="1.2"/>
  </g>
  <g transform="translate(0,10) scale(3.1,1)">
    ${buildings.join("")}
    ${windows}
  </g>
  <rect y="230" width="1200" height="170" fill="url(#haze)"/>
  <path d="M0 214 C 220 196, 420 246, 640 228 S 980 190, 1200 216" stroke="#00d1b2" stroke-opacity="0.55" stroke-width="3" fill="none"/>
  <path d="M0 214 C 220 196, 420 246, 640 228 S 980 190, 1200 216" stroke="#d8fff7" stroke-opacity="0.18" stroke-width="9" fill="none"/>
  <g fill="#061019" fill-opacity="0.85">
    <rect x="0" y="300" width="1200" height="100"/>
  </g>
  <rect width="1200" height="400" fill="url(#dark)" opacity="0.55"/>
</svg>`;
}

function skylineSvg(): string {
  return bannerSvg();
}

function cyberdeckSvg(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#070d12"/><stop offset="100%" stop-color="#10222b"/>
    </linearGradient>
    <linearGradient id="screen" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#00d1b2" stop-opacity="0.85"/>
      <stop offset="100%" stop-color="#0ea5e9" stop-opacity="0.35"/>
    </linearGradient>
    <radialGradient id="bloom" cx="50%" cy="46%" r="52%">
      <stop offset="0%" stop-color="#00d1b2" stop-opacity="0.34"/>
      <stop offset="100%" stop-color="#00d1b2" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="800" fill="url(#bg)"/>
  <rect width="1200" height="800" fill="url(#bloom)"/>
  <g stroke="#0ea5e9" stroke-opacity="0.10" stroke-width="1">
    ${Array.from({ length: 16 }, (_, i) => `<line x1="0" y1="${i * 50}" x2="1200" y2="${i * 50}"/>`).join("")}
    ${Array.from({ length: 24 }, (_, i) => `<line x1="${i * 50}" y1="0" x2="${i * 50}" y2="800"/>`).join("")}
  </g>
  <g transform="translate(250 210)">
    <rect x="0" y="0" width="700" height="400" rx="18" fill="#0d1b22" stroke="#1d3d47" stroke-width="3"/>
    <rect x="26" y="26" width="648" height="330" rx="8" fill="url(#screen)" fill-opacity="0.22"/>
    <rect x="26" y="26" width="648" height="330" rx="8" fill="none" stroke="#00d1b2" stroke-opacity="0.5" stroke-width="2"/>
    <g fill="#9dfff0" fill-opacity="0.55">
      ${Array.from({ length: 9 }, (_, i) => `<rect x="52" y="${60 + i * 30}" width="${120 + ((i * 97) % 380)}" height="8" rx="4"/>`).join("")}
    </g>
    <g fill="#00d1b2" fill-opacity="0.8">
      <circle cx="640" cy="332" r="6"/>
    </g>
  </g>
  <g transform="translate(240 610)">
    <path d="M0 0 H720 L770 96 H-50 Z" fill="#0a151b" stroke="#173039" stroke-width="3"/>
    ${Array.from({ length: 22 }, (_, i) => `<rect x="${6 + i * 32}" y="${18 + (i % 3) * 22}" width="22" height="12" rx="3" fill="#0f242c" stroke="#1d3d47"/>`).join("")}
  </g>
  <g stroke="#7ff3e2" stroke-opacity="0.14" stroke-width="2">
    ${Array.from({ length: 40 }, (_, i) => `<line x1="${(i * 137) % 1200}" y1="${(i * 83) % 500}" x2="${((i * 137) % 1200) - 12}" y2="${((i * 83) % 500) + 46}"/>`).join("")}
  </g>
</svg>`;
}

function cafeSvg(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
  <defs>
    <linearGradient id="room" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1a120c"/><stop offset="100%" stop-color="#0a0a0c"/>
    </linearGradient>
    <radialGradient id="warm" cx="62%" cy="30%" r="60%">
      <stop offset="0%" stop-color="#f97316" stop-opacity="0.38"/>
      <stop offset="100%" stop-color="#f97316" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#3b2418"/><stop offset="100%" stop-color="#1b110b"/>
    </linearGradient>
    <linearGradient id="matcha" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#a3e635"/><stop offset="100%" stop-color="#3f6212"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="800" fill="url(#room)"/>
  <rect width="1200" height="800" fill="url(#warm)"/>
  <g fill="#ffd9a0" fill-opacity="0.18">
    ${Array.from({ length: 26 }, (_, i) => {
      const x = (i * 211) % 1180;
      const y = 80 + ((i * 149) % 420);
      const r = 4 + ((i * 13) % 14);
      return `<circle cx="${x}" cy="${y}" r="${r}"/>`;
    }).join("")}
  </g>
  <g stroke="#facc15" stroke-opacity="0.10" stroke-width="2" transform="rotate(-14 600 300)">
    ${Array.from({ length: 6 }, (_, i) => `<line x1="-200" y1="${140 + i * 54}" x2="1400" y2="${140 + i * 54}"/>`).join("")}
  </g>
  <rect y="560" width="1200" height="240" fill="url(#wood)"/>
  <g transform="translate(370 430)">
    <ellipse cx="230" cy="180" rx="250" ry="52" fill="#0d0906" fill-opacity="0.7"/>
    <path d="M60 120 H400 L370 190 H90 Z" fill="#13100e" stroke="#2a1c12" stroke-width="3"/>
    <g transform="translate(70 30)">
      <path d="M20 60 H130 L118 128 H32 Z" fill="#e8e3da"/>
      <ellipse cx="75" cy="60" rx="55" ry="16" fill="#f6f2ea"/>
      <ellipse cx="75" cy="60" rx="42" ry="11" fill="#4a2c17"/>
      <path d="M20 60 C 60 74, 92 46, 130 60" stroke="#f6f2ea" stroke-width="4" fill="none" opacity="0.5"/>
      <g stroke="#e8e3da" stroke-opacity="0.28" stroke-width="4" fill="none" stroke-linecap="round">
        <path d="M48 44 C 40 26, 58 18, 50 2"/>
        <path d="M78 40 C 70 20, 88 12, 80 -6"/>
        <path d="M104 44 C 96 26, 114 18, 106 2"/>
      </g>
    </g>
    <g transform="translate(214 46) rotate(-6)">
      <ellipse cx="62" cy="66" rx="66" ry="40" fill="#3f2a17"/>
      <ellipse cx="62" cy="60" rx="60" ry="34" fill="url(#matcha)"/>
      <g fill="#d9f99d" fill-opacity="0.55">
        ${Array.from({ length: 20 }, (_, i) => `<circle cx="${16 + ((i * 37) % 92)}" cy="${36 + ((i * 23) % 46)}" r="${1.5 + ((i * 7) % 3) / 2}"/>`).join("")}
      </g>
      <path d="M0 62 H124" stroke="#1c120a" stroke-opacity="0.4" stroke-width="2"/>
    </g>
  </g>
  <rect width="1200" height="800" fill="#000" opacity="0.18"/>
</svg>`;
}

function antennaSvg(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#070c14"/><stop offset="70%" stop-color="#122838"/>
      <stop offset="100%" stop-color="#1c4d55"/>
    </linearGradient>
    <radialGradient id="beacon" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ff3b30" stop-opacity="0.85"/>
      <stop offset="100%" stop-color="#ff3b30" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="800" fill="url(#sky)"/>
  <g fill="#cfe9ff" fill-opacity="0.35">
    ${Array.from({ length: 40 }, (_, i) => `<circle cx="${(i * 173) % 1200}" cy="${40 + ((i * 97) % 320)}" r="${0.8 + ((i * 5) % 3) / 2}"/>`).join("")}
  </g>
  <g fill="#050a10" fill-opacity="0.9">
    <rect x="0" y="600" width="1200" height="200"/>
    <rect x="120" y="520" width="200" height="90"/>
    <rect x="360" y="470" width="120" height="140"/>
    <rect x="880" y="500" width="240" height="110"/>
  </g>
  <g stroke="#0b1520" stroke-width="2">
    ${Array.from({ length: 30 }, (_, i) => `<rect x="${130 + i * 34}" y="536" width="16" height="10" fill="#0f2130"/>`).join("")}
  </g>
  <g transform="translate(600 620)">
    <path d="M-8 0 L-3 -300 L3 -300 L8 0 Z" fill="#0a1119"/>
    <g stroke="#0a1119" stroke-width="5" stroke-linecap="round">
      <line x1="-70" y1="-260" x2="70" y2="-260"/>
      <line x1="-56" y1="-214" x2="56" y2="-214"/>
      <line x1="-42" y1="-166" x2="42" y2="-166"/>
      <line x1="-30" y1="-116" x2="30" y2="-116"/>
      <line x1="-18" y1="-66" x2="18" y2="-66"/>
      <line x1="-70" y1="-260" x2="0" y2="-300"/>
      <line x1="70" y1="-260" x2="0" y2="-300"/>
    </g>
    <circle cx="0" cy="-306" r="46" fill="url(#beacon)"/>
    <circle cx="0" cy="-306" r="7" fill="#ff5c52"/>
    <g stroke="#7ff3e2" stroke-opacity="0.35" stroke-width="2" fill="none">
      <path d="M-96 -300 A 96 96 0 0 1 96 -300"/>
      <path d="M-140 -300 A 140 140 0 0 1 140 -300"/>
      <path d="M-186 -300 A 186 186 0 0 1 186 -300"/>
    </g>
  </g>
  <g fill="#0a1119">
    <path d="M300 300 q10 -14 22 0 q10 -12 20 0 q-10 10 -21 6 q-11 4 -21 -6z"/>
    <path d="M820 250 q9 -12 20 0 q9 -10 18 0 q-9 9 -19 5 q-10 4 -19 -5z"/>
    <path d="M720 360 q7 -10 16 0 q7 -8 14 0 q-7 7 -15 4 q-8 3 -15 -4z"/>
  </g>
  <rect width="1200" height="800" fill="#02060a" opacity="0.22"/>
</svg>`;
}

function voidColaSvg(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#12061f"/><stop offset="100%" stop-color="#2b0a3d"/>
    </linearGradient>
    <linearGradient id="can" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#3b1055"/><stop offset="26%" stop-color="#8b2fd6"/>
      <stop offset="52%" stop-color="#c084fc"/><stop offset="76%" stop-color="#6b21a8"/>
      <stop offset="100%" stop-color="#2a0b3d"/>
    </linearGradient>
    <radialGradient id="halo" cx="50%" cy="45%" r="55%">
      <stop offset="0%" stop-color="#a855f7" stop-opacity="0.42"/>
      <stop offset="100%" stop-color="#a855f7" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="800" fill="url(#bg)"/>
  <rect width="1200" height="800" fill="url(#halo)"/>
  <g stroke="#a855f7" stroke-opacity="0.12" stroke-width="1">
    ${Array.from({ length: 20 }, (_, i) => `<circle cx="600" cy="380" r="${60 + i * 34}" fill="none"/>`).join("")}
  </g>
  <g transform="translate(430 150)">
    <rect x="0" y="40" width="340" height="480" rx="46" fill="url(#can)"/>
    <ellipse cx="170" cy="44" rx="170" ry="30" fill="#d8b4fe" fill-opacity="0.55"/>
    <ellipse cx="170" cy="516" rx="170" ry="28" fill="#1b0728" fill-opacity="0.85"/>
    <rect x="0" y="150" width="340" height="220" fill="#0b0312" fill-opacity="0.32"/>
    <g font-family="Inter, ui-sans-serif, system-ui, sans-serif" fill="#f5e9ff" text-anchor="middle">
      <text x="170" y="248" font-size="74" font-weight="800" letter-spacing="6">VOID</text>
      <text x="170" y="300" font-size="26" font-weight="600" letter-spacing="10" fill-opacity="0.85">COLA</text>
      <text x="170" y="340" font-size="16" font-weight="700" letter-spacing="4" fill-opacity="0.7">MIDNIGHT BERRY</text>
    </g>
    <g fill="#e9d5ff" fill-opacity="0.35">
      ${Array.from({ length: 16 }, (_, i) => `<circle cx="${30 + ((i * 61) % 280)}" cy="${400 + ((i * 47) % 100)}" r="${1.5 + ((i * 3) % 3)}"/>`).join("")}
    </g>
  </g>
  <g fill="#4c1d70" fill-opacity="0.55">
    <ellipse cx="600" cy="700" rx="280" ry="34"/>
  </g>
  <rect width="1200" height="800" fill="#0a0312" opacity="0.15"/>
</svg>`;
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ name: string }> }
) {
  const { name } = await params;
  const file = decodeURIComponent(name);

  let body: string;
  if (file.startsWith("avatar-")) body = avatarSvg(file.replace(/\.(png|jpg|svg)$/, ""));
  else if (file.startsWith("banner-")) body = bannerSvg();
  else if (file.startsWith("post-skyline")) body = skylineSvg();
  else if (file.startsWith("post-cyberdeck")) body = cyberdeckSvg();
  else if (file.startsWith("post-cafe")) body = cafeSvg();
  else if (file.startsWith("post-antenna")) body = antennaSvg();
  else if (file.startsWith("post-voidcola")) body = voidColaSvg();
  else body = avatarSvg(file);

  return new Response(body, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
