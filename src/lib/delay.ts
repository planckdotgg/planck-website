import { GLASS } from './measured';

export const MAX_MS = 200;
export const PLANCK_MS = Math.round(GLASS.p50 * 10) / 10;

export function describeDelay(ms: number): string {
	if (ms === PLANCK_MS) return 'Measured on Planck';
	return ms === 0 ? 'No added delay' : 'Simulated delay';
}

export type Sample = { time: number; x: number; y: number };

/** Samples arrive in chronological order on the performance.now() clock, in ms. */
export function sampleAt(history: readonly Sample[], time: number): Sample | undefined {
	for (let i = history.length - 1; i >= 0; i--) {
		const a = history[i];
		if (!a || a.time > time) continue;
		const b = history[i + 1];
		if (!b || a.time === time) return a;
		const t = (time - a.time) / (b.time - a.time);
		return { time, x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
	}
	return history[0];
}
