import { babySize } from "./babySize";

// Interpolate in log space using the adjacent intervals to estimate slopes.
// The harmonic mean keeps the curve monotone when the data is monotone.
function slope(left: number, right: number) {
  if (left * right <= 0) return 0;
  return (2 * left * right) / (left + right);
}

function estimateMetric(week: number, days: number, metric: "length_cm" | "weight_g") {
  const current = babySize[week][metric];
  const next = babySize[week + 1]?.[metric];
  if (!days || next === undefined) return current;

  // log1p also handles the zero weights in the early weeks.
  const start = Math.log1p(current);
  const end = Math.log1p(next);
  const delta = end - start;
  const previous = babySize[week - 1]?.[metric];
  const following = babySize[week + 2]?.[metric];
  const startSlope = previous === undefined ? delta : slope(start - Math.log1p(previous), delta);
  const endSlope = following === undefined ? delta : slope(delta, Math.log1p(following) - end);
  const t = days / 7;
  const t2 = t * t;
  const t3 = t2 * t;
  const value = (2 * t3 - 3 * t2 + 1) * start
    + (t3 - 2 * t2 + t) * startSlope
    + (-2 * t3 + 3 * t2) * end
    + (t3 - t2) * endSlope;
  return Math.max(0, Math.expm1(value));
}

export function estimateBabySize(week: number, days: number) {
  if (!Number.isInteger(week) || !babySize[week] || !Number.isInteger(days) || days < 0 || days > 6) return null;
  return {
    length_cm: Math.round(estimateMetric(week, days, "length_cm") * 10) / 10,
    weight_g: Math.round(estimateMetric(week, days, "weight_g") * 10) / 10,
  };
}
