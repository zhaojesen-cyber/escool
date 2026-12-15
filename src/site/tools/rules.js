// Kilograms, millimetres, and IDR. Empty optional values are never estimates.
export const limit = (p) => Number(p.production.split("-").at(-1));
export function demand(v) {
  const peak = v.mode === "kg" ? v.hour : v.peak;
  if (v.mode === "kg") {
    if (
      !(v.daily > 0 && v.daily <= 100000) ||
      (peak != null && !(peak > 0 && peak <= v.daily))
    )
      return null;
    return { daily: v.daily, peak };
  }
  const { cups, grams, margin } = v;
  if (
    ![cups, grams, margin].every(Number.isInteger) ||
    !(
      cups > 0 &&
      cups <= 100000 &&
      grams > 0 &&
      grams <= 5000 &&
      margin >= 0 &&
      margin <= 200
    ) ||
    (peak != null && !(Number.isInteger(peak) && peak > 0 && peak <= cups))
  )
    return null;
  return {
    daily: (cups * grams * (100 + margin)) / 100000,
    peak: peak == null ? null : (peak * grams) / 1000,
  };
}

export function machineSize(p) {
  const pieces = p.dimensions.split("\n").map((s) =>
    s
      .match(/^(\d+)[*x](\d+)[*x](\d+)/i)
      ?.slice(1)
      .map(Number),
  );
  if (pieces.some((piece) => !piece)) return null;
  // For separate head and bin show the individual dimensions, confirm assembly on site.
  return {
    width: Math.max(...pieces.map((n) => n[0])),
    depth: Math.max(...pieces.map((n) => n[1])),
    height: Math.max(...pieces.map((n) => n[2])),
    split: pieces.length > 1,
  };
}

export function select(products, v, prices = {}) {
  const need = demand(v);
  if (
    !need ||
    ["width", "height", "depth", "budget"].some(
      (k) =>
        v[k] != null &&
        !(
          Number.isSafeInteger(v[k]) &&
          v[k] > 0 &&
          v[k] <= (k === "budget" ? 1e12 : 100000)
        ),
    )
  )
    return null;
  const possible = [],
    rejected = [];
  for (const p of products) {
    if ((v.scenario === "home") !== (p.category === "compact")) continue;
    const size = machineSize(p),
      price = prices[p.id]?.amount;
    const reasons = [];
    if (
      v.water &&
      !(
        {
          bottle: ["dual"],
          tap: ["dual", "tap"],
          manual: ["manual", "pump"],
          pump: ["pump"],
        }[v.water] || []
      ).includes(p.inlet)
    )
      reasons.push("water");
    if (
      size &&
      ["width", "depth", "height"].some((k) => v[k] && v[k] < size[k])
    )
      reasons.push("size");
    if (limit(p) < need.daily) reasons.push("capacity");
    if (price && v.budget && price > v.budget) reasons.push("budget");
    if (reasons.length) {
      rejected.push({ p, reasons });
      continue;
    }
    const flags = [];
    if (!size || size.split || !v.width || !v.height || !v.depth)
      flags.push("size");
    if (!v.water) flags.push("water");
    if (need.peak == null) flags.push("peak");
    else if (need.peak > p.storage) flags.push("storage");
    if (v.budget && !price) flags.push("price");
    if (need.daily >= Number(p.production.split("-")[0])) flags.push("output");
    possible.push({ p, flags });
  }
  const score = ({ p, flags }) =>
    Number(flags.includes("price")) * 10000 +
    Number(flags.includes("storage")) * 2000 +
    limit(p);
  possible.sort((a, b) => score(a) - score(b));
  return { need, possible, rejected };
}

export function cost(v, product) {
  const { use, replace, unit, days, investment, upkeep } = v;
  const fees = v.meter ? [v.kwh, v.tariff, v.m3, v.waterRate] : [v.utilities];
  if (
    ![use, replace, unit, days, investment, upkeep, ...fees].every(
      (x) => Number.isFinite(x) && x >= 0 && x <= 1e12,
    ) ||
    !(
      use > 0 &&
      use <= 100000 &&
      unit > 0 &&
      days >= 1 &&
      days <= 31 &&
      Number.isInteger(days) &&
      investment > 0 &&
      replace <= use
    )
  )
    return { error: "invalid" };
  if (product && replace > limit(product)) return { error: "capacity" };
  const utilities = v.meter
    ? v.kwh * v.tariff + v.m3 * v.waterRate
    : v.utilities;
  const buy = use * unit * days,
    remaining = (use - replace) * unit * days;
  const own = remaining + utilities + upkeep;
  if (Math.max(own, buy) * 36 + investment > Number.MAX_SAFE_INTEGER)
    return { error: "invalid" };
  const saving = Math.round((buy - own) * 100) / 100;
  return {
    buy,
    remaining,
    own,
    saving,
    months: saving > 0 ? investment / saving : null,
    net: saving * 36 - investment,
  };
}
