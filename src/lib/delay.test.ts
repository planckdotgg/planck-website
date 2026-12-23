import { describe, expect, test } from 'bun:test';
import {
	advance,
	cover,
	describeDelay,
	drawnTime,
	MAX_MS,
	pickFrame,
	RING,
	sliderMs,
} from './delay';

const f = 1 / 60;

describe('delay demo', () => {
	test('the slider has a stop on the measured figure', () => {
		expect(sliderMs(12)).toBe(12.4);
		expect(sliderMs(13)).toBe(13);
		expect(describeDelay(12.4)).toBe('Planck, measured');
		expect(describeDelay(0)).toBe('The same frame on both');
		expect(describeDelay(17)).toBe('1 frame behind at 60 fps');
		expect(describeDelay(100)).toBe('6 frames behind at 60 fps');
	});

	test('12.4 ms draws as one whole frame of delay, never as none', () => {
		const times = [0, f, 2 * f, 3 * f];
		expect(pickFrame(times, 3 * f, 12.4)).toBe(2);
		expect(pickFrame(times, 3 * f, 0)).toBe(3);
	});

	test('the ring holds the longest delay', () => {
		const times = Array.from({ length: RING }, (_, i) => i * f);
		const now = (RING - 1) * f;
		expect(now * 1000).toBeGreaterThanOrEqual(MAX_MS - 0.001);
		expect(pickFrame(times, now, MAX_MS)).toBe(0);
	});

	test('an empty ring has no frame', () => {
		expect(pickFrame([undefined, undefined], 1, 100)).toBe(-1);
	});

	test('the clock keeps running when the clip loops', () => {
		expect(advance(5, null, 0)).toBe(5);
		expect(advance(5, 1, 1 + f)).toBeCloseTo(5 + f);
		expect(advance(5, 8.9, 0)).toBeCloseTo(5 + f);
	});

	test('cover fills the box and keeps the aspect ratio', () => {
		const wide = cover(1280, 720, 1440, 480);
		expect(wide.sw).toBeCloseTo(1280);
		expect(wide.sh).toBeCloseTo(1280 / 3);
		expect(wide.sy * 2 + wide.sh).toBeCloseTo(720);
		const tall = cover(1280, 720, 390, 400);
		expect(tall.sh).toBeCloseTo(720);
		expect(tall.sw / tall.sh).toBeCloseTo(390 / 400);
	});
});

describe('the time of a drawn picture', () => {
	test('is the frame the callback names', () => {
		expect(drawnTime(1.1, 1.108)).toBe(1.1);
	});
	test('is where the video has got to when the callback ran late', () => {
		expect(drawnTime(1.1, 1.25)).toBe(1.25);
	});
	test('stays with the frame when the clip has just looped', () => {
		expect(drawnTime(8.93, 0.01)).toBe(8.93);
	});
});
