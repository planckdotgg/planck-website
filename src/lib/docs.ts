/** The docs: navigation, per-page meta, and the text of each page's social card. One place, so
    the rail, pager, head tags, JSON-LD and scripts/og.ts never disagree. */

export type DocSlug =
	| 'index'
	| 'architecture'
	| 'protocol'
	| 'benchmarks'
	| 'configuration'
	| 'privacy'
	| 'troubleshooting';

export interface DocCard {
	eyebrow: string;
	/** One or two lines, at most 22 characters each. */
	title: [string] | [string, string];
	summary: string;
	telemetry: string;
}

export interface DocPage {
	slug: DocSlug;
	path: string;
	/** Rail and pager label. */
	label: string;
	group: 'Getting started' | 'Core systems' | 'Reference';
	h1: string;
	/** Backticks mark inline code. */
	lead: string;
	strip: string[];
	/** The <title>. */
	title: string;
	description: string;
	og: string;
	ogAlt: string;
	/** The repo file the page is derived from, cited in its source footer. */
	source: string;
	/** h3 entries join the TOC only where the page is long reference material. */
	tocDepth: 2 | 3;
	card: DocCard;
}

export const DOC_PAGES: DocPage[] = [
	{
		slug: 'index',
		path: '/docs',
		label: 'Overview',
		group: 'Getting started',
		h1: 'Documentation',
		lead: 'Install Planck, pair a device, and start streaming, or dig into the architecture, wire protocol, and benchmarks.',
		strip: ['v0.2.1', 'PURE GO', 'CGO_ENABLED=0', 'APACHE-2.0'],
		title: 'Docs · Planck',
		description:
			'Install Planck on macOS 14+, Windows 10/11, or Linux, build from source with CGO_ENABLED=0, pair over LAN or Tailscale, and start streaming.',
		og: 'docs.png',
		ogAlt: 'Planck docs card: Planck docs. Pure Go, CGO_ENABLED=0, Apache-2.0, version 0.2.1.',
		source: 'README.md',
		tocDepth: 2,
		card: {
			eyebrow: 'DOCS / OVERVIEW',
			title: ['Planck docs'],
			summary: 'Install, pair, stream, and inspect the systems underneath.',
			telemetry: 'PURE GO · CGO_ENABLED=0 · APACHE-2.0 · v0.2.1',
		},
	},
	{
		slug: 'architecture',
		path: '/docs/architecture',
		label: 'Architecture',
		group: 'Core systems',
		h1: 'Architecture',
		lead: 'Five GPU-resident stages from capture to display, four hardware encoder vendors, and a pure-Go codebase with CGO_ENABLED=0.',
		strip: ['DXGI · SCK', 'NVENC · AMF · oneVPL · VT', 'MyGo gpusurface'],
		title: 'Architecture · Planck · Docs',
		description:
			'How Planck moves frames: DXGI or ScreenCaptureKit capture, NVENC, AMF, oneVPL, or VideoToolbox encode, and zero-copy present via MyGo gpusurface.',
		og: 'docs-architecture.png',
		ogAlt:
			'Planck docs card: Zero-copy architecture. DXGI, ScreenCaptureKit, NVENC, AMF, oneVPL, VideoToolbox, and MyGo.',
		source: 'docs/spikes/phase0-spike2.md',
		tocDepth: 2,
		card: {
			eyebrow: 'DOCS / ARCHITECTURE',
			title: ['Zero-copy', 'architecture'],
			summary: 'Five GPU stages, four encoder vendors, pure Go.',
			telemetry: 'DXGI · SCK · NVENC · AMF · oneVPL · VIDEOTOOLBOX · MyGo',
		},
	},
	{
		slug: 'protocol',
		path: '/docs/protocol',
		label: 'Protocol',
		group: 'Core systems',
		h1: 'Wire protocol',
		lead: 'QUIC handles control and derives session keys, while video, audio, and input travel over raw AES-128-GCM UDP with adaptive Reed-Solomon FEC.',
		strip: ['ALPN planck-v1', 'AES-128-GCM', '1152 B', '36 B HEADER', 'RS FEC'],
		title: 'Protocol · Planck · Docs',
		description:
			'Planck wire protocol v1: QUIC control on ALPN planck-v1, AES-128-GCM UDP media keyed via TLS exporter, 1152-byte datagrams, and Reed-Solomon FEC.',
		og: 'docs-protocol.png',
		ogAlt:
			'Planck docs card: Wire protocol. QUIC control plus AES-128-GCM UDP media, 1152-byte datagrams, Reed-Solomon FEC.',
		source: 'pkg/wire/media.go',
		tocDepth: 2,
		card: {
			eyebrow: 'DOCS / PROTOCOL',
			title: ['Wire protocol'],
			summary: 'QUIC control, AES-128-GCM UDP, and Reed-Solomon FEC.',
			telemetry: 'QUIC + AES-128-GCM UDP · 1152 B DATAGRAM · RS FEC',
		},
	},
	{
		slug: 'benchmarks',
		path: '/docs/benchmarks',
		label: 'Benchmarks',
		group: 'Core systems',
		h1: 'Benchmarks',
		lead: 'Latency measurements from our Windows-to-Mac test rig, with the hardware, settings, and measurement scope noted for each run.',
		strip: ['RTX 4080', 'RX 6700 XT', 'UHD 770', 'M5 Pro', '2.5GbE LAN'],
		title: 'Benchmarks · Planck · Docs',
		description:
			'Planck latency benchmarks: 12.4 ms PC-to-Mac latency on Destiny 2 at 5K 120 Hz, plus encoder, sub-frame slice, pipeline, and transport timings.',
		og: 'docs-benchmarks.png',
		ogAlt:
			'Planck docs card: Benchmarks. End-to-end and per-stage latency timings on RTX 4080, RX 6700 XT, UHD 770, and M5 Pro.',
		source: 'docs/perf/phase2-results.md',
		tocDepth: 2,
		card: {
			eyebrow: 'DOCS / BENCHMARKS',
			title: ['Benchmarks'],
			summary: 'End-to-end and per-stage latency on real hardware.',
			telemetry: 'RTX 4080 · RX 6700 XT · UHD 770 · M5 PRO',
		},
	},
	{
		slug: 'configuration',
		path: '/docs/configuration',
		label: 'Configuration',
		group: 'Reference',
		h1: 'Configuration',
		lead: 'Reference for `host.json`, `client.json`, CLI flags on both binaries, and default in-stream hotkeys.',
		strip: ['41000 DISCOVERY', '41001 CONTROL', '41002 MEDIA', 'UDP'],
		title: 'Configuration · Planck · Docs',
		description:
			'Planck configuration reference: host.json, client.json, planck-host and planck-client CLI flags, headless mode, hotkeys, and codec matrix.',
		og: 'docs-configuration.png',
		ogAlt:
			'Planck docs card: Configuration and flags. UDP ports 41000 discovery, 41001 control, 41002 media.',
		source: 'pkg/config/config.go',
		tocDepth: 3,
		card: {
			eyebrow: 'DOCS / CONFIGURATION',
			title: ['Configuration', 'and flags'],
			summary: 'host.json, client.json, CLI flags, and in-stream hotkeys.',
			telemetry: '41000 DISCOVERY · 41001 CONTROL · 41002 MEDIA · UDP',
		},
	},
	{
		slug: 'privacy',
		path: '/docs/privacy',
		label: 'Privacy & Telemetry',
		group: 'Reference',
		h1: 'Privacy & telemetry',
		lead: 'Official release builds send four anonymous TelemetryDeck events with eleven fixed fields, and you can disable them with one toggle.',
		strip: ['4 SIGNALS', '11 FIELDS', 'OPT-OUT IN SETTINGS'],
		title: 'Privacy & Telemetry · Planck · Docs',
		description:
			'Every TelemetryDeck event Planck sends, all payload fields, what is never collected, and how to disable telemetry in Settings, config, or CLI.',
		og: 'docs-privacy.png',
		ogAlt:
			'Planck docs card: Privacy and telemetry. Four anonymous events, eleven fields, no IP, no screen, no input.',
		source: 'internal/telemetry/telemetry.go',
		tocDepth: 2,
		card: {
			eyebrow: 'DOCS / PRIVACY',
			title: ['Privacy and', 'telemetry'],
			summary: 'Four anonymous events, eleven fields, and one opt-out toggle.',
			telemetry: '4 SIGNALS · 11 FIELDS · NO IP · NO SCREEN · NO INPUT',
		},
	},
	{
		slug: 'troubleshooting',
		path: '/docs/troubleshooting',
		label: 'Troubleshooting & FAQ',
		group: 'Reference',
		h1: 'Troubleshooting & FAQ',
		lead: 'Firewall ports, OS permissions, GPU power states, and current known limitations.',
		strip: ['UDP 41000-41002', 'SCREEN RECORDING', 'ACCESSIBILITY'],
		title: 'Troubleshooting & FAQ · Planck · Docs',
		description:
			'Troubleshoot Planck: UDP ports 41000-41002, Windows excluded ports, macOS permissions, SmartScreen, Tailscale DERP relays, and GPU power states.',
		og: 'docs-troubleshooting.png',
		ogAlt:
			'Planck docs card: Troubleshooting and FAQ. UDP ports 41000-41002, Screen Recording, Accessibility.',
		source: 'docs/releasing.md',
		tocDepth: 3,
		card: {
			eyebrow: 'DOCS / TROUBLESHOOTING',
			title: ['Troubleshooting', 'and FAQ'],
			summary: 'Ports, permissions, GPU power states, and known limits.',
			telemetry: 'UDP 41000-41002 · SCREEN RECORDING · ACCESSIBILITY',
		},
	},
];

export const DOC_GROUPS = ['Getting started', 'Core systems', 'Reference'] as const;

export function docPage(slug: DocSlug): DocPage {
	const page = DOC_PAGES.find((p) => p.slug === slug);
	if (!page) throw new Error(`unknown docs page ${slug}`);
	return page;
}

export function neighbours(slug: DocSlug): { prev?: DocPage; next?: DocPage } {
	const i = DOC_PAGES.findIndex((p) => p.slug === slug);
	return { prev: DOC_PAGES[i - 1], next: DOC_PAGES[i + 1] };
}

export interface Heading {
	depth: 2 | 3;
	id: string;
	text: string;
}

const entities: Record<string, string> = {
	'&amp;': '&',
	'&lt;': '<',
	'&gt;': '>',
	'&quot;': '"',
	'&#39;': "'",
	'&#x27;': "'",
};

/** The h2 and h3 headings that carry an id, read from rendered page HTML. */
export function headings(html: string, maxDepth: 2 | 3): Heading[] {
	const out: Heading[] = [];
	for (const m of html.matchAll(/<h([23])\b[^>]*\bid="([^"]+)"[^>]*>([\s\S]*?)<\/h\1>/g)) {
		const depth = Number(m[1]) as 2 | 3;
		if (depth > maxDepth) continue;
		const text = (m[3] ?? '')
			.replace(/<[^>]+>/g, '')
			.replace(/&[#\w]+;/g, (e) => entities[e] ?? e)
			.trim();
		out.push({ depth, id: m[2] ?? '', text });
	}
	return out;
}

/** Splits text on backticks; odd pieces are inline code. */
export function codeSpans(text: string): { text: string; code: boolean }[] {
	return text.split('`').map((t, i) => ({ text: t, code: i % 2 === 1 }));
}
