/**
 * Strange attractors: the published equations, a fixed-step RK4 integrator
 * over a flat Float32Array of particles, and per-system framing.
 */

export type SystemId = 'lorenz' | 'aizawa' | 'thomas';

export type ParamSpec = { key: string; label: string; min: number; max: number; step: number; value: number };

export type System = {
  id: SystemId;
  name: string;
  params: ParamSpec[];
  /** Integration step (time units) per substep. */
  h: number;
  /** Where to seed particles. */
  seed: [number, number, number];
  seedSpread: number;
  /** World framing: centre and scale so the attractor fits a ~2 unit box. */
  centre: [number, number, number];
  scale: number;
  /** Speed that maps to full vermilion. */
  vmax: number;
  /** |x| beyond which a particle is considered escaped. */
  escape: number;
  deriv: (x: number, y: number, z: number, p: Record<string, number>, out: Float64Array) => void;
};

export const SYSTEMS: Record<SystemId, System> = {
  lorenz: {
    id: 'lorenz',
    name: 'Lorenz',
    params: [
      { key: 'sigma', label: 'σ (Prandtl)', min: 4, max: 20, step: 0.1, value: 10 },
      { key: 'rho', label: 'ρ (Rayleigh)', min: 10, max: 50, step: 0.1, value: 28 },
      { key: 'beta', label: 'β', min: 1, max: 4, step: 0.01, value: 8 / 3 },
    ],
    h: 0.004,
    seed: [0.1, 0, 20],
    seedSpread: 0.6,
    centre: [0, 0, 25],
    scale: 1 / 21,
    vmax: 120,
    escape: 400,
    deriv: (x, y, z, p, o) => {
      o[0] = p.sigma * (y - x);
      o[1] = x * (p.rho - z) - y;
      o[2] = x * y - p.beta * z;
    },
  },
  aizawa: {
    id: 'aizawa',
    name: 'Aizawa',
    params: [
      { key: 'a', label: 'a', min: 0.5, max: 1.2, step: 0.005, value: 0.95 },
      { key: 'b', label: 'b', min: 0.5, max: 0.9, step: 0.005, value: 0.7 },
      { key: 'd', label: 'd', min: 2, max: 5, step: 0.01, value: 3.5 },
      { key: 'e', label: 'e', min: 0.05, max: 0.5, step: 0.005, value: 0.25 },
    ],
    h: 0.008,
    seed: [0.1, 0, 0],
    seedSpread: 0.08,
    centre: [0, 0, 0.6],
    scale: 0.62,
    vmax: 5,
    escape: 20,
    deriv: (x, y, z, p, o) => {
      const c = 0.6;
      const f = 0.1;
      o[0] = (z - p.b) * x - p.d * y;
      o[1] = p.d * x + (z - p.b) * y;
      o[2] = c + p.a * z - (z * z * z) / 3 - (x * x + y * y) * (1 + p.e * z) + f * z * x * x * x;
    },
  },
  thomas: {
    id: 'thomas',
    name: 'Thomas',
    params: [{ key: 'b', label: 'b (damping)', min: 0.1, max: 0.32, step: 0.001, value: 0.208186 }],
    h: 0.05,
    seed: [0.1, 0, 0],
    seedSpread: 0.4,
    centre: [0, 0, 0],
    scale: 0.26,
    vmax: 1.6,
    escape: 60,
    deriv: (x, y, z, p, o) => {
      o[0] = Math.sin(y) - p.b * x;
      o[1] = Math.sin(z) - p.b * y;
      o[2] = Math.sin(x) - p.b * z;
    },
  },
};

const k1 = new Float64Array(3);
const k2 = new Float64Array(3);
const k3 = new Float64Array(3);
const k4 = new Float64Array(3);

/**
 * Advance every particle `steps` RK4 steps of size h. `pos` holds raw system
 * coordinates (xyz per particle); `speed` receives |ẋ| at the end.
 * Returns indices of escaped particles (NaN or beyond `escape`).
 */
export function integrate(sys: System, p: Record<string, number>, pos: Float32Array, speed: Float32Array, h: number, steps: number, escaped: number[]) {
  const n = pos.length / 3;
  const f = sys.deriv;
  for (let i = 0; i < n; i++) {
    let x = pos[i * 3];
    let y = pos[i * 3 + 1];
    let z = pos[i * 3 + 2];
    for (let s = 0; s < steps; s++) {
      f(x, y, z, p, k1);
      f(x + (h / 2) * k1[0], y + (h / 2) * k1[1], z + (h / 2) * k1[2], p, k2);
      f(x + (h / 2) * k2[0], y + (h / 2) * k2[1], z + (h / 2) * k2[2], p, k3);
      f(x + h * k3[0], y + h * k3[1], z + h * k3[2], p, k4);
      x += (h / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]);
      y += (h / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
      z += (h / 6) * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]);
    }
    if (!Number.isFinite(x + y + z) || Math.abs(x) + Math.abs(y) + Math.abs(z) > sys.escape) {
      escaped.push(i);
      continue;
    }
    pos[i * 3] = x;
    pos[i * 3 + 1] = y;
    pos[i * 3 + 2] = z;
    speed[i] = Math.hypot(k4[0], k4[1], k4[2]);
  }
}

export function defaults(sys: System): Record<string, number> {
  return Object.fromEntries(sys.params.map((q) => [q.key, q.value]));
}
