import { describe, expect, test } from 'bun:test';
import { describeDelay, MAX_MS, PLANCK_MS, sampleAt } from './delay';

describe('reticle history', () => {
	const history = [
		{ time: 0, x: 0, y: 20 },
		{ time: 100, x: 200, y: 0 },
		{ time: 160, x: 80, y: 60 },
		{ time: 200, x: 120, y: 60 },
	];

	test('12.4 ms falls between two 60 Hz positions, not on either frame', () => {
		const now = 1000 / 60;
		const point = sampleAt(
			[
				{ time: 0, x: 0, y: 100 },
				{ time: now, x: now, y: 100 - 2 * now },
			],
			now - PLANCK_MS,
		);
		expect(point?.x).toBeCloseTo(now - 12.4, 8);
		expect(point?.y).toBeCloseTo(100 - 2 * (now - 12.4), 8);
	});

	test.each([
		[0, 120, 60],
		[50, 100, 50],
		[100, 200, 0],
		[120, 160, 4],
		[MAX_MS, 0, 20],
	])('%d ms on an uneven path', (ms, x, y) => {
		expect(sampleAt(history, 200 - ms)).toMatchObject({ x, y });
	});

	test('clamps outside the recorded interval', () => {
		expect(sampleAt(history, -1)).toEqual(history[0]);
		expect(sampleAt(history, 201)).toEqual(history.at(-1));
	});
	test('empty and single-point histories', () => {
		expect(sampleAt([], 1)).toBeUndefined();
		const only = history.slice(0, 1);
		expect(sampleAt(only, -100)).toEqual(only[0]);
		expect(sampleAt(only, 100)).toEqual(only[0]);
	});
	test('prefers the last input at the same timestamp', () => {
		const latest = { time: 200, x: 7, y: 8 };
		expect(sampleAt([...history, latest], 200)).toEqual(latest);
	});
});

test('only the measured delay gets the Planck label', () => {
	expect(describeDelay(12.4)).toBe('Measured on Planck');
	expect(describeDelay(0)).toBe('No added delay');
	for (const ms of [0.1, 12, 12.5, 50, 120, 200]) expect(describeDelay(ms)).toBe('Simulated delay');
});
