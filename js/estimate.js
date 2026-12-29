// Price math only, no page code. state: { mode: "items"|"size", counts, size, onsite: [ids], stairs }
window.estimate = function (cfg, state) {
  const lines = [], counts = state.counts || {};
  const chosen = cfg.items.filter(i => counts[i.id] > 0);
  const sizeFor = v => cfg.sizes.find(s => v <= s.maxCuFt);
  let cuFt = 0, last = null;

  if (state.mode === "size") {
    last = cfg.sizes.find(s => s.id === state.size) || null;
    if (last) { cuFt = last.maxCuFt; lines.push({ label: last.name, amount: last.price }); }
  } else {
    cuFt = chosen.reduce((n, i) => n + i.cuFt * counts[i.id], 0);
    const full = cfg.sizes[cfg.sizes.length - 1];
    let left = cuFt, trucks = 0;
    while (left > full.maxCuFt) { left -= full.maxCuFt; trucks++; }
    if (trucks) lines.push({ label: trucks === 1 ? "First full truck" : trucks + " full trucks", amount: trucks * full.price });
    if (left > 0) { last = sizeFor(left); lines.push({ label: last.name, amount: last.price }); }
  }

  const hasLoad = lines.length > 0;
  if (hasLoad) {
    chosen.filter(i => i.fee).forEach(i =>
      lines.push({ label: i.name + " disposal" + (counts[i.id] > 1 ? " × " + counts[i.id] : ""), amount: i.fee * counts[i.id] }));
    if (state.stairs) lines.push({ label: "Above the 2nd floor", amount: cfg.stairsFee });
  }
  const total = lines.reduce((n, l) => n + l.amount, 0);
  const next = last && cfg.sizes[cfg.sizes.indexOf(last) + 1];
  return {
    lines, total, hasLoad, cuFt,
    fill: cuFt / cfg.truckCubicFeet,
    nextUp: next ? { name: next.name, total: total - last.price + next.price } : null,
    onsite: cfg.onsite.filter(o => (state.onsite || []).includes(o.id))
  };
};
