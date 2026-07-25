// Deterministic seeded PRNG (mulberry32). Using Math.random() in demo data
// would produce different values on the server render vs. the client
// hydration pass, so every "sensor reading" in this MVP is derived from a
// seed instead. It behaves the same way as replaying a historian export.

export function hashSeed(str: string): number {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return h >>> 0;
}

export function mulberry32(seed: number) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Rng {
  private rand: () => number;
  constructor(seedStr: string) {
    this.rand = mulberry32(hashSeed(seedStr));
  }
  next(): number {
    return this.rand();
  }
  range(min: number, max: number): number {
    return min + this.rand() * (max - min);
  }
  int(min: number, max: number): number {
    return Math.floor(this.range(min, max + 1));
  }
  pick<T>(arr: T[]): T {
    return arr[Math.floor(this.rand() * arr.length)];
  }
  bool(p = 0.5): boolean {
    return this.rand() < p;
  }
  gaussianNoise(scale: number): number {
    // Box-Muller
    const u1 = Math.max(this.rand(), 1e-6);
    const u2 = this.rand();
    return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2) * scale;
  }
}
