import {
	advance,
	cover,
	describeDelay,
	drawnTime,
	MAX_MS,
	PLANCK_MS,
	PLANCK_STOP,
	pickFrame,
	RING,
	sliderMs,
} from '../lib/delay';

/** The delay the demo opens with, and how it settles to the measured one. */
const OPEN_MS = 110;
const HOLD_MS = 900;
const SETTLE_MS = 1100;

function mount(root: HTMLElement) {
	const get = <T extends Element>(name: string) => root.querySelector<T>(`[data-${name}]`);
	const stage = get<HTMLElement>('stage');
	const video = get<HTMLVideoElement>('video');
	const canvas = get<HTMLCanvasElement>('canvas');
	const range = get<HTMLInputElement>('range');
	const read = get<HTMLElement>('read');
	const says = get<HTMLElement>('says');
	const toggle = get<HTMLButtonElement>('toggle');
	const reset = get<HTMLButtonElement>('reset');
	const ctx = canvas?.getContext('2d', { alpha: false });
	if (!stage || !video || !canvas || !ctx || !range || !read || !says || !toggle || !reset) return;

	const reduced = matchMedia('(prefers-reduced-motion: reduce)');
	const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
	const ring = Array.from({ length: RING }, () => document.createElement('canvas'));
	const times: (number | undefined)[] = new Array(RING).fill(undefined);
	let head = -1;
	let clock = 0;
	let last: number | null = null;
	let ms = PLANCK_MS;
	let touched = false;
	let settling = false;
	/** The person's choice; scrolling away also pauses, without changing it. */
	let wanted = false;
	let loading: Promise<void> | null = null;

	const show = (next: number) => {
		ms = next;
		read.textContent = next === PLANCK_MS ? String(PLANCK_MS) : String(Math.round(next));
		const text = describeDelay(next === PLANCK_MS ? next : Math.round(next));
		says.textContent = text;
		range.setAttribute('aria-valuetext', `${read.textContent} ms. ${text}`);
		reset.hidden = next === PLANCK_MS || settling;
	};

	const draw = () => {
		const now = ring[head];
		const old = ring[pickFrame(times, clock, ms)];
		if (!now || !old || !canvas.width) return;
		const { width: w, height: h } = canvas;
		const { sx, sy, sw, sh } = cover(now.width, now.height, w, h);
		ctx.drawImage(now, sx, sy, sw, sh, 0, 0, w, h);
		const bands = Number(getComputedStyle(root).getPropertyValue('--bands')) || 10;
		for (let i = 1; i < bands; i += 2) {
			const top = Math.round((i * h) / bands);
			const height = Math.round(((i + 1) * h) / bands) - top;
			ctx.drawImage(old, sx, sy + (top / h) * sh, sw, (height / h) * sh, 0, top, w, height);
		}
	};

	const resize = () => {
		const scale = Math.min(devicePixelRatio, 1.5);
		canvas.width = Math.round(stage.clientWidth * scale);
		canvas.height = Math.round(stage.clientHeight * scale);
		draw();
	};

	const settle = () => {
		settling = true;
		show(OPEN_MS);
		range.value = String(OPEN_MS);
		const start = performance.now() + HOLD_MS;
		const step = (t: number) => {
			if (touched) return;
			const k = Math.min(1, Math.max(0, (t - start) / SETTLE_MS));
			const eased = 1 - (1 - k) ** 3;
			settling = k < 1;
			show(settling ? OPEN_MS + (PLANCK_MS - OPEN_MS) * eased : PLANCK_MS);
			range.value = String(settling ? Math.round(ms) : PLANCK_STOP);
			draw();
			if (settling) requestAnimationFrame(step);
		};
		requestAnimationFrame(step);
	};

	const store = (mediaTime: number) => {
		if (mediaTime === last) return;
		clock = advance(clock, last, mediaTime);
		last = mediaTime;
		head = (head + 1) % RING;
		const slot = ring[head];
		if (!slot) return;
		if (slot.width !== video.videoWidth) {
			slot.width = video.videoWidth;
			slot.height = video.videoHeight;
		}
		slot.getContext('2d', { alpha: false })?.drawImage(video, 0, 0);
		times[head] = clock;
		if (!('live' in root.dataset)) {
			root.dataset.live = '';
			resize();
			if (!touched && !reduced.matches) settle();
		}
		draw();
	};

	const next = () => {
		if (video.requestVideoFrameCallback) {
			video.requestVideoFrameCallback((_, frame) => {
				store(drawnTime(frame.mediaTime, video.currentTime));
				next();
			});
		} else {
			requestAnimationFrame(() => {
				if (!video.paused) store(video.currentTime);
				next();
			});
		}
	};

	/** Fetched whole: Safari plays a video only from a server that answers byte ranges, or from
	    memory. */
	const load = () => {
		loading ??= (async () => {
			const { small = '', large = '' } = root.dataset;
			const response = await fetch(stage.clientWidth * devicePixelRatio < 900 ? small : large);
			if (!response.ok) throw new Error(`footage: ${response.status}`);
			video.src = URL.createObjectURL(await response.blob());
			next();
		})();
		return loading;
	};

	const play = async () => {
		try {
			await load();
			await video.play();
		} catch {
			// No footage or no permission to play: the still picture stays.
			if (!('live' in root.dataset)) loading = null;
		}
	};
	const label = () => {
		toggle.textContent = video.paused ? 'Play' : 'Pause';
	};
	video.addEventListener('play', label);
	video.addEventListener('pause', label);

	range.disabled = false;
	toggle.hidden = false;
	range.addEventListener('input', () => {
		touched = true;
		settling = false;
		show(sliderMs(Number(range.value)));
		if (head < 0) {
			// Nothing to compare yet: play just long enough to fill the longest delay.
			void play().then(() => {
				if (!wanted) setTimeout(() => !wanted && video.pause(), MAX_MS * 2);
			});
		}
		draw();
	});
	reset.addEventListener('click', () => {
		touched = true;
		settling = false;
		range.value = String(PLANCK_STOP);
		show(PLANCK_MS);
		draw();
		range.focus();
	});
	toggle.addEventListener('click', () => {
		wanted = video.paused;
		if (wanted) void play();
		else video.pause();
	});

	new ResizeObserver(resize).observe(stage);
	wanted = !reduced.matches && !connection?.saveData;
	new IntersectionObserver(([entry]) => {
		if (!entry?.isIntersecting) video.pause();
		else if (wanted) void play();
	}).observe(stage);
}

for (const root of document.querySelectorAll<HTMLElement>('[data-delay]')) mount(root);
