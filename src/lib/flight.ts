import { FLIGHT } from './measured';

export const SLICES = 4;
/** When the last slice is in. Decoding is the last thing that happens before `decoded`. */
export const RECEIVED = FLIGHT.decoded - FLIGHT.decode;
/** How long one slice is on its way. */
const CROSSING = RECEIVED - FLIGHT.encoded;

const clamp = (n: number) => Math.min(1, Math.max(0, n));

/** When slice `i` leaves the encoder: the first and last are measured, the middle two spaced
    evenly between them. */
export const leaves = (i: number) =>
	FLIGHT.firstSlice + ((FLIGHT.encoded - FLIGHT.firstSlice) * i) / (SLICES - 1);

export interface Moment {
	/** How far each slice is from the PC (0) to the Mac (1). */
	slices: number[];
	decoded: boolean;
	label: string;
}

function labelAt(ms: number): string {
	if (ms >= FLIGHT.decoded) return 'Frame decoded on the Mac';
	if (ms >= RECEIVED) return 'Mac decodes the assembled frame';
	if (ms >= FLIGHT.encoded) return 'Final slice in transit over LAN';
	if (ms >= FLIGHT.firstSlice) return 'Early slices transmit while the PC keeps encoding';
	return 'PC encodes the first slice';
}

/** Where one frame is, `ms` after the PC presented it. */
export function flightAt(ms: number): Moment {
	return {
		slices: Array.from({ length: SLICES }, (_, i) => clamp((ms - leaves(i)) / CROSSING)),
		decoded: ms >= FLIGHT.decoded,
		label: labelAt(ms),
	};
}
