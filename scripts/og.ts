/**
 * Renders the twelve 1200×630 PNG social cards into public/og/. Run `bun run og` after changing
 * a card's text (src/lib/docs.ts, MARKETING below), a picture it uses in src/assets/, or the
 * wordmark. The output is committed.
 *
 * Docs cards and /download are drawn on the instrument plate. Marketing cards are the page's own
 * headline over the page's own picture.
 */
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';
import sharp, { type PngOptions, type Sharp } from 'sharp';
import { PLANCK_MS } from '../src/lib/delay';
import { DOC_PAGES, type DocCard } from '../src/lib/docs';
import { MARKS } from './og/marks';
import {
	checkFonts,
	chrome,
	GROUND,
	H,
	measure,
	plate,
	SAFE,
	strip,
	svg,
	type TextStyle,
	text,
	W,
	wordmark,
} from './og/plate';

const root = new URL('../', import.meta.url);
const out = (name: string) => fileURLToPath(new URL(`public/og/${name}`, root));
const asset = (name: string) => fileURLToPath(new URL(`src/assets/${name}`, root));

const TITLE: TextStyle = {
	face: 'ui',
	size: 64,
	weight: 600,
	stretch: 125,
	tracking: -0.034,
	fill: '#F2EFEA',
};
const SUMMARY: TextStyle = { face: 'ui', size: 26, fill: '#B6B8BE' };
const EYEBROW: TextStyle = {
	face: 'mono',
	size: 20,
	weight: 600,
	tracking: 0.08,
	fill: '#FFB27A',
};
const TELEMETRY: TextStyle = { face: 'mono', size: 20, weight: 500, fill: '#9DA2AE' };
const SEPARATOR = '#6E7480';

/** Fails the run when a line would cross into the mini-mark or the safe zone. */
function fits(label: string, str: string, style: TextStyle, max: number) {
	const width = measure(str, style);
	if (width > max) throw new Error(`${label}: "${str}" is ${Math.ceil(width)}px, over ${max}px`);
}

function docsCard(card: DocCard, mark: keyof typeof MARKS): string {
	const twoLines = card.title.length === 2;
	const titleY = twoLines ? [258, 326] : [288];
	card.title.forEach((line) => {
		fits(card.eyebrow, line, TITLE, 740);
	});
	fits(card.eyebrow, card.summary, SUMMARY, 760);
	const tele = strip(card.telemetry, SAFE, 536, TELEMETRY, SEPARATOR);
	if (tele.width > W - 2 * SAFE) throw new Error(`${card.eyebrow}: telemetry strip too wide`);
	return svg(`${plate()}
		<rect x="${SAFE}" y="176" width="2" height="26" rx="1" fill="#FF7A1F"/>
		${text(card.eyebrow, 72, 196, EYEBROW)}
		${card.title.map((line, i) => text(line, SAFE, titleY[i] ?? 0, TITLE)).join('')}
		${text(card.summary, SAFE, twoLines ? 390 : 352, SUMMARY)}
		<path d="M${SAFE} 496.5 H${W - SAFE}" stroke="#F2EFEA1A" stroke-width="1"/>
		${tele.svg}
		<g transform="translate(824 168)">${MARKS[mark]()}</g>
		${chrome()}`);
}

const HEADLINE: TextStyle = {
	face: 'ui',
	size: 88,
	weight: 600,
	stretch: 125,
	tracking: -0.034,
	fill: '#F2EFEA',
};
const LEADING = 92;
const FIGURE: TextStyle = {
	face: 'mono',
	size: 40,
	weight: 500,
	tracking: -0.03,
	fill: '#FF7A1F',
	anchor: 'end',
};
/** The picture runs edge to edge along the bottom of a marketing card. */
const PICTURE = { top: 356, height: H - 356 } as const;

/** Exactly fills the picture strip from a source image; `position` picks what survives the crop. */
const crop = (src: string, position: string) =>
	sharp(asset(src))
		.resize({ width: W, height: PICTURE.height, fit: 'cover', position })
		.png()
		.toBuffer();

/** The two chroma renders meeting in the middle, enlarged without smoothing as the page does. */
async function chromaStrip(): Promise<Buffer> {
	const { width = 0 } = await sharp(asset('chroma/444.png')).metadata();
	const cut = { width: Math.floor(width / 2), height: Math.round((width * PICTURE.height) / W) };
	// The two diff rows, which carry the color on color.
	const top = 27;
	const side = (name: string, left: number) =>
		sharp(asset(`chroma/${name}.png`))
			.extract({ left, top, ...cut })
			.resize({ width: W / 2, height: PICTURE.height, fit: 'fill', kernel: 'nearest' })
			.png()
			.toBuffer();
	const x = Math.floor((width - cut.width) / 2);
	return sharp({ create: { width: W, height: PICTURE.height, channels: 3, background: GROUND } })
		.composite([
			{ input: await side('420', x), left: 0, top: 0 },
			{ input: await side('444', x), left: W / 2, top: 0 },
		])
		.png()
		.toBuffer();
}

function marketingText(page: MarketingCard): string {
	page.headline.forEach((line) => {
		fits(page.name, line, HEADLINE, W - 2 * SAFE);
	});
	return svg(`${wordmark(SAFE, 48, 152)}
		${page.figure ? text(page.figure, W - SAFE, 77, FIGURE) : ''}
		${page.headline.map((line, i) => text(line, SAFE - 4, 210 + i * LEADING, HEADLINE)).join('')}
		${page.overlay ?? ''}`);
}

const render = (markup: string) =>
	new Resvg(markup, { font: { loadSystemFonts: false }, fitTo: { mode: 'original' } })
		.render()
		.asPng();

interface MarketingCard {
	name: string;
	headline: readonly string[];
	figure?: string;
	picture: () => Promise<Buffer>;
	overlay?: string;
}
const TAG: TextStyle = { face: 'ui', size: 24, weight: 600, fill: '#0E0F12' };
const tag = (label: string, x: number) =>
	`<rect x="${x}" y="${PICTURE.top}" width="${Math.ceil(measure(label, TAG)) + 32}" height="44" fill="#F2EFEA"/>${text(label, x + 16, PICTURE.top + 31, TAG)}`;

const MARKETING: readonly MarketingCard[] = [
	{
		name: 'home',
		headline: ["Your PC's GPU,", "on your Mac's screen."],
		figure: `${PLANCK_MS} ms`,
		picture: () => crop('footage/poster.webp', 'centre'),
	},
	{
		name: 'gaming',
		headline: ['Run it on your PC,', 'play on any screen.'],
		figure: `${PLANCK_MS} ms`,
		picture: () => crop('footage/red.webp', 'centre'),
	},
	{
		name: 'work',
		headline: ['Your workstation,', 'from any room.'],
		picture: chromaStrip,
		overlay: `${tag('4:2:0', 0)}${tag('4:4:4', W / 2)}`,
	},
	{
		name: 'roadmap',
		headline: ['What ships today,', 'and what is next.'],
		picture: () => crop('ui/hosts.webp', 'top'),
	},
];

/** /download has no hero of its own, so its card uses the plate. */
const DOWNLOAD: DocCard = {
	eyebrow: 'PLANCK / DOWNLOAD',
	title: ['Download Planck'],
	summary: 'Desktop client and host for macOS, Windows, and Linux.',
	telemetry: 'macOS · WINDOWS · LINUX BETA · TWO BINARIES · NO ACCOUNT',
};

checkFonts();

// Docs plates quantise well; marketing art does not, so it stays truecolour.
const PALETTE = { compressionLevel: 9, effort: 10, palette: true, colors: 128, dither: 1 } as const;
const TRUECOLOUR = {
	compressionLevel: 9,
	effort: 10,
	adaptiveFiltering: true,
	palette: false,
} as const;

/** Flattened onto the ground and checked: X and iMessage handle an opaque PNG best. */
async function save(img: Sharp, name: string, png: PngOptions) {
	// sharp composites after every other operation, so flatten in a second pass.
	const buf = await sharp(await img.png().toBuffer())
		.flatten({ background: GROUND })
		.png(png)
		.toBuffer();
	const { width, height, channels } = await sharp(buf).metadata();
	if (width !== W || height !== H || channels !== 3) {
		throw new Error(`${name}: ${width}×${height}×${channels}, expected ${W}×${H}×3`);
	}
	await Bun.write(out(name), buf);
	console.log(`public/og/${name}`);
}

for (const page of DOC_PAGES) {
	await save(sharp(render(docsCard(page.card, page.slug))), page.og, PALETTE);
}
await save(sharp(render(docsCard(DOWNLOAD, 'download'))), 'download.png', PALETTE);

for (const page of MARKETING) {
	const card = sharp({
		create: { width: W, height: H, channels: 3, background: GROUND },
	}).composite([
		{ input: await page.picture(), top: PICTURE.top, left: 0 },
		{ input: render(marketingText(page)), top: 0, left: 0 },
	]);
	await save(card, `${page.name}.png`, TRUECOLOUR);
}
