import { GameAudio } from "../game/audio";

export class KeepyAudio extends GameAudio {
  juggle(combo: number, perfect: boolean): void {
    const pitch = 210 + Math.min(12, combo) * 24;
    this.tone("sine", pitch, pitch * 0.55, 0, 0.11, 0.34);
    if (perfect) {
      this.tone("triangle", 520 + Math.min(10, combo) * 36, 780 + Math.min(10, combo) * 40, 0.01, 0.12, 0.15);
    }
  }

  clutch(): void {
    [587, 880, 1175].forEach((f, i) => this.tone("triangle", f, f * 1.02, i * 0.04, 0.14, 0.18));
  }

  wallBounce(): void {
    this.tone("sine", 300, 180, 0, 0.07, 0.14);
  }

  deflect(): void {
    this.tone("sawtooth", 240, 140, 0, 0.14, 0.16);
  }

  fever(): void {
    [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone("triangle", f, f * 1.01, i * 0.055, 0.2, 0.18));
  }
}
