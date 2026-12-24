import { describeDelay, MAX_MS, PLANCK_MS, type Sample, sampleAt } from '../lib/delay';

function mount(root: HTMLElement) {
	const get = <T extends Element>(name: string) => root.querySelector<T>(`[data-${name}]`);
	const stage = get<HTMLElement>('stage');
	const video = get<HTMLVideoElement>('video');
	const canvas = get<HTMLCanvasElement>('canvas');
	const range = get<HTMLInputElement>('range');
	const read = get<HTMLElement>('read');
	const says = get<HTMLElement>('says');
	const toggle = get<HTMLButtonElement>('toggle');
	const hint = get<HTMLElement>('hint');
	const presets = root.querySelectorAll<HTMLButtonElement>('[data-preset]');
	const ctx = canvas?.getContext('2d');
	if (!stage || !video || !canvas || !ctx || !range || !read || !says || !toggle || !hint) return;

	const reduced = matchMedia('(prefers-reduced-motion: reduce)');
	const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
	const style = getComputedStyle(root);
	const white = style.getPropertyValue('--text');
	const orange = style.getPropertyValue('--accent');
	const ink = style.getPropertyValue('--well');
	const font = `600 11px ${style.getPropertyValue('--font-mono')}`;
	const history: Sample[] = [];
	const pings: (Sample & { color: string })[] = [];
	let width = 0;
	let height = 0;
	let ms = PLANCK_MS;
	let visible = false;
	let wanted = !reduced.matches && !connection?.saveData;
	let pointer: Sample | undefined;
	let resumeAt = 0;
	let frame = 0;

	const stroke = (color: string, weight: number) => {
		ctx.strokeStyle = ink;
		ctx.lineWidth = weight + 2;
		ctx.stroke();
		ctx.strokeStyle = color;
		ctx.lineWidth = weight;
		ctx.stroke();
	};

	// The outer cross and inner sight stay distinct even at zero delay.
	const reticle = ({ x, y }: Sample, label: 'PC' | 'Mac') => {
		const pc = label === 'PC';
		const color = pc ? white : orange;
		ctx.beginPath();
		if (pc) {
			for (const sign of [-1, 1]) {
				ctx.moveTo(x + sign * 10, y);
				ctx.lineTo(x + sign * 18, y);
				ctx.moveTo(x, y + sign * 10);
				ctx.lineTo(x, y + sign * 18);
			}
		} else {
			ctx.arc(x, y, 6, 0, 2 * Math.PI);
			ctx.moveTo(x + 1, y);
			ctx.arc(x, y, 1, 0, 2 * Math.PI);
		}
		stroke(color, 2);
		const left = Math.min(width - 36, Math.max(6, x + (pc ? -34 : 12)));
		const top = Math.min(height - 8, Math.max(16, y + (pc ? -12 : 22)));
		ctx.font = font;
		ctx.lineJoin = 'round';
		ctx.strokeStyle = ink;
		ctx.lineWidth = 3;
		ctx.strokeText(label, left, top);
		ctx.fillStyle = color;
		ctx.fillText(label, left, top);
	};

	const schedule = () => {
		if (visible && !frame) frame = requestAnimationFrame(draw);
	};
	const draw = () => {
		frame = 0;
		if (!visible) return;
		const time = performance.now();
		const orbit = wanted && !reduced.matches;
		const phase = time / 1250;
		const blend = Math.min(1, Math.max(0, (time - resumeAt) / 600));
		const origin = orbit || resumeAt === Infinity ? pointer : history.at(-1);
		const x = width * (0.5 + (orbit ? 0.28 * Math.sin(phase) : 0));
		const y = height * (0.5 + (orbit ? 0.18 * Math.sin(2 * phase) : 0));
		const pc = {
			time,
			x: origin ? origin.x + (x - origin.x) * (orbit ? blend : 0) : x,
			y: origin ? origin.y + (y - origin.y) * (orbit ? blend : 0) : y,
		};
		history.push(pc);
		// Keep one sample before the longest delay to bracket its interpolation.
		while (history[1] && history[1].time <= time - MAX_MS) history.shift();
		const mac = sampleAt(history, time - ms) ?? pc;
		ctx.clearRect(0, 0, width, height);
		if (Math.hypot(pc.x - mac.x, pc.y - mac.y) > 2) {
			ctx.globalAlpha = 0.65;
			ctx.beginPath();
			ctx.moveTo(pc.x, pc.y);
			ctx.lineTo(mac.x, mac.y);
			stroke(orange, 1);
		}
		for (const ping of pings) {
			const age = (time - ping.time) / 360;
			if (age < 0 || age >= 1) continue;
			ctx.globalAlpha = 1 - age;
			ctx.beginPath();
			ctx.arc(ping.x, ping.y, 12 + age * 52, 0, 2 * Math.PI);
			stroke(ping.color, 2);
		}
		while (pings[0] && time - pings[0].time >= 360) pings.shift();
		ctx.globalAlpha = 1;
		reticle(pc, 'PC');
		reticle(mac, 'Mac');
		if (
			(orbit && resumeAt !== Infinity) ||
			pings.length ||
			(pointer && time - pointer.time < MAX_MS)
		)
			schedule();
	};

	const track = (event: PointerEvent) => {
		if (!event.isPrimary) return;
		root.dataset.used = '';
		const time = performance.now();
		if (pointer && resumeAt === Infinity && time - pointer.time > MAX_MS) {
			// A stationary pointer can sleep between paints; the gap was not a slow drag.
			history.push({ ...pointer, time });
		}
		pointer = {
			time,
			x: Math.min(width, Math.max(0, event.offsetX)),
			y: Math.min(height, Math.max(0, event.offsetY)),
		};
		if (resumeAt !== Infinity) history.length = 0;
		resumeAt = Infinity;
		history.push(pointer);
		if (event.type === 'pointerdown') {
			pings.push({ ...pointer, color: white }, { ...pointer, time: time + ms, color: orange });
		}
		schedule();
	};
	canvas.addEventListener('pointermove', track);
	canvas.addEventListener('pointerdown', track);
	canvas.addEventListener('pointerleave', () => {
		resumeAt = performance.now() + 1200;
		schedule();
	});

	const show = (next: number) => {
		ms = next;
		range.value = String(ms);
		read.textContent = String(ms);
		says.textContent = describeDelay(ms);
		range.setAttribute('aria-valuetext', `${ms} ms. ${says.textContent}`);
		for (const button of presets) {
			button.setAttribute('aria-pressed', String(Number(button.dataset.preset) === ms));
		}
		schedule();
	};
	for (const button of presets) {
		button.hidden = false;
		button.addEventListener('click', () => show(Number(button.dataset.preset)));
	}
	range.disabled = false;
	range.addEventListener('input', () => show(range.valueAsNumber));
	show(PLANCK_MS);
	hint.hidden = false;
	root.dataset.ready = '';

	new ResizeObserver(() => {
		width = stage.clientWidth;
		height = stage.clientHeight;
		canvas.width = Math.round(width * devicePixelRatio);
		canvas.height = Math.round(height * devicePixelRatio);
		ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
		history.length = 0;
		pointer = undefined;
		resumeAt = 0;
		schedule();
	}).observe(stage);

	// Safari needs byte ranges or a local blob for playback.
	let loading: Promise<void> | undefined;
	const load = async () => {
		const { small = '', large = '' } = root.dataset;
		const response = await fetch(stage.clientWidth * devicePixelRatio < 900 ? small : large);
		if (!response.ok) throw new Error(`footage: ${response.status}`);
		video.src = URL.createObjectURL(await response.blob());
	};
	const playback = async () => {
		schedule();
		if (!wanted || !visible) return video.pause();
		try {
			loading ??= load();
			await loading;
			if (wanted && visible) await video.play();
		} catch {
			if (!video.src) loading = undefined;
			if (visible && wanted) wanted = false;
		}
	};
	video.addEventListener('playing', () => {
		root.dataset.live = '';
		toggle.textContent = 'Pause';
	});
	video.addEventListener('pause', () => {
		toggle.textContent = 'Play';
	});
	toggle.hidden = false;
	toggle.addEventListener('click', () => {
		wanted = video.paused;
		void playback();
	});
	reduced.addEventListener('change', () => {
		if (reduced.matches) wanted = false;
		void playback();
	});
	new IntersectionObserver(([entry]) => {
		visible = !!entry?.isIntersecting;
		void playback();
	}).observe(stage);
}

for (const root of document.querySelectorAll<HTMLElement>('[data-delay]')) mount(root);
