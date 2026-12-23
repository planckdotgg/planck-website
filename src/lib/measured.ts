/**
 * Every measured number the marketing pages show, with the file in planckdotgg/planck it comes
 * from. Pages read from here, so a figure is never typed twice.
 */

/** docs/perf/live-5k120-loss.md, "Present on macOS with Destiny 2 at 5K", row "After, full
    screen, CuaDriver stopped". Milliseconds from the PC's frame to the Mac's glass. */
export const GLASS = { p50: 12.41, p99: 24.35 } as const;

/** One frame of a stream at 1080p and 120 fps in four sub-frame slices, NVENC HEVC, wired
    2.5 GbE. `encoded` and `decoded` are p50s of docs/perf/phase2-results.md ("Results");
    `firstSlice` and `decode` are p50s of the same setup in docs/perf/phase1-latency-audit.md
    (table 1a). */
export const FLIGHT = { firstSlice: 0.8, encoded: 1.47, decoded: 3.08, decode: 1.11 } as const;

/** Encode time for HEVC at 1080p and 120 fps, p50 in ms. */
export const ENCODERS = [
	// docs/perf/phase2-results.md, "1080p120, 1 slice", host encode.
	{ api: 'NVENC', maker: 'NVIDIA', part: 'RTX 4080', ms: 1.44 },
	// docs/perf/phase1-latency-audit.md table 1c, "synth AMF 120 fps".
	{ api: 'AMF', maker: 'AMD', part: 'RX 6700 XT', ms: 3.05 },
	// docs/spikes/phase0-spike2.md, "VideoToolbox on the M5 Pro", NV12 from BGRA.
	{ api: 'VideoToolbox', maker: 'Apple', part: 'M5 Pro', ms: 5.05 },
	// The runtime loads and opens a session; the repo has no encode time for it.
	{ api: 'oneVPL', maker: 'Intel', part: 'UHD 770', ms: null },
] as const;

/** docs/perf/phase2-results.md, "Input one-way", 1080p120, in ms. */
export const INPUT = { p50: 0.17, p99: 0.82 } as const;
