// Returns list of required lights indices
export function greedySolver(lights, targets, radius) {
  let uncovered = [...targets];
  let active = [];
  while (uncovered.length > 0) {
    // Pick light that covers most uncovered points
    let bestIdx = -1, maxCovered = 0;
    lights.forEach((l, i) => {
      const covered = uncovered.filter(
        t => Math.hypot(l.x - t.x, l.y - t.y) <= radius
      );
      if (covered.length > maxCovered) {
        maxCovered = covered.length;
        bestIdx = i;
      }
    });
    if (bestIdx === -1) break; // no progress
    active.push(bestIdx);
    // Remove covered
    uncovered = uncovered.filter(
      t => Math.hypot(lights[bestIdx].x - t.x, lights[bestIdx].y - t.y) > radius
    );
  }
  return { activeLights: active, totalTargets: targets.length };
}
