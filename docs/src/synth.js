// Original 16-second loop. Each note drives both the synth and the small display.
(() => {
  const melody = [
    69, 72, 76, 72, 67, 71, 74, 79, 65, 69, 72, 76, 64, 67, 71, 74, 62, 65, 69, 72, 60, 64, 67, 72, 59,
    62, 65, 69, 64, 68, 71, 76,
  ];
  const bass = [45, 43, 41, 40, 38, 36, 35, 40];
  const hz = (m) => 440 * 2 ** ((m - 69) / 12);
  XP.stockBands = Array.from({ length: 240 }, (_, j) => {
    const t = j / 15,
      m = melody[Math.floor(t * 2)];
    return Array.from({ length: 37 }, (_, b) =>
      Math.round(
        2 +
          23 * Math.exp(-((t * 2) % 1)) * Math.exp(-Math.abs(b - (m - 52) * 0.6) / 6) +
          3 * Math.abs(Math.sin(b * 0.6 + t * 7)),
      ),
    );
  });
  let song;
  XP.song = () => {
    if (song) return song;
    song = new AudioBuffer({ numberOfChannels: 2, length: 16 * 48000, sampleRate: 48000 });
    for (let ch = 0; ch < 2; ch++) {
      const track = song.getChannelData(ch);
      function key(m, a, span, vol) {
        const omega = 2 * Math.PI * hz(m) * (1 + ch * 0.0008);
        for (let i = 0; i < span * 48000; i++) {
          const t = i / 48000,
            theta = t * omega;
          const env = Math.min(1, t / 0.011, (span - t) / 0.08) * Math.exp((-t * 3) / span);
          const n = (Math.round(a * 48000) + i) % track.length;
          track[n] +=
            vol *
            env *
            (Math.sin(theta) + 0.29 * Math.sin(theta * 2.002) + 0.12 * Math.sin(theta * 3.004));
        }
      }
      melody.forEach((m, i) => key(m, i / 2, 1.52, 0.054));
      bass.forEach((m, i) => {
        key(m, 2 * i, 2.45, 0.057);
        key(m + 7, 2 * i + 0.12, 2.4, 0.021);
      });
      melody.forEach((m, i) => key(m, i / 2 + 0.19 + ch * 0.04, 1.2, 0.012));
    }
    return song;
  };
})();
