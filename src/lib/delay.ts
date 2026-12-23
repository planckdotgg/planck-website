/** The arithmetic of the hero's delay demo; src/scripts/delay.ts draws it. */
import { GLASS } from './measured';

export const CLIP_FPS = 60;
export const MAX_MS = 200;
/** The measured median, rounded as the page shows it. */
export const PLANCK_MS = Math.round(GLASS.p50 * 10) / 10;
/** The slider moves in whole milliseconds; this stop stands for PLANCK_MS. */
export const PLANCK_STOP = Math.floor(PLANCK_MS);
/** Enough frames for the longest delay, plus the current one. */
export const RING = Math.ceil((MAX_MS * CLIP_FPS) / 1000) + 1;

export const sliderMs = (value: number) => (value === PLANCK_STOP ? PLANCK_MS : value);

export function describeDelay(ms: number): string {
	if (ms === PLANCK_MS) return 'Planck, measured';
	const frames = Math.round((ms * CLIP_FPS) / 1000);
	if (frames === 0) return 'The same frame on both';
	return frames === 1 ? '1 frame behind at 60 fps' : `${frames} frames behind at 60 fps`;
}

/** The time of the picture a video draws right now. It is the frame the callback names, unless the
    callback ran late: the video has then moved on, and naming the old frame would show a delay
    that is not there. */
export function drawnTime(mediaTime: number, currentTime: number): number {
	const late = currentTime - mediaTime;
	return late > 1.5 / CLIP_FPS && late < 1 ? currentTime : mediaTime;
}

/** Media time runs back to 0 when the clip loops; this clock keeps counting up. */
export function advance(clock: number, last: number | null, mediaTime: number): number {
	if (last === null) return clock;
	const step = mediaTime - last;
	return clock + (step > 0 && step < 1 ? step : 1 / CLIP_FPS);
}

/** The stored frame closest to `ms` before `now`. Times are in seconds, undefined when empty. */
export function pickFrame(times: readonly (number | undefined)[], now: number, ms: number): number {
	const target = now - ms / 1000;
	let best = -1;
	let distance = Number.POSITIVE_INFINITY;
	times.forEach((t, i) => {
		if (t === undefined) return;
		const d = Math.abs(t - target);
		if (d < distance) {
			best = i;
			distance = d;
		}
	});
	return best;
}

/** The part of a w × h source that fills a box, as object-fit: cover does. */
export function cover(w: number, h: number, boxW: number, boxH: number) {
	const scale = Math.max(boxW / w, boxH / h);
	const sw = boxW / scale;
	const sh = boxH / scale;
	return { sx: (w - sw) / 2, sy: (h - sh) / 2, sw, sh };
}
