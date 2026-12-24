export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export const clamp = (v: number, min: number, max: number): number => Math.min(max, Math.max(min, v));

export const clamp01 = (v: number): number => clamp(v, 0, 1);
