// Everything the page says that comes as a list. vite.config.js writes it into the HTML at build
// time, so search engines and AI crawlers can read it without running JavaScript.
import { markSVG } from './logo.js';
import { xylarblox, sober } from './frames.js';

const RELEASE = 'https://github.com/XylarBloxHQ/XylarBlox/releases/latest';
const DOCS = 'https://github.com/XylarBloxHQ/XylarBlox/blob/main/docs/';

export const THEMES = [
  ['horizon', 'Event Horizon', 'A black hole and its spinning disk.'],
  ['topo', 'Topo Drift', 'Contour lines of a landscape that keeps shifting.'],
  ['sakura', 'White Sakura', 'A white tree over misty water, with falling petals.'],
  ['paper', 'Paper Tide', 'Layers of gray paper moving like waves.'],
  ['mono', 'Monochrome', 'Black and white, with lines that draw themselves in.'],
  ['tahoe', 'Mac Tahoe', 'Light glass over a gray grid.'],
  ['noctalia', 'Noctalia', 'Midnight blue with lilac accents.'],
];
export const LIVE = new Set(['horizon', 'topo', 'sakura', 'paper']);

export const VIDEO_THEMES = [
  'Femme Soule', 'Marin Kitagawa', 'Weathering with You',
  '5 Centimeters per Second', 'Kyojuro Rengoku', 'Son Goku',
  'Raphtalia', 'Doctor Doom', 'Mercedes SL65',
];

export const UPCOMING = [
  ['Runtime Manager', 'Install, update or restore a previous Rosemary or Android runtime.'],
  ['Automatic Repair', 'Check installed files and download only the ones that need replacing.'],
  ['Crash Analyzer', 'Read a plain-language explanation of a failed session and suggested fixes.'],
  ['Session Report', 'See performance and resource statistics after a game.'],
  ['Settings Backup', 'Export or import your local settings.'],
  ['Close the launcher window', 'Optionally close XylarBlox while Roblox keeps running.'],
];

export const RESULTS = [
  ['36% faster than Quadra', 'Average FPS without a cap', 'Quadra', 124, 91, 1, ''],
  ['Steadier than Sober at 60 FPS', '1% low FPS, where higher is smoother', 'Sober', 46, 37, 1, ''],
  ['Sober is still faster without a cap', 'Average FPS without a cap', 'Sober', 150, 172, 1, ''],
  ['Sober uses less memory', 'Memory at a 60 FPS cap, where lower is better', 'Sober', 1.6, 0.9, 1, ' GB'],
];

export const RULES = [
  ['Hide my files from Roblox', '/home/you/Documents', 'Hidden', true],
  ['Cut off desktop services', 'Keyring and SSH keys', 'Hidden', false],
  ['Stop telemetry', 'Tracking and crash reports', 'Blocked', true],
  ['No memory dumps', 'Your session, on disk', 'Never written', false],
  ['Keep my clipboard private', 'Whatever you last copied', 'Only on Ctrl+V', false],
  ['Hide my computer’s name', 'yourname-thinkpad', 'Mac', true],
];

export const GROUPS = [
  ['Play', [
    ['Browser links', 'Press Play on the Roblox website and the game opens through XylarBlox.'],
    ['Two Roblox runtimes', 'Choose the macOS client through Rosemary or the Android client on Linux.'],
    ['Game search', 'Find an experience, paste its link or return to one you played recently.'],
    ['Recent servers', 'Go back to a server you were in with one click.'],
    ['Accounts and controllers', 'Keep separate sign-ins and tune controller deadzones on Linux.'],
    ['VR', 'Works through OpenXR.'],
    ['Discord and tray', 'Discord status, a playtime counter and a system tray icon.'],
  ]],
  ['Tune', [
    ['Two presets', 'Ultra Performance keeps lights and shadows. Low-end PC drops both quality and shadows for weak laptops.'],
    ['Automatic renderer', 'OpenGL on older built-in AMD graphics, Metal through Vulkan elsewhere.'],
    ['Gamescope with FSR', 'Roblox draws fewer pixels and still fills the screen.'],
    ['FastFlags editor', 'It knows which flags Roblox allows.'],
    ['Frame control', 'FPS cap, frame pacing and graphics card selection.'],
    ['Motion blur', 'Optional Gamescope effect for Rosemary and Android on X11 or Wayland.'],
    ['Power and overlays', 'Holds your PC’s fastest power profile while you play. Supports MangoHud and gamemode.'],
  ]],
  ['Make it yours', [
    ['Custom assets', 'Swap in your own sounds, cursors, fonts and textures.'],
    ['Video themes', 'Nine moving wallpapers and your own local MP4, WebM or MKV are planned for the next release on Linux.'],
    ['Mods that fail safely', 'If a mod makes Roblox crash, it’s switched off automatically.'],
  ]],
];

export const SYSTEMS = [
  ['Fedora', 'Fedora 44 or newer.', 'sudo dnf install ./XylarBlox-v*-x86_64.rpm', 'Get the .rpm on GitHub', RELEASE],
  ['Arch, CachyOS, Manjaro', 'Also EndeavourOS and other Arch-based systems.', 'sudo pacman -U ./XylarBlox-v*-x86_64.pkg.tar.zst', 'Get the .pkg.tar.zst on GitHub', RELEASE],
  ['Ubuntu, Mint, others', 'An AppImage for Ubuntu 22.04 or newer, Linux Mint 21 or newer and most other distributions.', 'chmod +x XylarBlox-v*.AppImage\n./XylarBlox-v*.AppImage', 'Get the AppImage on GitHub', RELEASE],
  ['Nix', 'Runs straight from the repository.', 'nix run github:XylarBloxHQ/XylarBlox', 'Read the build guide', DOCS + 'building.md'],
  ['Gentoo', 'Compiles XylarBlox and Rosemary for your own processor.', 'git clone https://github.com/XylarBloxHQ/XylarBlox && cd XylarBlox\nsudo ./build/gentoo/compile-everything.sh', 'Read the Gentoo guide', DOCS + 'gentoo.md'],
];

export const FAQ = [
  ['How do I play Roblox on Linux?', 'Install XylarBlox with the file for your distribution, open it and press Get Roblox. It downloads Roblox, keeps it up to date and starts it. Links from the Roblox website open in it too.'],
  ['Does Roblox Studio work on Linux?', 'Yes, through XylarBlox. It installs and updates Roblox Studio as well as the player, and opens place files from your file manager.'],
  ['Which Linux distributions does it support?', 'Fedora 44 or newer, Arch, CachyOS, EndeavourOS, Manjaro, Ubuntu 22.04 or newer, Linux Mint 21 or newer, Nix and Gentoo. An AppImage covers most others. The downloads are for x86-64.'],
  ['How does XylarBlox run Roblox?', 'On Linux, XylarBlox offers the macOS client through Rosemary and an Android runtime. Roblox Studio uses Rosemary.'],
  ['What is the difference between XylarBlox and Sober?', 'Sober runs the Android version of Roblox. XylarBlox offers Android and a macOS client through Rosemary. In one limited test of the macOS runtime, XylarBlox was steadier at a 60 FPS cap (46 against 37 FPS in the slowest 1% of frames). Sober was faster without a cap (172 against 150 FPS) and used less memory (0.9 against 1.6 GB). These figures do not measure XylarBlox Android.'],
  ['Is XylarBlox free and open source?', 'Yes. The source code is on GitHub under GPL-3.0, and the parts that come from Quadra are under MIT.'],
  ['Is XylarBlox made by Roblox?', 'No. It isn’t affiliated with or endorsed by Roblox Corporation.'],
];

/* ---------- HTML ---------- */

const W = 1600, H = 260, MAX = 34;
const at = (ms) => H - (ms / MAX) * H;
const trace = (name, frames, colour, width) => {
  const points = frames.map((ms, i) => `${((i / (frames.length - 1)) * W).toFixed(1)},${at(ms).toFixed(1)}`).join(' ');
  return `<div class="trace"><header><b>${name}</b><span data-read></span></header>
  <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${name}: slowest frame ${Math.round(Math.max(...frames))} milliseconds">
  <line class="edge" x1="0" x2="${W}" y1="${H - 0.5}" y2="${H - 0.5}"/>
  <polyline points="${points}" stroke="${colour}" stroke-width="${width}"/></svg><span class="tick">0 ms</span></div>`;
};
const traces = trace('XylarBlox', xylarblox, '#fff', 2) + trace('Sober', sober, '#8c8c8c', 2) + '<div class="cursor"></div>';
const results = RESULTS.map(([title, sub, rival, a, b, , unit]) => {
  const top = Math.max(a, b);
  const row = (v, name, cls) => `<div class="${cls}"><i style="--v:${v / top}"></i><p><b>${v}${unit}</b> <span>${name}</span></p></div>`;
  return `<div class="result"><h3>${title}</h3><p>${sub}</p><div class="pair">${row(a, 'XylarBlox', 'us')}${row(b, rival, '')}</div></div>`;
}).join('');

const ledger = RULES.map(([what, raw, swap, on]) =>
  `<button class="rule" role="switch" aria-checked="${on}" aria-label="${what}"><span class="what">${what}</span><span class="seen"><span class="raw">${raw}</span><span class="swap">${swap}</span></span><span class="knob"></span></button>`).join('');
const groups = GROUPS.map(([name, items]) =>
  `<div class="group"><h2>${name}</h2><ul>${items.map(([b, t]) => `<li><b>${b}</b>${t}</li>`).join('')}</ul></div>`).join('');

const systems = SYSTEMS.map(([name], i) => `<button role="tab" id="sys-${i}" aria-controls="panel">${name}</button>`).join('');
const names = THEMES.map(([, name]) => `<button role="radio">${name}</button>`).join('');
const faq = FAQ.map(([q, a]) => `<div><h3>${q}</h3><p>${a}</p></div>`).join('');
const videoThemes = VIDEO_THEMES.map((name, i) => `<div><span>${String(i + 1).padStart(2, '0')}</span><b>${name}</b></div>`).join('');
const upcoming = UPCOMING.map(([name, text]) => `<div><h4>${name}</h4><p>${text}</p></div>`).join('');

export const BLOCKS = { traces, results, ledger, 'feature-groups': groups, systems, names, 'faq-list': faq, 'video-theme-list': videoThemes, 'upcoming-list': upcoming };
export const mark = markSVG();
