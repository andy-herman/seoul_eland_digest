import { GameAudio } from "../game/audio";
import type { CardFinish } from "./engine";

export class ClashAudio extends GameAudio {
  cardFlip(): void {
    this.burst("bandpass", 2200, 0, 0.06, 0.16, 0.005);
    this.tone("triangle", 520, 740, 0, 0.07, 0.12);
  }

  cardPlay(): void {
    this.burst("lowpass", 1400, 0, 0.08, 0.2, 0.005);
    this.tone("sine", 260, 420, 0, 0.09, 0.16);
  }

  statLock(): void {
    this.tone("sine", 620, 880, 0, 0.08, 0.16);
  }

  clashWin(): void {
    [523, 659, 784].forEach((f, i) => this.tone("triangle", f, f * 1.01, i * 0.055, 0.16, 0.18));
    this.burst("bandpass", 1100, 0.04, 0.25, 0.18, 0.04);
  }

  clashLose(): void {
    this.tone("sawtooth", 310, 175, 0, 0.22, 0.1);
    this.tone("triangle", 220, 140, 0.06, 0.22, 0.12);
  }

  clashDraw(): void {
    this.tone("sine", 440, 440, 0, 0.1, 0.12);
    this.tone("sine", 440, 494, 0.1, 0.14, 0.12);
  }

  roarBoost(): void {
    this.tone("sawtooth", 140, 290, 0, 0.22, 0.18);
    this.burst("lowpass", 950, 0, 0.32, 0.28, 0.03);
    [587, 880, 1175].forEach((f, i) => this.tone("triangle", f, f * 1.02, 0.06 + i * 0.05, 0.16, 0.15));
  }

  tearTick(progress: number): void {
    this.burst("highpass", 2400 + progress * 2200, 0, 0.035, 0.11, 0.003);
  }

  packTear(): void {
    this.burst("highpass", 1900, 0, 0.24, 0.32, 0.01);
    this.burst("bandpass", 3400, 0.05, 0.18, 0.22, 0.02);
    this.tone("sine", 320, 980, 0.04, 0.24, 0.18);
  }

  revealByFinish(finish: CardFinish): void {
    if (finish === "secret") {
      [523, 659, 784, 1047, 1319, 1568, 2093].forEach((f, i) =>
        this.tone("triangle", f, f * 1.015, i * 0.055, 0.34, 0.18),
      );
      this.burst("bandpass", 1500, 0.1, 0.85, 0.26, 0.12);
    } else if (finish === "hyper") {
      [587, 740, 880, 1175, 1480].forEach((f, i) => this.tone("sine", f, f * 1.01, i * 0.055, 0.28, 0.17));
      this.burst("highpass", 2200, 0.06, 0.45, 0.16, 0.05);
    } else if (finish === "holo") {
      [659, 880, 1319].forEach((f, i) => this.tone("sine", f, f * 1.01, i * 0.05, 0.22, 0.15));
    } else if (finish === "foil") {
      [587, 880].forEach((f, i) => this.tone("triangle", f, f, i * 0.05, 0.14, 0.13));
    } else {
      this.cardFlip();
    }
  }
}
