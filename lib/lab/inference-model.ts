/**
 * Illustrative expected-value model of an LLM request pipeline.
 * EVERY NUMBER HERE IS MADE UP for illustration. Not measurements, not
 * ZEVQORA results, not any vendor's pricing.
 */

export type RouteId = 'cache' | 'rule' | 'small' | 'large';

export type InferenceParams = {
  cache: boolean;
  cacheHit: number; // share of traffic that repeats
  rule: boolean;
  known: number; // share of remaining traffic with a known, rule-answerable intent
  small: boolean;
  smallShare: number; // share of what's left that the router sends to the small model
  batching: boolean;
};

/** Made-up per-path figures. Cost is in "units" where one large-model call = 1.00. */
export const FIG = {
  overhead: { latency: 8, cost: 0 }, // tokenise + route
  large: { latency: 1400, cost: 1.0, quality: 0.95 },
  small: { latency: 380, cost: 0.08, quality: 0.92 }, // quality of answers the verifier accepts
  verify: { latency: 60, cost: 0.03 },
  escalate: 0.18, // share of small-model answers the verifier rejects → large model
  cache: { latency: 25, cost: 0.002, quality: 0.94 }, // slightly stale sometimes
  rule: { latency: 4, cost: 0.0001, quality: 0.99 },
  batch: { costFactor: 0.65, queue: 90 }, // model calls only
};

export type PathFigures = { id: RouteId; p: number; latency: number; cost: number; quality: number; enabled: boolean };
export type ModelResult = { paths: PathFigures[]; latency: number; cost: number; quality: number; baseline: { latency: number; cost: number; quality: number } };

export function evaluate(x: InferenceParams): ModelResult {
  const bf = x.batching ? FIG.batch.costFactor : 1;
  const bq = x.batching ? FIG.batch.queue : 0;
  const o = FIG.overhead;

  const pCache = x.cache ? x.cacheHit : 0;
  let rem = 1 - pCache;
  const pRule = x.rule ? rem * x.known : 0;
  rem -= pRule;
  const pSmall = x.small ? rem * x.smallShare : 0;
  const pLarge = rem - pSmall;

  const large = { latency: o.latency + FIG.large.latency + bq, cost: FIG.large.cost * bf, quality: FIG.large.quality };
  const e = FIG.escalate;
  const small = {
    latency: o.latency + FIG.small.latency + bq + FIG.verify.latency + e * (FIG.large.latency + bq),
    cost: (FIG.small.cost + FIG.verify.cost) * bf + e * FIG.large.cost * bf,
    quality: (1 - e) * FIG.small.quality + e * FIG.large.quality,
  };
  const paths: PathFigures[] = [
    { id: 'cache', p: pCache, latency: o.latency + FIG.cache.latency, cost: FIG.cache.cost, quality: FIG.cache.quality, enabled: x.cache },
    { id: 'rule', p: pRule, latency: o.latency + FIG.rule.latency, cost: FIG.rule.cost, quality: FIG.rule.quality, enabled: x.rule },
    { id: 'small', p: pSmall, ...small, enabled: x.small },
    { id: 'large', p: pLarge, ...large, enabled: true },
  ];
  const sum = (k: 'latency' | 'cost' | 'quality') => paths.reduce((a, q) => a + q.p * q[k], 0);
  const base = { latency: o.latency + FIG.large.latency, cost: FIG.large.cost, quality: FIG.large.quality };
  return { paths, latency: sum('latency'), cost: sum('cost'), quality: sum('quality'), baseline: base };
}

export const ROUTE_LABEL: Record<RouteId, string> = { cache: 'Prompt cache', rule: 'Deterministic rule', small: 'Small model + verifier', large: 'Large model' };
