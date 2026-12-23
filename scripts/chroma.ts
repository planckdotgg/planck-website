/**
 * Renders src/assets/chroma/{444,420}.png, the comparison on the home and work pages: text and
 * wires at one image pixel per screen pixel, once untouched and once with color stored once
 * per 2 × 2 pixels (BT.709, box average), which is what 4:2:0 video keeps.
 * Run `bun run chroma` after changing the sample; the output is committed.
 */
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';
import sharp from 'sharp';
import { checkFonts, measure, text } from './og/plate';

const W = 208;
const H = 117;
const INK = '#14161A';
const PLAIN = '#D4D6DC';

/** Where 4:2:0 costs the most: color on color. A selected line, both sides of a diff, and
    schematic wires one pixel wide. */
const ROWS = [
	{
		back: '#1430A8',
		runs: [
			['case', '#FF6A5A'],
			[' !both444:', '#FFC24A'],
		],
	},
	{
		back: '#5C0F24',
		runs: [
			['-  why = ', '#FF8FA0'],
			['"4:2:0"', '#5CE0A8'],
		],
	},
	{
		back: '#0C4A34',
		runs: [
			['+  why = ', '#8CF0C0'],
			['"4:4:4"', '#FF9447'],
		],
	},
] as const;
const WIRES = ['#FF3B30', '#2F6BFF', '#19D27C', '#FF7A1F', '#C04BFF'];
const SIZE = 12;
const ROW = 21;
const ADVANCE = measure('0', { face: 'mono', size: SIZE, stretch: 75, fill: PLAIN });

checkFonts();
const rows = ROWS.map(({ back, runs }, row) => {
	let column = 0;
	const words = runs.map(([run, fill]) => {
		const at = 10 + column * ADVANCE;
		column += run.length;
		return text(run, at, 23 + row * ROW, {
			face: 'mono',
			size: SIZE,
			weight: 500,
			stretch: 75,
			fill,
		});
	});
	return `<rect y="${8 + row * ROW}" width="${W}" height="${ROW}" fill="${back}"/>${words.join('')}`;
}).join('');
const wires = WIRES.map((color, i) => {
	const y = 83 + i * 2;
	const bend = 96 + i * 7;
	return `<path d="M10 ${y}.5 H${bend}.5 V${y + 20 - i * 4 + 0.5} H${W - 10}" fill="none" stroke="${color}"/>`;
}).join('');
const body = `${rows}<g shape-rendering="crispEdges">${wires}</g>`;
const markup = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="${INK}"/>${body}</svg>`;
const png = new Resvg(markup, { font: { loadSystemFonts: false } }).render().asPng();
const full = await sharp(png).removeAlpha().raw().toBuffer();

const byte = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
const pixel = (i: number) => {
	const [r = 0, g = 0, b = 0] = full.subarray(i, i + 3);
	return { r, b, y: 0.2126 * r + 0.7152 * g + 0.0722 * b };
};
const halved = Buffer.alloc(full.length);
for (let y = 0; y < H; y += 2) {
	for (let x = 0; x < W; x += 2) {
		const block = [0, 1, W, W + 1].map((o) => (y * W + x + o) * 3);
		let cb = 0;
		let cr = 0;
		for (const i of block) {
			const p = pixel(i);
			cb += (p.b - p.y) / 1.8556 / 4;
			cr += (p.r - p.y) / 1.5748 / 4;
		}
		for (const i of block) {
			const p = pixel(i);
			halved[i] = byte(p.y + 1.5748 * cr);
			halved[i + 1] = byte(p.y - 0.1873 * cb - 0.4681 * cr);
			halved[i + 2] = byte(p.y + 1.8556 * cb);
		}
	}
}

const out = fileURLToPath(new URL('../src/assets/chroma/', import.meta.url));
await mkdir(out, { recursive: true });
for (const [name, pixels] of Object.entries({ 444: full, 420: halved })) {
	await sharp(pixels, { raw: { width: W, height: H, channels: 3 } })
		.png({ compressionLevel: 9 })
		.toFile(`${out}${name}.png`);
}
