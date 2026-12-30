// Runs at build time: writes the page's text into the HTML and creates the files crawlers look for.
import { SITE } from './site.config.js';
import { BLOCKS, mark, THEMES, VIDEO_THEMES, UPCOMING, SYSTEMS, FAQ, GROUPS, RULES, RESULTS } from './src/content.js';

const site = SITE.replace(/\/+$/, '');
const REPO = 'https://github.com/XylarBloxHQ/XylarBlox';
const TITLE = 'XylarBlox: Play Roblox and Roblox Studio on Linux';
const ABOUT = 'XylarBlox is a free, open source launcher that installs, updates and runs Roblox and Roblox Studio on Linux.';

const app = {
  '@type': 'SoftwareApplication',
  name: 'XylarBlox',
  description: ABOUT,
  applicationCategory: 'GameApplication',
  operatingSystem: 'Linux',
  processorRequirements: 'x86-64',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  license: `${REPO}/blob/main/LICENSE`,
  downloadUrl: `${REPO}/releases/latest`,
  releaseNotes: `${REPO}/releases`,
  sameAs: [REPO],
  featureList: GROUPS.flatMap(([, items]) => items.map(([name, text]) => `${name}: ${text}`)),
  ...(site && { url: `${site}/`, image: `${site}/og.png` }),
};
const questions = {
  '@type': 'FAQPage',
  mainEntity: FAQ.map(([name, text]) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } })),
};
const website = site && { '@type': 'WebSite', name: 'XylarBlox', url: `${site}/` };

const head = () => {
  const property = (name, content) => `<meta property="${name}" content="${content}">`;
  const tags = [
    property('og:type', 'website'), property('og:site_name', 'XylarBlox'), property('og:locale', 'en_US'),
    property('og:title', TITLE), property('og:description', ABOUT),
    `<meta name="twitter:card" content="${site ? 'summary_large_image' : 'summary'}">`,
  ];
  if (site)
    tags.push(
      `<link rel="canonical" href="${site}/">`, property('og:url', `${site}/`), property('og:image', `${site}/og.png`),
      property('og:image:width', '1200'), property('og:image:height', '630'),
      property('og:image:alt', 'The XylarBlox logo as a white block above the XylarBlox name'),
    );
  const data = JSON.stringify({ '@context': 'https://schema.org', '@graph': [website, app, questions].filter(Boolean) });
  tags.push(`<script type="application/ld+json">${data.replace(/</g, '\\u003c')}</script>`);
  return tags.join('\n');
};

const list = (items) => items.map((item) => `- ${item}`).join('\n');
const llms = () => `# XylarBlox

> ${ABOUT}

XylarBlox offers the macOS version of Roblox through Rosemary and an Android runtime on Linux. It isn't affiliated with or endorsed by Roblox Corporation.

## Links

${list([...(site ? [`[Website](${site}/)`] : []), `[Source code](${REPO})`, `[Downloads](${REPO}/releases/latest)`, `[Benchmarks and method](${REPO}/blob/main/docs/performance.md)`, `[Building from source](${REPO}/blob/main/docs/building.md)`, '[Discord](https://discord.gg/CQ6Et3Kws7)'])}

## Install

Download the file for the system from the latest release, run the command, then open XylarBlox and press Get Roblox.

${SYSTEMS.map(([name, text, command]) => `### ${name}\n\n${text}\n\n\`\`\`sh\n${command}\n\`\`\``).join('\n\n')}

## Features

${GROUPS.map(([name, items]) => `### ${name}\n\n${list(items.map(([title, text]) => `${title}: ${text}`))}`).join('\n\n')}

### Privacy (all optional)

${list(RULES.map(([name]) => name))}

### Themes

${list(THEMES.map(([, name, text]) => `${name}: ${text}`))}

### Coming in the next release on Linux

Nine video themes: ${VIDEO_THEMES.join(', ')}. Add your own local MP4, WebM or MKV.

### In development

${list(UPCOMING.map(([name, text]) => `${name}: ${text}`))}

## Benchmarks

Measured by the XylarBlox team on 27 December 2026 with one laptop (AMD Ryzen 7 5825U) and one game. The Sober and Quadra tests used different graphics settings, so they can't be compared with each other. The Sober tests used a XylarBlox test build with two improvements that weren't released yet.

${list(RESULTS.map(([title, what, rival, ours, theirs, , unit]) => `${title}. ${what}: XylarBlox ${ours}${unit}, ${rival} ${theirs}${unit}`))}

## Questions

${FAQ.map(([q, a]) => `### ${q}\n\n${a}`).join('\n\n')}
`;

const robots = () => `# Search engines and AI assistants are welcome.
User-agent: *
Allow: /
${site ? `\nSitemap: ${site}/sitemap.xml\n` : ''}`;

const sitemap = () => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${site}/</loc></url>
</urlset>
`;

export default function seo() {
  const files = () => ({ 'llms.txt': llms(), 'robots.txt': robots(), ...(site && { 'sitemap.xml': sitemap() }) });
  return {
    name: 'xylarblox-seo',
    transformIndexHtml(html) {
      let page = html.replace('<!--seo-->', head).replace(/(<(\w+)[^>]*\bdata-mark\b[^>]*>)(<\/\2>)/g, (_, open, tag, close) => open + mark + close);
      for (const [id, block] of Object.entries(BLOCKS)) {
        const filled = page.replace(new RegExp(`(<div[^>]*\\bid="${id}"[^>]*>)(</div>)`), (_, open, close) => open + block + close);
        if (filled === page) throw new Error(`index.html has no empty <div id="${id}">`);
        page = filled;
      }
      return page;
    },
    generateBundle() {
      if (!site) this.warn('SITE is empty in site.config.js, so there is no sitemap or canonical address.');
      for (const [fileName, source] of Object.entries(files())) this.emitFile({ type: 'asset', fileName, source });
    },
  };
}
