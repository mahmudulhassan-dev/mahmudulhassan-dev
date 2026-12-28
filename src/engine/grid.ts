export interface GridNoiseCell {
  col: number;
  row: number;
  level: 1 | 2 | 3 | 4;
}

export interface GridNoiseOptions {
  cols: number;
  rows: number;
  density: number;
  seed: number;
}

export function createDeterministicRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateGridNoise(options: GridNoiseOptions): GridNoiseCell[] {
  const rng = createDeterministicRng(options.seed);
  const cells: GridNoiseCell[] = [];
  for (let row = 0; row < options.rows; row++) {
    for (let col = 0; col < options.cols; col++) {
      if (rng() <= options.density) {
        const level = (Math.floor(rng() * 4) + 1) as 1 | 2 | 3 | 4;
        cells.push({ col, row, level });
      }
    }
  }
  return cells;
}
