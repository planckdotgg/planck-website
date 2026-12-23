import { describe, expect, test } from 'bun:test';
import { flightAt, leaves, RECEIVED } from './flight';
import { FLIGHT } from './measured';

describe('one frame in flight', () => {
	test('nothing leaves before the first slice is ready', () => {
		expect(flightAt(FLIGHT.firstSlice - 0.01).slices).toEqual([0, 0, 0, 0]);
	});

	test('the first slice has crossed before the last is encoded', () => {
		const { slices } = flightAt(FLIGHT.encoded - 0.01);
		expect(slices[0]).toBe(1);
		expect(slices[3]).toBe(0);
	});

	test('the measured ends hold: first slice, encode end, all received', () => {
		expect(leaves(0)).toBeCloseTo(FLIGHT.firstSlice);
		expect(leaves(3)).toBeCloseTo(FLIGHT.encoded);
		expect(flightAt(RECEIVED + 0.001).slices).toEqual([1, 1, 1, 1]);
	});

	test('the picture shows only once the whole frame is decoded', () => {
		expect(flightAt(RECEIVED + 0.1).decoded).toBe(false);
		expect(flightAt(FLIGHT.decoded).decoded).toBe(true);
	});
});
