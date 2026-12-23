// Synthesises an original, royalty-free soundtrack from SCENE.meta.score.
// score: { chords: [[t, [midi...]]], notes: [[t, midi, gain]], ticks: [t], swell: [t] }
import { writeFileSync } from 'node:fs';

export function writeScore(score, duration, file) {
  const R = 44100, N = Math.round(duration * R), buf = new Float32Array(N);
  const hz = (m) => 440 * 2 ** ((m - 69) / 12);
  const add = (t0, len, fn) => {
    const a = Math.round(t0 * R);
    for (let i = 0; i < len * R && a + i < N; i++) buf[a + i] += fn(i / R);
  };
  const tau = 2 * Math.PI;
  const chords = score.chords || [];
  chords.forEach(([t0, notes], i) => {
    const len = (chords[i + 1]?.[0] ?? duration) - t0 + 0.8;
    for (const m of notes) for (const d of [-0.12, 0.12]) {
      add(t0, len, (t) => 0.028 * Math.min(1, t / 0.8, (len - t) / 0.8) * (Math.sin(tau * hz(m + d) * t) + 0.3 * Math.sin(tau * hz(m + d) * 2 * t)));
    }
  });
  // Soft felt-piano voice with a short echo
  for (const [t0, m, g = 1] of score.notes || []) {
    for (const [dt, k] of [[0, 1], [0.28, 0.3], [0.56, 0.11]]) {
      add(t0 + dt, 2.2, (t) => 0.17 * g * k * Math.min(1, t / 0.008) * Math.exp(-2.6 * t) *
        (Math.sin(tau * hz(m) * t) + 0.35 * Math.sin(tau * hz(m) * 2 * t) * Math.exp(-3 * t) + 0.12 * Math.sin(tau * hz(m) * 3 * t) * Math.exp(-5 * t)));
    }
  }
  for (const t0 of score.ticks || []) add(t0, 0.06, (t) => 0.07 * Math.exp(-90 * t) * Math.sin(tau * 1900 * t));
  for (const t0 of score.swell || []) add(t0, 2.5, (t) => 0.05 * Math.min(1, t / 0.9) * Math.exp(-Math.max(0, t - 0.9) * 2) *
    [72, 76, 79, 84].reduce((v, m) => v + Math.sin(tau * hz(m) * t), 0) * 0.6);

  let peak = 0;
  for (const v of buf) peak = Math.max(peak, Math.abs(v));
  const gain = 0.8 / (peak || 1), wav = Buffer.alloc(44 + N * 2);
  wav.write('RIFF', 0); wav.writeUInt32LE(36 + N * 2, 4); wav.write('WAVEfmt ', 8); wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22); wav.writeUInt32LE(R, 24); wav.writeUInt32LE(R * 2, 28);
  wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34); wav.write('data', 36); wav.writeUInt32LE(N * 2, 40);
  for (let i = 0; i < N; i++) wav.writeInt16LE(Math.round(buf[i] * gain * Math.min(1, (N - i) / (R * 0.4)) * 32767), 44 + i * 2);
  writeFileSync(file, wav);
}
