import type { CalcParams } from './types';

export interface CalcResult {
  h: number;
  τ: number;
  values: number[][];
}

export interface TemperatureRange {
  from: number;
  to: number;
  name: string;
  color: string;
}

export function calc({
  L,
  λ,
  ρ,
  c,
  T0,
  Tleft,
  Tright,
  timeEnd,
  Nl,
  Nt,
}: CalcParams): CalcResult {
  const h = L / (Nl - 1);
  const τ = timeEnd / Nt;

  const A = λ / (h * h);
  const C = A;
  const rhoCPerTau = (ρ * c) / τ;
  const B = 2.0 * A + rhoCPerTau;

  const currentT: number[] = Array(Nl).fill(T0);
  currentT[0] = Tleft;
  currentT[Nl - 1] = Tright;

  const values: number[][] = Array.from({ length: Nt + 1 }, () => []);
  values[0] = [...currentT];

  const alpha: number[] = Array(Nl).fill(0);
  const beta: number[] = Array(Nl).fill(0);

  for (let t = 1; t <= Nt; t++) {
    alpha[0] = 0.0;
    beta[0] = Tleft;

    for (let k = 1; k < Nl - 1; k++) {
      const F = -rhoCPerTau * currentT[k];
      const denominator = B - C * alpha[k - 1];

      alpha[k] = A / denominator;
      beta[k] = (C * beta[k - 1] - F) / denominator;
    }
    currentT[Nl - 1] = Tright;
    for (let k = Nl - 2; k >= 0; k--) {
      currentT[k] = alpha[k] * currentT[k + 1] + beta[k];
    }

    values[t] = [...currentT];
  }

  return { h, τ, values };
}

export function getMinMax(matrix: number[][]): { min: number; max: number } {
  let min = Infinity;
  let max = -Infinity;

  for (const row of matrix) {
    for (const value of row) {
      if (value < min) min = value;
      if (value > max) max = value;
    }
  }

  if (min === Infinity || max === -Infinity) {
    return { min: 0, max: 0 };
  }

  return { min, max };
}

export function getTemperatureRanges(
  min: number,
  max: number,
  steps: number
): TemperatureRange[] {
  const step = (max - min) / steps;

  return Array.from({ length: steps }, (_, i) => ({
    from: min + i * step,
    to: min + (i + 1) * step,
    name: '',
    color: getHeatmapHex(steps > 1 ? i / (steps - 1) : 0),
  }));
}

function getHeatmapHex(t: number): string {
  const clamped = Math.max(0, Math.min(1, t));
  const hue = (1 - clamped) * 240;
  return hslToHex(hue, 100, 50);
}

function hslToHex(h: number, s: number, l: number): string {
  const lightness = l / 100;
  const chromaFactor = (s * Math.min(lightness, 1 - lightness)) / 100;

  const toHexChannel = (n: number): string => {
    const k = (n + h / 30) % 12;
    const color =
      lightness - chromaFactor * Math.max(Math.min(k - 3, 9 - k, 1), -1);

    return Math.round(255 * color)
      .toString(16)
      .padStart(2, '0');
  };

  return `#${toHexChannel(0)}${toHexChannel(8)}${toHexChannel(4)}`.toUpperCase();
}
