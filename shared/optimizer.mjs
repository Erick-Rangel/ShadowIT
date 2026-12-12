// El estado incluye solo las plazas libres que aún pueden afectar a perfiles futuros.
// Si coinciden el tamaño y esas plazas, basta conservar el prefijo más barato.
// La cadena de cantidades permite desempatar en orden de perfil sin copiar arreglos.
const capacity = 50;
const better = (a, b) =>
  a.cents < b.cents || (a.cents === b.cents && a.path > b.path);
// Una vez acotada la búsqueda, los costos marginales evitan recorrer todas
// las aplicaciones por cada incorporación. Solo materializamos los finalistas.
function extend(states, k, active, enabled, last, prices) {
  const width = last ? 1 : 4,
    winners = Array.from({ length: capacity + 1 }, () => []);
  const steps = new Float64Array(capacity + 1);
  for (const prev of states) {
    steps.fill(0);
    for (const i of active) steps[prev.remaining[i]] += prices[i];
    let cents = prev.cents,
      increment = 0;
    for (let extra = 0; extra <= (enabled ? capacity - prev.n : 0); extra++) {
      if (extra) {
        increment += steps[extra - 1];
        cents += increment;
      }
      const n = prev.n + extra,
        group = winners[n];
      if (group.length === width && group[width - 1].cents < cents) continue;
      const path =
        prev.path + String.fromCharCode(extra + (k === 2 ? prev.managers : 0));
      const candidate = { n, cents, path, prev, extra };
      let pos = group.length;
      while (pos && better(candidate, group[pos - 1])) pos--;
      if (pos < width) {
        group.splice(pos, 0, candidate);
        if (group.length > width) group.pop();
      }
    }
  }
  return winners.flat().map(({ n, cents, path, prev, extra }) => {
    const remaining = prev.remaining.slice();
    for (const i of active) remaining[i] = Math.max(0, remaining[i] - extra);
    return { n, cents, path, remaining, managers: prev.managers };
  });
}
export function optimize(min, masks, free, prices, covered) {
  const base = min.slice();
  base[2] = Math.max(base[2], Math.ceil(base[0] / 5));
  const size = base.reduce((sum, x) => sum + x, 0);
  if (size > capacity || base.some((x, k) => x && !(covered & (1 << k))))
    return { plans: [], estimated: false };
  const left = free.map((v, i) =>
    Math.min(
      capacity,
      v - base.reduce((s, x, k) => s + ((masks[i] >> k) & 1) * x, 0),
    ),
  );
  const cost = left.reduce((s, v, i) => s + Math.max(0, -v) * prices[i], 0);
  let states = [
      {
        n: size,
        cents: cost,
        path: "",
        remaining: left.map((x) => Math.max(0, x)),
      },
    ],
    estimated = false;
  const indices = masks.map((_, i) => i);
  for (let k = 0; k < base.length; k++) {
    const bit = 1 << k,
      active = indices.filter(
        (i) => masks[i] & bit || (k === 0 && masks[i] & 4),
      );
    const shared = indices.filter(
      (i) =>
        left[i] > 0 &&
        left[i] < capacity - size &&
        masks[i] >> (k + 1) &&
        masks[i] & ((2 * bit - 1) | 4),
    );
    const groups = Array.from({ length: 51 }, () => new Map());
    const enabled = covered & bit && (k !== 0 || covered & 4);
    if (estimated) {
      states = extend(
        states,
        k,
        active,
        enabled,
        k === base.length - 1,
        prices,
      );
      continue;
    }
    for (const prev of states) {
      for (let extra = 0; extra <= (enabled ? capacity - prev.n : 0); extra++) {
        // Reservar gestión al añadir desarrollo deja independientes las decisiones siguientes.
        const managers =
          k === 0 ? Math.max(0, Math.ceil((base[0] + extra) / 5) - base[2]) : 0;
        const n = prev.n + extra + managers;
        if (n > capacity) break;

        let cents = prev.cents;
        for (const i of active) {
          const used =
            (masks[i] & bit ? extra : 0) + (masks[i] & 4 ? managers : 0);
          const delta = prev.remaining[i] - used;
          if (delta < 0) cents -= delta * prices[i];
        }

        const path =
          prev.path +
          String.fromCharCode(extra + (k === 2 ? prev.managers : 0));
        const group = groups[n];
        const candidate = {
          n,
          cents,
          path,
          remaining: null,
          managers: k === 0 ? managers : prev.managers,
        };
        const remaining = prev.remaining.slice();
        for (const i of active)
          remaining[i] = Math.max(
            0,
            remaining[i] -
              (masks[i] & bit ? extra : 0) -
              (masks[i] & 4 ? managers : 0),
          );
        let key = "";
        for (const i of shared) key += String.fromCharCode(remaining[i]);
        const old = group.get(key);
        if (!old || better(candidate, old)) {
          candidate.remaining = remaining;
          group.set(key, candidate);
        }
      }
    }
    const many = groups.reduce((s, g) => s + g.size, 0) > 384;
    if (many && min.length <= 5) return null;
    states = [];
    for (const group of groups) {
      const options = Array.from(group.values());
      // Con solapamiento extremo acotamos la búsqueda y señalamos la estimación.
      if (many && options.length > 4) {
        options.sort((a, b) => (better(a, b) ? -1 : 1));
        options.length = 4;
        estimated = true;
      }
      states.push(...options);
    }
  }
  const plans = [];
  for (const { n, cents, path } of states)
    plans[n] = { n, cents, roles: base.map((x, k) => x + path.charCodeAt(k)) };
  return { plans, estimated };
}

// Respaldo exacto para inventarios pequeños con muchos cruces.
export function enumerate(min, masks, free, prices, covered) {
  // Agrupamos por perfiles compartidos. Cada grupo se cobra una vez, al fijar su último perfil.
  const groups = Array.from(min, () => new Map());
  masks.forEach((mask, i) => {
    if (!mask) return;
    const group = groups[Math.floor(Math.log2(mask))];
    if (!group.has(mask)) group.set(mask, new Float64Array(51));
    const costs = group.get(mask);
    for (let n = free[i] + 1; n <= 50; n++)
      costs[n] += (n - free[i]) * prices[i];
  });
  const tables = groups.map((g) =>
    Array.from(g, ([mask, costs]) => ({ mask, costs })),
  );
  const plans = [],
    counts = new Uint8Array(1 << min.length),
    roles = min.slice();
  // El recorrido descendente deshace empates en orden de perfil.
  function visit(k, total, spent) {
    const bit = 1 << k;
    const lower = k === 2 ? Math.max(min[k], Math.ceil(roles[0] / 5)) : min[k];
    for (let q = covered & bit ? 50 - total : 0; q >= lower; q--) {
      roles[k] = q;
      const n = total + q;
      let cost = spent;
      for (const { mask, costs } of tables[k])
        cost += costs[counts[mask - bit] + q];
      if (k + 1 < roles.length) {
        for (let j = 0; j < bit; j++) counts[bit + j] = counts[j] + q;
        visit(k + 1, n, cost);
      } else if (!plans[n] || plans[n].cents > cost) {
        plans[n] = { n, cents: cost, roles: roles.slice() };
      }
    }
  }
  visit(0, 0, 0);
  return { plans, estimated: false };
}
