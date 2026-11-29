import { GameAudio } from "../game/audio";

export class ClashAudio extends GameAudio {
  cardFlip(): void {
    this.burst("bandpass", 2200, 0, 0.06, 0.16, 0.005);
    this.tone("triangle", 520, 740, 0, 0.07, 0.12);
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

  packTear(): void {
    this.burst("highpass", 1800, 0, 0.18, 0.24, 0.01);
    this.tone("sine", 340, 920, 0.05, 0.22, 0.18);
  }

  foilReveal(isNew: boolean): void {
    if (isNew) {
      [784, 988, 1175, 1568].forEach((f, i) => this.tone("sine", f, f * 1.01, i * 0.055, 0.24, 0.16));
    } else {
      this.tone("triangle", 660, 740, 0, 0.1, 0.1);
    }
  }
}
