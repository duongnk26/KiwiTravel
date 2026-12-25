const round = (x) => +x.toFixed(2);
export function analyze(pcm, rate) {
  const step = Math.round(rate * 0.02),
    frames = [];
  let peak = 0;
  for (let i = 0; i + step <= pcm.length / 2; i += step) {
    let power = 0;
    for (let j = i; j < i + step; j++) {
      const x = Math.abs(pcm.readInt16LE(j * 2)) / 32768;
      peak = Math.max(x, peak);
      power += x * x;
    }
    frames.push(10 * Math.log10(Math.max(power / step, 1e-10)));
  }
  let gap = 0,
    start = 0;
  for (let i = 0; i < frames.length;) {
    if (frames[i] >= -50) {
      i++;
      continue;
    }
    const a = i;
    while (i < frames.length && frames[i] < -50) i++;
    if (i - a > gap) {
      gap = i - a;
      start = a;
    }
  }
  // Count energy peaks separated by a 6 dB dip and at least 120 ms.
  function pulse(f) {
    if (!f.length) return 0;
    let high = -100,
      low = -100,
      last = -10,
      count = 0;
    for (let i = 0; i < f.length; i++) {
      if (f[i] > high) high = f[i];
      if (high >= -35 && high - low >= 6 && high - f[i] >= 6 && i - last >= 6) {
        count++;
        last = i;
        low = f[i];
        high = f[i];
      }
      if (f[i] < low) {
        low = f[i];
        high = f[i];
      }
    }
    return round((count * 50) / f.length);
  }
  const intro = pulse(frames.slice(0, 750)),
    rest = pulse(frames.slice(750));
  return {
    peak: round(20 * Math.log10(peak)),
    gap: round(gap / 50),
    start: round(start / 50),
    intro,
    rest,
    ratio: rest ? round(intro / rest) : null,
  };
}

// K-weighting for 48 kHz mono, 400 ms blocks with 75% overlap.
// Reuse the block powers to compare the opening and the rest of the track.
export function loudness(pcm, rate) {
  if (rate !== 48000) throw Error("Cần nguồn 48 kHz để đo LUFS");
  const blocks = [];
  let x1 = 0,
    x2 = 0,
    y1 = 0,
    y2 = 0,
    z1 = 0,
    z2 = 0,
    power = 0;
  for (let i = 0; i < pcm.length / 2; i++) {
    const x = pcm.readInt16LE(i * 2) / 32768;
    const y =
      1.53512485958697 * x -
      2.69169618940638 * x1 +
      1.19839281085285 * x2 +
      1.69065929318241 * y1 -
      0.73248077421585 * y2;
    const z = y - 2 * y1 + y2 + 1.99004745483398 * z1 - 0.99007225036621 * z2;
    x2 = x1;
    x1 = x;
    y2 = y1;
    y1 = y;
    z2 = z1;
    z1 = z;
    power += z * z;
    if ((i + 1) % 4800 === 0) {
      blocks.push(power / 4800);
      power = 0;
    }
  }
  const lu = (p) => -0.691 + 10 * Math.log10(p);
  function integrated(from, to) {
    const energies = [];
    for (let i = from; i + 4 <= to; i++) {
      const e = (blocks[i] + blocks[i + 1] + blocks[i + 2] + blocks[i + 3]) / 4;
      if (lu(e) > -70) energies.push(e);
    }
    if (!energies.length) return null;
    const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
    const gate = mean(energies) / 10;
    return round(lu(mean(energies.filter((e) => e > gate))));
  }
  const intro = integrated(0, Math.min(150, blocks.length)),
    rest = integrated(150, blocks.length);
  return {
    lufs: integrated(0, blocks.length),
    introDelta: intro === null || rest === null ? null : round(intro - rest),
  };
}

export function classify(rows) {
  const levels = rows
    .map((r) => r.lufs)
    .filter(Number.isFinite)
    .sort((a, b) => a - b);
  const mid = Math.floor(levels.length / 2);
  const median = levels.length
    ? round((levels[mid] + levels[levels.length - 1 - mid]) / 2)
    : null;
  for (const r of rows) {
    r.alerts = [];
    r.review = [];
    if (r.clips) r.alerts.push("Mẫu chạm ngưỡng");
    if (r.gap >= 2) r.alerts.push("Lặng " + r.gap + " s từ " + r.start + " s");
    if (r.lufs === null || Math.abs(r.lufs - median) > 2)
      r.alerts.push("Âm lượng " + (r.lufs ?? "không đo được") + " LUFS");
    if (r.ratio >= 1.1) r.review.push("0–15 s · mật độ nhịp ×" + r.ratio);
    if (Math.abs(r.introDelta) >= 2)
      r.review.push("0–15 s · chênh " + r.introDelta + " LU");
    if (r.wordsPerMinute >= 185 || r.wordsPerMinute < 150)
      r.review.push(r.wordsPerMinute + " tiếng/phút");
    if (r.peak > -1) r.review.push("Đỉnh " + r.peak + " dBFS");
  }
  return median;
}
