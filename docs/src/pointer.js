// Sample motion in elapsed seconds. Every frame can be rendered out of order.
(() => {
  const clamp = (x) => Math.min(1, Math.max(0, x));
  function duration(distance, drag = false) {
    const speed = XP.project.pointerSpeed;
    const scale = speed === '快速' ? 0.72 : speed === '舒缓' ? 1.4 : 1;
    return Math.min(0.41, 0.085 + 0.0107 * Math.sqrt(distance)) * scale * (drag ? 1.3 : 1);
  }
  // Slightly earlier peak velocity, with a smooth approach and no oscillation.
  function progress(elapsed, span, distance, mode) {
    if (elapsed >= span) return 1;
    if (elapsed <= 0) return 0;
    const run = Math.min(span, duration(distance, mode === 'drag'));
    const slack = span - run;
    let pause;
    if (mode === 'drag') pause = Math.min(0.065, slack * 0.18);
    else if (mode === 'first') pause = Math.min(0.07, slack * 0.22);
    else if (mode === 'manual') pause = slack;
    else pause = Math.max(0, slack - 0.045);
    const t = clamp((elapsed - pause) / run);
    const x = t + 0.32 * t * (1 - t);
    return x * x * (3 - 2 * x);
  }
  function drag(t, start, end, dx, dy, units = XP.resolved[XP.index].sec) {
    return progress((t - start) * units, (end - start) * units, Math.hypot(dx, dy), 'drag');
  }
  function sample(t, points, manual = false) {
    let i = 0;
    while (i + 1 < points.length && points[i + 1][0] <= t + 1e-9) i++;
    const a = points[i],
      b = points[i + 1];
    const first = i === 0 && a[0] === 0;
    const from = first && b && (!manual || a[4] === 'start') ? pointer.origin : null;
    const x = from?.x ?? a[1],
      y = from?.y ?? a[2];
    const kind = a[3] || 'arrow';
    if (!b) return { x, y, kind };
    const dx = b[1] - x,
      dy = b[2] - y,
      length = Math.hypot(dx, dy);
    if (length < 0.001) return { x, y, kind };
    const mode = b[4] === 'drag' ? 'drag' : manual ? 'manual' : first ? 'first' : 'auto';
    const units = manual ? 1 : XP.resolved[XP.index].sec;
    const f = progress((t - a[0]) * units, (b[0] - a[0]) * units, length, mode);
    if (f === 0) return { x, y, kind };
    if (f === 1) return { x: b[1], y: b[2], kind: mode === 'first' && b[3] === 'ibeam' ? 'ibeam' : kind };
    const bend = mode === 'drag' ? 0 : (Math.min(length * 0.024, 6) * 4 * f * (1 - f)) / length;
    return { x: x + dx * f - dy * bend, y: y + dy * f + dx * bend, kind };
  }
  function paint() {
    const { x, y, kind } = pointer.pose || pointer.origin || { x: 400, y: 300, kind: 'arrow' };
    const el = XP.$('cursor');
    const coord = (n) => Math.round(n * 1000) / 1000;
    XP.style(el, 'transform', 'translate(' + coord(x) + 'px, ' + coord(y) + 'px)');
    for (const id of ['arrow', 'finger', 'ibeam']) XP.style(XP.$(id), 'opacity', id === kind ? '1' : '0');
    XP.toggle('cursor', 'busy', kind === 'busy');
  }
  const pointer = (XP.pointer = { origin: null, pose: null, duration, drag, sample, paint });
})();
